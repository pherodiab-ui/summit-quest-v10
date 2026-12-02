import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { canExecuteLevelStage, isNodeUnlocked } from '../algorithms/curriculum';
import {
  UNIVERSE_DESKTOP_COORDINATES,
  UNIVERSE_DESKTOP_VIEWBOX,
  UNIVERSE_MOBILE_COORDINATES,
  UNIVERSE_MOBILE_VIEWBOX,
  WORLD_DESKTOP_TRAIL_LAYOUTS,
  WORLD_MOBILE_TRAIL_LAYOUTS,
} from '../algorithms/worldMapHelpers';
import { getStagesForLevel } from '../constants/levelStages';
import { WORLDS } from '../constants/worlds';
import { createDefaultNodeProgress } from '../storage/studentRepository';
import { WorldNodeProgress } from '../types';
import {
  buildMapZoomStyle,
  computeSvgNodeZoomTransform,
  MAP_TRANSITION_DURATION_MS,
  MAP_TRANSITION_SCALE,
  shouldUseReducedMotion,
} from '../utils/mapTransition';

function makeNodeProgressMap(profileId: string): Record<string, WorldNodeProgress> {
  const entries = createDefaultNodeProgress(profileId);
  return Object.fromEntries(entries.map((entry) => [entry.nodeId, entry]));
}

describe('Phase 15A — Responsive Interactive Map Geometry & Zero Clipping', () => {
  it('places all 6 world landmarks inside desktop and mobile viewBoxes without clipping or overlap', () => {
    assert.equal(WORLDS.length, 6);

    for (const world of WORLDS) {
      const desktop = UNIVERSE_DESKTOP_COORDINATES[world.id];
      assert.ok(desktop, `Missing desktop coordinates for ${world.id}`);
      // Desktop plaque half-width = 88px; landmark radius = 39px
      assert.ok(desktop.x - 88 >= 10, `Desktop left clipping on ${world.id}`);
      assert.ok(
        desktop.x + 88 <= UNIVERSE_DESKTOP_VIEWBOX.width - 10,
        `Desktop right clipping on ${world.id}`
      );
      assert.ok(desktop.y >= 85, `Desktop top clipping on ${world.id}`);
      assert.ok(
        desktop.y + 80 <= UNIVERSE_DESKTOP_VIEWBOX.height - 10,
        `Desktop bottom clipping on ${world.id}`
      );

      const mobile = UNIVERSE_MOBILE_COORDINATES[world.id];
      assert.ok(mobile, `Missing mobile coordinates for ${world.id}`);
      // Mobile plaque half-width = 84px; landmark radius = 35px
      assert.ok(mobile.x - 84 >= 10, `Mobile left clipping on ${world.id}`);
      assert.ok(
        mobile.x + 84 <= UNIVERSE_MOBILE_VIEWBOX.width - 10,
        `Mobile right clipping on ${world.id}`
      );
      assert.ok(mobile.y - 46 >= 10, `Mobile top clipping on ${world.id}`);
      assert.ok(
        mobile.y + 74 <= UNIVERSE_MOBILE_VIEWBOX.height - 10,
        `Mobile bottom clipping on ${world.id}`
      );
    }

    // Verify no two mobile nodes share conflicting plaque rectangles
    const mobileList = WORLDS.map((w) => UNIVERSE_MOBILE_COORDINATES[w.id]);
    for (let i = 0; i < mobileList.length; i++) {
      for (let j = i + 1; j < mobileList.length; j++) {
        const a = mobileList[i];
        const b = mobileList[j];
        const xDist = Math.abs(a.x - b.x);
        const yDist = Math.abs(a.y - b.y);
        assert.ok(
          xDist >= 180 || yDist >= 150,
          `Mobile nodes ${a.worldId} and ${b.worldId} are too close (${xDist}, ${yDist})`
        );
      }
    }
  });

  it('defines desktop and mobile SVG trail coordinates for all 37 checkpoints across all 6 worlds', () => {
    let totalPoints = 0;

    for (const world of WORLDS) {
      const desktop = WORLD_DESKTOP_TRAIL_LAYOUTS[world.id];
      const mobile = WORLD_MOBILE_TRAIL_LAYOUTS[world.id];
      assert.ok(desktop, `Missing desktop trail layout for ${world.id}`);
      assert.ok(mobile, `Missing mobile trail layout for ${world.id}`);
      assert.equal(
        desktop.points.length,
        world.nodes.length,
        `Desktop point count mismatch for ${world.id}`
      );
      assert.equal(
        mobile.points.length,
        world.nodes.length,
        `Mobile point count mismatch for ${world.id}`
      );

      for (const pt of desktop.points) {
        assert.ok(pt.x >= 80 && pt.x <= desktop.viewBox.width - 80);
        assert.ok(pt.y >= 40 && pt.y <= desktop.viewBox.height - 40);
      }
      for (const pt of mobile.points) {
        assert.ok(pt.x >= 84 && pt.x <= mobile.viewBox.width - 84);
        assert.ok(pt.y >= 40 && pt.y <= mobile.viewBox.height - 40);
      }

      totalPoints += world.nodes.length;
    }

    assert.equal(totalPoints, 37);
  });
});

