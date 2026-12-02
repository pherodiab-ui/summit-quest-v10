import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { isNodeUnlocked, resolveContinueLearningDestination } from '../algorithms/curriculum';
import {
  buildSettingsForPreset,
  DEFAULT_ACCESSIBILITY_SETTINGS,
  PRIMARY_NAV_ITEMS,
} from '../constants/designTokens';
import { SHOP_CATEGORY_LABELS, SHOP_ITEMS } from '../constants/shopItems';
import {
  buildWorldTrailPath,
  WORLD_DESKTOP_TRAIL_LAYOUTS,
  WORLD_MOBILE_TRAIL_LAYOUTS,
} from '../algorithms/worldMapHelpers';
import { WORLDS } from '../constants/worlds';
import { normalizeProfileRecord } from '../storage/db';
import { inspectBackupPayload, serializeAllProfilesBackup } from '../storage/exportImport';
import { createDefaultNodeProgress } from '../storage/studentRepository';
import { AccessibilitySettings, WorldNodeProgress } from '../types';
import {
  isCalmAdventure,
  isFullAdventureActive,
  resolvePresentationStyle,
  shouldAnimateDecorative,
} from '../utils/presentation';
import { parseRouteFromLocation, serializeNavToHash } from '../utils/routing';

function makeNodeProgressMap(profileId: string): Record<string, WorldNodeProgress> {
  const entries = createDefaultNodeProgress(profileId);
  return Object.fromEntries(entries.map((entry) => [entry.nodeId, entry]));
}

describe('Phase 14.1 — Presentation Preferences & Calm Adventure Default', () => {
  it('defaults to calm-adventure across default settings, missing settings, and legacy records', () => {
    assert.equal(DEFAULT_ACCESSIBILITY_SETTINGS.presentationStyle, 'calm-adventure');
    assert.equal(resolvePresentationStyle(undefined), 'calm-adventure');
    assert.equal(resolvePresentationStyle(null), 'calm-adventure');
    assert.equal(resolvePresentationStyle({}), 'calm-adventure');
    assert.equal(isCalmAdventure(DEFAULT_ACCESSIBILITY_SETTINGS), true);
    assert.equal(isFullAdventureActive(DEFAULT_ACCESSIBILITY_SETTINGS), false);
    assert.equal(shouldAnimateDecorative(DEFAULT_ACCESSIBILITY_SETTINGS), false);

    const legacyNormalized = normalizeProfileRecord({
      id: 'legacy-p1',
      displayName: 'Legacy Explorer',
      settings: {
        theme: 'warm-paper',
        dyslexiaFont: true,
        largeText: true,
      } as AccessibilitySettings,
    });
    assert.equal(legacyNormalized.settings.presentationStyle, 'calm-adventure');
    assert.equal(legacyNormalized.settings.theme, 'warm-paper');
    assert.equal(legacyNormalized.settings.fontSizePx, 17.5);
  });

  it('activates full-adventure only when opted in and Focus Mode is off, and preserves style across presets', () => {
    const fullOpts: AccessibilitySettings = {
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      presentationStyle: 'full-adventure',
      calmFocusMode: false,
      reducedMotion: false,
    };
    assert.equal(resolvePresentationStyle(fullOpts), 'full-adventure');
    assert.equal(isFullAdventureActive(fullOpts), true);
    assert.equal(isCalmAdventure(fullOpts), false);
    assert.equal(shouldAnimateDecorative(fullOpts), true);

    const focusOverrides = { ...fullOpts, calmFocusMode: true };
    assert.equal(isFullAdventureActive(focusOverrides), false);
    assert.equal(isCalmAdventure(focusOverrides), true);

    const dyslexiaWithFull = buildSettingsForPreset(
      'dyslexia-friendly',
      'warm-paper',
      'full-adventure'
    );
    assert.equal(dyslexiaWithFull.presentationStyle, 'full-adventure');
    assert.equal(dyslexiaWithFull.dyslexiaFont, true);
    assert.equal(dyslexiaWithFull.theme, 'warm-paper');

    const standardCalm = buildSettingsForPreset('standard', 'light', 'calm-adventure');
    assert.equal(standardCalm.presentationStyle, 'calm-adventure');
  });

  it('preserves per-profile presentationStyle across JSON backup export and inspection', () => {
    const profileA = normalizeProfileRecord({
      id: 'p141-a',
      displayName: 'Alex Calm',
      xp: 100,
      coins: 50,
      settings: { ...DEFAULT_ACCESSIBILITY_SETTINGS, presentationStyle: 'calm-adventure' },
    });
    const profileB = normalizeProfileRecord({
      id: 'p141-b',
      displayName: 'Maya Full',
      xp: 250,
      coins: 120,
      settings: { ...DEFAULT_ACCESSIBILITY_SETTINGS, presentationStyle: 'full-adventure' },
    });

    const json = serializeAllProfilesBackup([
      {
        profile: profileA,
        nodeProgress: createDefaultNodeProgress(profileA.id),
        achievements: [],
        revisionQueue: [],
        skillMastery: [],
        quests: [],
        learningHistory: [],
      },
      {
        profile: profileB,
        nodeProgress: createDefaultNodeProgress(profileB.id),
        achievements: [],
        revisionQueue: [],
        skillMastery: [],
        quests: [],
        learningHistory: [],
      },
    ]);

    const inspected = inspectBackupPayload(json, []);
    assert.equal(inspected.ok, true);
    if (inspected.ok) {
      assert.equal(inspected.bundles.length, 2);
      assert.equal(inspected.bundles[0].profile.settings.presentationStyle, 'calm-adventure');
      assert.equal(inspected.bundles[1].profile.settings.presentationStyle, 'full-adventure');
    }
  });
});

