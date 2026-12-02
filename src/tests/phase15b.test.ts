import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  computeCircularRingDashGeometry,
  computeLearningJourneySummary,
  computeWorldProgressMetrics,
  UNIVERSE_DESKTOP_COORDINATES,
  UNIVERSE_DESKTOP_VIEWBOX,
  UNIVERSE_MOBILE_COORDINATES,
  UNIVERSE_MOBILE_VIEWBOX,
} from '../algorithms/worldMapHelpers';
import { WORLDS } from '../constants/worlds';
import { createDefaultNodeProgress } from '../storage/studentRepository';
import { WorldNodeProgress } from '../types';

function makeNodeProgressMap(profileId: string): Record<string, WorldNodeProgress> {
  const entries = createDefaultNodeProgress(profileId);
  return Object.fromEntries(entries.map((entry) => [entry.nodeId, entry]));
}

describe('Phase 15B — World & Overall Weighted Progress Calculations', () => {
  it('derives dynamic stage totals across all 6 worlds and handles empty or missing progress safely', () => {
    const emptySummary = computeLearningJourneySummary({});
    const nullSummary = computeLearningJourneySummary(null);
    const undefinedSummary = computeLearningJourneySummary(undefined);

    for (const summary of [emptySummary, nullSummary, undefinedSummary]) {
      assert.equal(summary.totalWorldsCount, 6);
      assert.equal(
        summary.totalStages,
        WORLDS.reduce((acc, w) => acc + w.nodes.length, 0)
      );
      assert.equal(summary.totalStages, 37);
      assert.equal(summary.completedStages, 0);
      assert.equal(summary.weightedPercent, 0);
      assert.equal(summary.weightedPercentLabel, '0%');
      assert.equal(summary.starsEarned, 0);
      assert.equal(summary.maxStars, 111);
      assert.equal(summary.completedWorldsCount, 0);
      for (const w of summary.worlds) {
        assert.equal(w.completionPercent, 0);
        assert.equal(w.visualState, 'unstarted');
        assert.equal(w.statusLabel, 'Unstarted');
      }
    }
  });

  it('computes accurate stage-weighted overall completion (5/37 = 13.5%) without confusing started stages or stars', () => {
    const progress = makeNodeProgressMap('p15b-weighted');

    // Mark Stage 01 of Math Mountain as in_progress with stars/attempts, NOT completed
    progress['mm-01-angles'] = {
      ...progress['mm-01-angles'],
      status: 'in_progress',
      starsEarned: 2,
      attempts: 3,
      masteryScore: 65,
    };

    const beforeCompletion = computeLearningJourneySummary(progress);
    const mathBefore = beforeCompletion.worlds.find((w) => w.worldId === 'math-mountain')!;
    assert.equal(mathBefore.completedStages, 0);
    assert.equal(mathBefore.completionPercent, 0);
    assert.equal(mathBefore.visualState, 'unstarted');
    assert.equal(mathBefore.starsEarned, 2);
    assert.equal(beforeCompletion.completedStages, 0);
    assert.equal(beforeCompletion.weightedPercent, 0);

    // Complete all 5 stages of Word Forest (5 of 37 overall stages)
    const wordForest = WORLDS.find((w) => w.id === 'word-forest')!;
    for (const node of wordForest.nodes) {
      progress[node.id] = {
        ...progress[node.id],
        status: 'completed',
        starsEarned: 3,
        masteryScore: 95,
      };
    }

    const afterWordForest = computeLearningJourneySummary(progress);
    const wfMetrics = afterWordForest.worlds.find((w) => w.worldId === 'word-forest')!;
    assert.equal(wfMetrics.completedStages, 5);
    assert.equal(wfMetrics.totalStages, 5);
    assert.equal(wfMetrics.completionPercent, 100);
    assert.equal(wfMetrics.visualState, 'completed');
    assert.equal(wfMetrics.statusSymbol, '✓');
    assert.equal(wfMetrics.starsEarned, 15);
    assert.equal(wfMetrics.maxStars, 15);

    // Weighted overall completion: 5 / 37 = 13.5% (NOT 100 / 6 = 16.7%)
    assert.equal(afterWordForest.completedStages, 5);
    assert.equal(afterWordForest.weightedPercent, 13.5);
    assert.equal(afterWordForest.weightedPercentLabel, '13.5%');
    assert.equal(afterWordForest.completedWorldsCount, 1);
    assert.equal(afterWordForest.starsEarned, 17);
  });

  it('tracks partial completion (e.g., 3/5 = 60% with separate stars) and reflects profile isolation & stage completion updates', () => {
    const profileA = makeNodeProgressMap('p15b-a');
    const profileB = makeNodeProgressMap('p15b-b');

    const soundIsland = WORLDS.find((w) => w.id === 'sound-island')!;
    profileA[soundIsland.nodes[0].id] = {
      ...profileA[soundIsland.nodes[0].id],
      status: 'completed',
      starsEarned: 3,
    };
    profileA[soundIsland.nodes[1].id] = {
      ...profileA[soundIsland.nodes[1].id],
      status: 'completed',
      starsEarned: 2,
    };
    profileA[soundIsland.nodes[2].id] = {
      ...profileA[soundIsland.nodes[2].id],
      status: 'completed',
      starsEarned: 2,
    };

    const metricsA = computeWorldProgressMetrics(soundIsland, profileA);
    const metricsB = computeWorldProgressMetrics(soundIsland, profileB);

    assert.equal(metricsA.completedStages, 3);
    assert.equal(metricsA.totalStages, 5);
    assert.equal(metricsA.completionPercent, 60);
    assert.equal(metricsA.starsEarned, 7);
    assert.equal(metricsA.maxStars, 15);
    assert.equal(metricsA.visualState, 'in-progress');
    assert.equal(metricsA.statusSymbol, '◐');

    assert.equal(metricsB.completedStages, 0);
    assert.equal(metricsB.completionPercent, 0);
    assert.equal(metricsB.visualState, 'unstarted');
  });
});

