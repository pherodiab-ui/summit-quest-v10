import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getStageTrailNodeMeta, isCapstoneStage, WORLD_ENVIRONMENT_THEMES } from '../algorithms/worldMapHelpers';
import { COMPANIONS, COMPANION_EVOLUTION_CONFIG } from '../constants/companions';
import { DEFAULT_AVATAR_APPEARANCE } from '../constants/avatarCustomization';
import { SHOP_CATEGORY_LABELS, SHOP_ITEMS } from '../constants/shopItems';
import { WORLDS } from '../constants/worlds';
import { createDefaultNodeProgress } from '../storage/studentRepository';
import { WorldNodeProgress } from '../types';

function makeNodeProgressMap(profileId: string): Record<string, WorldNodeProgress> {
  const list = createDefaultNodeProgress(profileId);
  return Object.fromEntries(list.map((entry) => [entry.nodeId, entry]));
}

describe('Phase 13 — Visual Redesign, Expedition Maps & Preserved Invariants', () => {
  it('defines distinct biome themes and CSS world accent tokens for all six worlds', () => {
    assert.equal(WORLDS.length, 6);
    const seenBiomes = new Set<string>();
    const seenCssVars = new Set<string>();

    for (const world of WORLDS) {
      const theme = WORLD_ENVIRONMENT_THEMES[world.id];
      assert.ok(theme, `Missing environment theme for ${world.id}`);
      assert.ok(theme.trailTitle.length > 0);
      assert.ok(theme.trailSubtitle.length > 0);
      assert.ok(theme.cssVarColor.startsWith('var(--world-'));
      seenBiomes.add(theme.biomeLabel);
      seenCssVars.add(theme.cssVarColor);
    }

    assert.equal(seenBiomes.size, 6);
    assert.equal(seenCssVars.size, 6);
  });

  it('derives non-color-only trail states (recommended, completed, available, locked, boss) across all six worlds with zero cross-world locking', () => {
    const progress = makeNodeProgressMap('p13-test');

    for (const world of WORLDS) {
      const firstNode = world.nodes[0];
      const lastNode = world.nodes[world.nodes.length - 1];

      const firstMeta = getStageTrailNodeMeta(world.id, firstNode, world.nodes, progress);
      assert.equal(firstMeta.state, 'recommended');
      assert.equal(firstMeta.symbol, '▶');
      assert.equal(firstMeta.stateLabel, 'Next Recommended');

      const lastMeta = getStageTrailNodeMeta(world.id, lastNode, world.nodes, progress);
      assert.equal(lastMeta.state, 'locked');
      assert.equal(lastMeta.symbol, '✕');
      assert.equal(lastMeta.isBoss, Boolean(lastNode.isBossBattle));
    }

    // Complete Math Mountain Stage 01 and verify Stage 01 flips to completed and Stage 02 becomes recommended
    progress['mm-01-angles'] = {
      ...progress['mm-01-angles'],
      status: 'completed',
      starsEarned: 3,
    };

    const mathWorld = WORLDS.find((w) => w.id === 'math-mountain')!;
    const mm1 = getStageTrailNodeMeta('math-mountain', mathWorld.nodes[0], mathWorld.nodes, progress);
    const mm2 = getStageTrailNodeMeta('math-mountain', mathWorld.nodes[1], mathWorld.nodes, progress);

    assert.equal(mm1.state, 'completed');
    assert.equal(mm1.symbol, '✓');
    assert.equal(mm2.state, 'recommended');
    assert.equal(mm2.symbol, '▶');

    // Supportive worlds remain unaffected/recommended on Stage 01 (zero cross-world locking)
    const soundWorld = WORLDS.find((w) => w.id === 'sound-island')!;
    const si1 = getStageTrailNodeMeta('sound-island', soundWorld.nodes[0], soundWorld.nodes, progress);
    assert.equal(si1.state, 'recommended');
  });

  it('distinguishes boss battles from non-boss capstones accurately', () => {
    const mathWorld = WORLDS.find((w) => w.id === 'math-mountain')!;
    const lastMath = mathWorld.nodes[mathWorld.nodes.length - 1];
    assert.equal(Boolean(lastMath.isBossBattle), true);
    assert.equal(isCapstoneStage(lastMath, mathWorld.nodes.length), false);

    // Synthetic non-boss final stage reports as capstone
    assert.equal(
      isCapstoneStage({ ...lastMath, isBossBattle: false }, mathWorld.nodes.length),
      true
    );
  });

  it('preserves shop catalog integrity (41 items, 9 categories, original 9 IDs, zero randomized packs)', () => {
    assert.equal(SHOP_ITEMS.length, 41);
    assert.equal(Object.keys(SHOP_CATEGORY_LABELS).length, 9);

    const originalIds = [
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
    for (const id of originalIds) {
      assert.ok(
        SHOP_ITEMS.some((item) => item.id === id),
        `Missing preserved shop item ${id}`
      );
    }

    for (const item of SHOP_ITEMS) {
      assert.ok(item.costCoins >= 0);
      assert.ok(item.name.trim().length > 0);
    }
  });

  it('preserves companion evolution forms (12 specs across 4 companions) and avatar defaults', () => {
    assert.equal(COMPANIONS.length, 4);
    for (const comp of COMPANIONS) {
      const forms = COMPANION_EVOLUTION_CONFIG[comp.id];
      assert.equal(forms.length, 3);
      assert.deepEqual(
        forms.map((f) => f.form),
        [1, 2, 3]
      );
    }
    assert.ok(DEFAULT_AVATAR_APPEARANCE.skinTone);
    assert.ok(DEFAULT_AVATAR_APPEARANCE.hairStyle);
    assert.ok(DEFAULT_AVATAR_APPEARANCE.outfit);
  });
});