describe('Phase 15A — Focal Node Zoom Transition & Reduced Motion', () => {
  it('targets the selected node coordinate rather than zooming generically from map center', () => {
    assert.ok(
      MAP_TRANSITION_DURATION_MS >= 400 && MAP_TRANSITION_DURATION_MS <= 650,
      `Expected transition duration in 400-650ms, got ${MAP_TRANSITION_DURATION_MS}`
    );

    const wordForest = UNIVERSE_DESKTOP_COORDINATES['word-forest'];
    const storyKingdom = UNIVERSE_DESKTOP_COORDINATES['story-kingdom'];

    const leftZoom = computeSvgNodeZoomTransform(wordForest, UNIVERSE_DESKTOP_VIEWBOX);
    const rightZoom = computeSvgNodeZoomTransform(storyKingdom, UNIVERSE_DESKTOP_VIEWBOX);

    assert.equal(leftZoom.scale, MAP_TRANSITION_SCALE);
    assert.ok(leftZoom.originXPercent < 30, 'Word Forest originX should target left side');
    assert.ok(rightZoom.originXPercent > 70, 'Story Kingdom originX should target right side');
    assert.ok(
      leftZoom.translateXPercent > 0,
      'Left-side node should pull positive X toward viewport center'
    );
    assert.ok(
      rightZoom.translateXPercent < 0,
      'Right-side node should pull negative X toward viewport center'
    );
    assert.notEqual(leftZoom.transformOrigin, rightZoom.transformOrigin);
  });

  it('bypasses zoom animations when in-app reducedMotion or system prefers-reduced-motion is active', () => {
    assert.equal(shouldUseReducedMotion(true, false), true);
    assert.equal(shouldUseReducedMotion(false, true), true);
    assert.equal(shouldUseReducedMotion(false, false), false);

    const reducedStyle = buildMapZoomStyle({
      isZooming: true,
      zoomTarget: {
        point: UNIVERSE_DESKTOP_COORDINATES['word-forest'],
        viewBox: UNIVERSE_DESKTOP_VIEWBOX,
      },
      reducedMotion: true,
    });
    assert.equal(reducedStyle.transition, 'none');
    assert.equal(reducedStyle.transform, 'translate(0%, 0%) scale(1)');
    assert.equal(reducedStyle.opacity, 1);

    const animatedStyle = buildMapZoomStyle({
      isZooming: true,
      zoomTarget: {
        point: UNIVERSE_DESKTOP_COORDINATES['word-forest'],
        viewBox: UNIVERSE_DESKTOP_VIEWBOX,
      },
      reducedMotion: false,
    });
    assert.match(String(animatedStyle.transform), /scale\(2\.2\)/);
    assert.match(String(animatedStyle.transition), /480ms/);
  });
});