describe('Phase 15B — Circular SVG Completion Ring Geometry & Clamping', () => {
  it('computes accurate clockwise dash offsets at 0%, 25%, 50%, 75%, 100% and clamps out-of-range values', () => {
    const r = 42;
    const expectedC = Number((2 * Math.PI * r).toFixed(3));

    const r0 = computeCircularRingDashGeometry(0, r);
    assert.equal(r0.clampedPercent, 0);
    assert.equal(r0.strokeDasharray, expectedC);
    assert.equal(r0.strokeDashoffset, expectedC);

    const r25 = computeCircularRingDashGeometry(25, r);
    assert.ok(Math.abs(r25.strokeDashoffset - expectedC * 0.75) < 0.01);

    const r50 = computeCircularRingDashGeometry(50, r);
    assert.ok(Math.abs(r50.strokeDashoffset - expectedC * 0.5) < 0.01);

    const r75 = computeCircularRingDashGeometry(75, r);
    assert.ok(Math.abs(r75.strokeDashoffset - expectedC * 0.25) < 0.01);

    const r100 = computeCircularRingDashGeometry(100, r);
    assert.equal(r100.clampedPercent, 100);
    assert.equal(r100.strokeDashoffset, 0);

    const rLow = computeCircularRingDashGeometry(-25, r);
    assert.equal(rLow.clampedPercent, 0);
    assert.equal(rLow.strokeDashoffset, expectedC);

    const rHigh = computeCircularRingDashGeometry(140, r);
    assert.equal(rHigh.clampedPercent, 100);
    assert.equal(rHigh.strokeDashoffset, 0);
  });

  it('keeps Phase 15B 3-line progress plaques inside desktop and mobile SVG viewBoxes without clipping or overlap', () => {
    for (const world of WORLDS) {
      const desktop = UNIVERSE_DESKTOP_COORDINATES[world.id];
      const plaqueOffsetY = world.id === 'math-mountain' ? -80 : 69;
      assert.ok(desktop.x - 94 >= 10);
      assert.ok(desktop.x + 94 <= UNIVERSE_DESKTOP_VIEWBOX.width - 10);
      assert.ok(desktop.y + plaqueOffsetY - 18 >= 10);
      assert.ok(desktop.y + plaqueOffsetY + 32 <= UNIVERSE_DESKTOP_VIEWBOX.height - 10);

      const mobile = UNIVERSE_MOBILE_COORDINATES[world.id];
      assert.ok(mobile.x - 88 >= 10);
      assert.ok(mobile.x + 88 <= UNIVERSE_MOBILE_VIEWBOX.width - 10);
      assert.ok(mobile.y + 60 + 30 <= UNIVERSE_MOBILE_VIEWBOX.height - 10);
    }
  });
});

describe('Phase 15B — Path Page Reuse, Worlds Page Preservation & Scope Boundaries', () => {
  it('reuses LearningUniverseMap progress variant on LearningPathPage while keeping WorldsPage unchanged', () => {
    const root = process.cwd();
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8'));
    assert.equal(pkg.version, '0.15.3');

    const pathPageSource = fs.readFileSync(
      path.join(root, 'src/pages/LearningPathPage.tsx'),
      'utf-8'
    );
    assert.match(pathPageSource, /LearningUniverseMap/);
    assert.match(pathPageSource, /variant="progress"/);
    assert.match(pathPageSource, /computeLearningJourneySummary/);
    assert.match(pathPageSource, /Worlds Completed/);

    const worldsPageSource = fs.readFileSync(
      path.join(root, 'src/pages/WorldsPage.tsx'),
      'utf-8'
    );
    assert.match(worldsPageSource, /<LearningUniverseMap/);
    assert.doesNotMatch(worldsPageSource, /variant="progress"/);

    const universeMapSource = fs.readFileSync(
      path.join(root, 'src/components/adventure/LearningUniverseMap.tsx'),
      'utf-8'
    );
    assert.match(universeMapSource, /transform="rotate\(-90\)"/);
    assert.match(universeMapSource, /strokeLinecap="round"/);
    assert.match(universeMapSource, /strokeDasharray=\{ringGeom\.strokeDasharray\}/);
    assert.match(universeMapSource, /strokeDashoffset=\{ringGeom\.strokeDashoffset\}/);
    assert.match(universeMapSource, /stroke=\{world\.accentColor\}/);
    assert.match(universeMapSource, /sq-progress-ring-arc/);
    assert.match(universeMapSource, /onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/);
  });
});