describe('Phase 14.1 — Simplified Navigation, Routing & Curricular Invariants', () => {
  it('supports simplified TopNav items and My Adventure route round-trips', () => {
    assert.deepEqual(
      PRIMARY_NAV_ITEMS.map((i) => i.route),
      ['home', 'worlds', 'learning-path', 'adventure', 'settings']
    );

    const parsedAdv = parseRouteFromLocation({ hash: '#/adventure' });
    assert.equal(parsedAdv.isInvalidRoute, false);
    assert.equal(parsedAdv.nav.route, 'adventure');
    assert.equal(serializeNavToHash(parsedAdv.nav), '#/adventure');
  });

  it('preserves Continue Learning fallback and prerequisite locking across all 6 worlds', () => {
    const progress = makeNodeProgressMap('p141-nav');
    const dest = resolveContinueLearningDestination(null, progress);
    assert.equal(dest.worldId, 'math-mountain');
    assert.equal(dest.levelId, 'mm-01-angles');

    for (const world of WORLDS) {
      assert.equal(isNodeUnlocked(world.nodes[0], progress), true);
      for (const lockedNode of world.nodes.slice(1)) {
        assert.equal(isNodeUnlocked(lockedNode, progress), false);
      }
    }
  });

  it('preserves all 41 Shop items across 9 categories and all 9 original item IDs', () => {
    assert.equal(SHOP_ITEMS.length, 41);
    assert.equal(Object.keys(SHOP_CATEGORY_LABELS).length, 9);

    const legacyIds = [
      'frame-cobalt-crest',
      'frame-alpine-peak',
      'frame-amber-arch',
      'companion-vector-fox',
      'companion-tempo-otter',
      'companion-prism-lynx',
      'title-angle-surveyor',
      'title-proof-architect',
      'gear-brass-compass',
    ];
    const catalogIds = new Set(SHOP_ITEMS.map((item) => item.id));
    for (const id of legacyIds) {
      assert.ok(catalogIds.has(id), `Expected legacy shop item ${id}`);
    }
  });
});