describe('Phase 15A — Progression Guards, Map-Only Worlds Page & Scope Boundaries', () => {
  it('prevents locked checkpoints from entering level-detail briefing via direct navigation', () => {
    const progress = makeNodeProgressMap('p15a-guards');

    for (const world of WORLDS) {
      const firstNode = world.nodes[0];
      const firstSlot = getStagesForLevel(firstNode)[0];
      assert.equal(isNodeUnlocked(firstNode, progress), true);
      const firstAccess = canExecuteLevelStage(firstNode, firstSlot, progress);
      assert.equal(firstAccess.allowed, true);

      for (const laterNode of world.nodes.slice(1)) {
        const laterSlot = getStagesForLevel(laterNode)[0];
        assert.equal(isNodeUnlocked(laterNode, progress), false);
        const blockedAccess = canExecuteLevelStage(laterNode, laterSlot, progress);
        assert.equal(blockedAccess.allowed, false);
        assert.ok(blockedAccess.reason);
      }
    }
  });

  it('verifies WorldsPage is a map-only selection screen and WorldProgressionMap enforces unlock checks', () => {
    const root = process.cwd();
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8'));
    assert.match(pkg.version, /^0\.(1[5-9]|[2-9]\d)\.\d+$/);

    const worldsPageSource = fs.readFileSync(
      path.join(root, 'src/pages/WorldsPage.tsx'),
      'utf-8'
    );
    assert.match(worldsPageSource, /LearningUniverseMap/);
    assert.doesNotMatch(worldsPageSource, /Accessible List/);
    assert.doesNotMatch(worldsPageSource, /FILTER_OPTIONS/);
    assert.doesNotMatch(worldsPageSource, /WorldArtwork/);

    const universeMapSource = fs.readFileSync(
      path.join(root, 'src/components/adventure/LearningUniverseMap.tsx'),
      'utf-8'
    );
    assert.match(universeMapSource, /useMapZoomTransition/);
    assert.doesNotMatch(universeMapSource, /World Objectives Preview/);

    const progressionMapSource = fs.readFileSync(
      path.join(root, 'src/components/adventure/WorldProgressionMap.tsx'),
      'utf-8'
    );
    assert.match(progressionMapSource, /useMapZoomTransition/);
    assert.match(progressionMapSource, /isNodeUnlocked/);
    assert.match(progressionMapSource, /lockedNotice/);
    assert.match(progressionMapSource, /WORLD_MOBILE_TRAIL_LAYOUTS/);
  });

  it('suppresses native rectangular focus outlines on pointer clicks while preserving circular keyboard focus rings', () => {
    const root = process.cwd();
    const cssSource = fs.readFileSync(path.join(root, 'src/index.css'), 'utf-8');
    assert.match(
      cssSource,
      /\.sq-map-node,\s*\.sq-map-node:focus,\s*\.sq-map-node:focus-visible\s*\{[\s\S]*outline:\s*none;[\s\S]*-webkit-tap-highlight-color:\s*transparent;/
    );
    assert.match(cssSource, /\.sq-map-node:focus-visible \.sq-node-focus-ring\s*\{[\s\S]*opacity:\s*1;/);
    assert.match(cssSource, /#main-content:focus,\s*#main-content:focus-visible\s*\{[\s\S]*outline:\s*none;/);

    const universeMapSource = fs.readFileSync(
      path.join(root, 'src/components/adventure/LearningUniverseMap.tsx'),
      'utf-8'
    );
    assert.match(universeMapSource, /onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/);
    assert.match(universeMapSource, /if \(e\.detail > 0\) \{\s*e\.currentTarget\.blur\(\);/);
    assert.match(universeMapSource, /className="sq-node-focus-ring"/);

    const progressionMapSource = fs.readFileSync(
      path.join(root, 'src/components/adventure/WorldProgressionMap.tsx'),
      'utf-8'
    );
    assert.match(progressionMapSource, /onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/);
    assert.match(progressionMapSource, /if \(e\.detail > 0\) \{\s*e\.currentTarget\.blur\(\);/);
    assert.match(progressionMapSource, /className="sq-node-focus-ring"/);
  });
});