describe('Phase 14.1 — Progressive Disclosure Integration Verification', () => {
  it('verifies LevelDetailPage, Stage Routers, Supportive Worlds, and Secondary Pages use progressive disclosure', () => {
    const root = process.cwd();
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8'));
    assert.equal(pkg.version, '0.15.3');

    const levelDetail = fs.readFileSync(path.join(root, 'src/pages/LevelDetailPage.tsx'), 'utf-8');
    assert.match(levelDetail, /isFullAdventureActive/);
    assert.match(levelDetail, /ExpandableSection/);
    assert.match(levelDetail, /<StageActivityRouter/);
    assert.match(levelDetail, /isFullAdventure=\{fullAdventure\}/);

    const rewardModal = fs.readFileSync(
      path.join(root, 'src/components/ui/RewardFeedbackModal.tsx'),
      'utf-8'
    );
    assert.match(rewardModal, /isFullAdventure/);
    assert.match(rewardModal, /ExpandableSection/);

    const shopPage = fs.readFileSync(path.join(root, 'src/pages/ShopPage.tsx'), 'utf-8');
    assert.match(shopPage, /isFullAdventureActive/);

    const profilePage = fs.readFileSync(path.join(root, 'src/pages/ProfilePage.tsx'), 'utf-8');
    assert.match(profilePage, /isFullAdventureActive/);
    assert.match(profilePage, /ExpandableSection/);

    const questsPage = fs.readFileSync(path.join(root, 'src/pages/QuestsPage.tsx'), 'utf-8');
    assert.match(questsPage, /isFullAdventureActive/);
    assert.match(questsPage, /ExpandableSection/);

    const learningPathPage = fs.readFileSync(
      path.join(root, 'src/pages/LearningPathPage.tsx'),
      'utf-8'
    );
    assert.match(learningPathPage, /isFullAdventureActive/);
    assert.match(learningPathPage, /ExpandableSection/);
    assert.match(learningPathPage, /LearningUniverseMap/);
    assert.match(learningPathPage, /Worlds Completed/);

    const revisionCampPage = fs.readFileSync(
      path.join(root, 'src/pages/RevisionCampPage.tsx'),
      'utf-8'
    );
    assert.match(revisionCampPage, /isFullAdventureActive/);
    assert.match(revisionCampPage, /Start Recommended Revision/);
    assert.match(revisionCampPage, /ExpandableSection/);

    const settingsPage = fs.readFileSync(path.join(root, 'src/pages/SettingsPage.tsx'), 'utf-8');
    assert.match(settingsPage, /PRESENTATION_STYLE_OPTIONS/);
    assert.match(settingsPage, /ExpandableSection/);

    const worldDetailPage = fs.readFileSync(
      path.join(root, 'src/pages/WorldDetailPlaceholder.tsx'),
      'utf-8'
    );
    assert.match(worldDetailPage, /useState<WorldLayoutMode>\('trail'\)/);
    assert.match(worldDetailPage, /setLayoutMode\('trail'\)/);
    assert.doesNotMatch(worldDetailPage, /calmFocusMode\s*\?\s*'list'/);
    assert.match(worldDetailPage, /value:\s*'trail',\s*label:\s*'Map'/);
    assert.match(worldDetailPage, /value:\s*'list',\s*label:\s*'Stage List'/);

    const worldMapScenery = fs.readFileSync(
      path.join(root, 'src/components/adventure/WorldMapScenery.tsx'),
      'utf-8'
    );
    for (const world of WORLDS) {
      const desktopPath = buildWorldTrailPath(world.id, WORLD_DESKTOP_TRAIL_LAYOUTS[world.id].points);
      const mobilePath = buildWorldTrailPath(world.id, WORLD_MOBILE_TRAIL_LAYOUTS[world.id].points);
      assert.ok(desktopPath.startsWith('M '), `Expected valid desktop path for ${world.id}`);
      assert.ok(mobilePath.startsWith('M '), `Expected valid mobile path for ${world.id}`);
      assert.ok(
        worldMapScenery.includes(world.id),
        `Expected tailored scenery branch for ${world.id}`
      );
    }
    assert.equal(buildWorldTrailPath('math-mountain', []), '');
    assert.equal(buildWorldTrailPath('math-mountain', [{ x: 10, y: 20 }]), 'M 10 20');
  });
});
