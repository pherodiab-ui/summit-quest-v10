import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  evaluateCompanionEvolution,
  getCompanionEvolutionSummary,
  selectCompanionMessage,
} from '../algorithms/companionEngine';
import {
  resetAvatarAppearancePreservingItems,
  resolveSafeAvatarAppearance,
  resolveSafeCompanionCustomization,
  validateAndUpdateAvatarAppearance,
  validateAndUpdateCompanionCustomization,
} from '../algorithms/customizationEngine';
import {
  computeEducationalMetricsSnapshot,
  evaluateAdventureMilestones,
} from '../algorithms/milestoneEngine';
import {
  claimQuestRewardPure,
  resolveSafeQuestTargetRoute,
  rolloverAndSelectQuests,
  updateQuestsOnCompletion,
} from '../algorithms/questEngine';
import { processActivityCompletion } from '../algorithms/rewardEngine';
import {
  isShopItemUnlockedByMilestone,
  validateAndExecuteShopPurchase,
} from '../algorithms/shopEngine';
import { ADVENTURE_MILESTONES } from '../constants/adventureMilestones';
import { DEFAULT_AVATAR_APPEARANCE } from '../constants/avatarCustomization';
import {
  COMPANION_EVOLUTION_CONFIG,
  COMPANIONS,
  DEFAULT_COMPANION_CUSTOMIZATION,
} from '../constants/companions';
import { createInitialQuestsForProfile, createInitialSkillMasteryForProfile } from '../constants/quests';
import { SHOP_ITEMS } from '../constants/shopItems';
import { normalizeProfileRecord } from '../storage/db';
import {
  createDefaultAchievements,
  createDefaultNodeProgress,
  createDefaultProfile,
  createDefaultRevisionQueue,
  StudentWorkspaceSnapshot,
} from '../storage/studentRepository';

function makePhase9Bundle(profileId = 'p-phase9'): {
  workspace: StudentWorkspaceSnapshot;
  processedCompletions: import('../types').ProcessedCompletionRecord[];
} {
  const nodeProgress: StudentWorkspaceSnapshot['nodeProgress'] = {};
  for (const r of createDefaultNodeProgress(profileId)) nodeProgress[r.nodeId] = r;
  const achievements: StudentWorkspaceSnapshot['achievements'] = {};
  for (const r of createDefaultAchievements(profileId)) achievements[r.achievementId] = r;

  return {
    workspace: {
      profile: createDefaultProfile({ id: profileId }),
      nodeProgress,
      achievements,
      revisionQueue: createDefaultRevisionQueue(profileId),
      skillMastery: createInitialSkillMasteryForProfile(profileId),
      quests: createInitialQuestsForProfile(profileId),
      learningHistory: [],
      activitySessions: {},
      conceptMastery: {},
    },
    processedCompletions: [],
  };
}

describe('Phase 9: Avatar Customization, Shop Integrity, Companions, Milestones & Quests', () => {
  it('retains all 9 legacy shop IDs and provides 30+ distinct deterministic shop items without loot boxes', () => {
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
    for (const id of legacyIds) {
      assert.ok(SHOP_ITEMS.some((i) => i.id === id), `Missing legacy shop item ${id}`);
    }
    assert.ok(SHOP_ITEMS.length >= 30, `Expected >= 30 shop items, found ${SHOP_ITEMS.length}`);
    const uniqueIds = new Set(SHOP_ITEMS.map((i) => i.id));
    assert.equal(uniqueIds.size, SHOP_ITEMS.length);
  });

  it('prevents negative coin balance, duplicate purchases, milestone bypasses, and cross-profile mutations in shop purchases', () => {
    const profile = createDefaultProfile({ id: 'shop-user' });
    profile.coins = 100;

    // Insufficient coins blocked cleanly
    const tooExpensive = validateAndExecuteShopPurchase(profile, 'frame-cobalt-crest', 'shop-user');
    assert.equal(tooExpensive.ok, false);
    assert.equal(profile.coins, 100);

    // Cross-profile attempt blocked cleanly
    const crossProfile = validateAndExecuteShopPurchase(profile, 'title-angle-surveyor', 'other-user');
    assert.equal(crossProfile.ok, false);

    // Milestone-locked item blocked cleanly
    const lockedCollectible = validateAndExecuteShopPurchase(
      { ...profile, coins: 500 },
      'collectible-pythagoras-tile',
      'shop-user'
    );
    assert.equal(lockedCollectible.ok, false);

    // Valid purchase deducts exact coins & adds to owned + equips
    const valid = validateAndExecuteShopPurchase(profile, 'title-angle-surveyor', 'shop-user');
    assert.equal(valid.ok, true);
    assert.ok(valid.nextProfile);
    assert.equal(valid.nextProfile.coins, 10);
    assert.ok(valid.nextProfile.customization.ownedItemIds.includes('title-angle-surveyor'));
    assert.equal(valid.nextProfile.customization.equippedTitle, 'Angle Surveyor');

    // Double-click / duplicate purchase on same item blocked without deducting coins
    const duplicate = validateAndExecuteShopPurchase(
      valid.nextProfile,
      'title-angle-surveyor',
      'shop-user'
    );
    assert.equal(duplicate.ok, false);
    assert.equal(valid.nextProfile.coins, 10);
  });

  it('validates avatar & companion equipping, blocks unowned cosmetics, and resets appearance without deleting purchases', () => {
    const profile = createDefaultProfile({ id: 'avatar-user' });
    profile.coins = 500;

    // Cannot equip unowned shop outfit
    const blocked = validateAndUpdateAvatarAppearance(profile.customization, {
      outfit: 'scholar-cloak',
    });
    assert.equal(blocked.ok, false);

    // Cannot equip unowned companion gear
    const compBlocked = validateAndUpdateCompanionCustomization(
      profile.customization,
      'compass-owl',
      { gear: 'brass-compass' }
    );
    assert.equal(compBlocked.ok, false);

    // Purchase and equip outfit + companion gear
    const p1 = validateAndExecuteShopPurchase(profile, 'outfit-scholar-cloak', 'avatar-user');
    assert.equal(p1.ok, true);
    const p2 = validateAndExecuteShopPurchase(p1.nextProfile!, 'gear-brass-compass', 'avatar-user');
    assert.equal(p2.ok, true);

    const equipOk = validateAndUpdateAvatarAppearance(p2.nextProfile!.customization, {
      skinTone: 'tone-5',
      hairStyle: 'braids',
      outfit: 'scholar-cloak',
    });
    assert.equal(equipOk.ok, true);
    assert.equal(equipOk.nextAppearance.outfit, 'scholar-cloak');

    const compEquipOk = validateAndUpdateCompanionCustomization(
      p2.nextProfile!.customization,
      'compass-owl',
      { gear: 'brass-compass', hat: 'scout-cap' }
    );
    assert.equal(compEquipOk.ok, true);
    assert.equal(compEquipOk.nextCompanionConfig.gear, 'brass-compass');

    // Reset appearance restores defaults while preserving ownedItemIds & inventory
    const resetCustom = resetAvatarAppearancePreservingItems({
      ...p2.nextProfile!.customization,
      avatarAppearance: equipOk.nextAppearance,
    });
    assert.deepEqual(resetCustom.avatarAppearance, DEFAULT_AVATAR_APPEARANCE);
    assert.ok(resetCustom.ownedItemIds.includes('outfit-scholar-cloak'));
    assert.ok(resetCustom.ownedItemIds.includes('gear-brass-compass'));

    // Safe resolver strips invalid/unowned entries gracefully
    const stripped = resolveSafeAvatarAppearance(
      { outfit: 'summit-parka', skinTone: 'tone-6' },
      []
    );
    assert.equal(stripped.outfit, DEFAULT_AVATAR_APPEARANCE.outfit);
    assert.equal(stripped.skinTone, 'tone-6');

    const compStripped = resolveSafeCompanionCustomization({ gear: 'brass-compass' }, []);
    assert.equal(compStripped.gear, DEFAULT_COMPANION_CUSTOMIZATION.gear);
  });

  it('recognizes historical accomplishments deterministically for Adventure Milestones without duplicate unlocks', () => {
    const bundle = makePhase9Bundle('p-history');
    // Simulate historical Phase 1-8 completion without milestone IDs recorded yet
    bundle.workspace.nodeProgress['mm-01-angles'] = {
      compositeId: 'p-history::mm-01-angles',
      profileId: 'p-history',
      nodeId: 'mm-01-angles',
      worldId: 'math-mountain',
      status: 'completed',
      masteryScore: 95,
      starsEarned: 3,
      attempts: 2,
      lastPracticedAt: '2026-11-28T10:00:00.000Z',
    };
    bundle.workspace.profile.stars = 3;
    bundle.workspace.learningHistory.push({
      id: 'hist-1',
      profileId: 'p-history',
      worldId: 'math-mountain',
      nodeId: 'mm-01-angles',
      activityType: 'lesson',
      durationMinutes: 10,
      xpEarned: 300,
      coinsEarned: 85,
      starsEarned: 3,
      accuracyPercent: 95,
      recordedAt: '2026-11-28T10:00:00.000Z',
    });

    const eval1 = evaluateAdventureMilestones({
      profile: bundle.workspace.profile,
      nodeProgress: bundle.workspace.nodeProgress,
      learningHistory: bundle.workspace.learningHistory,
      processedCompletions: bundle.processedCompletions,
      skillMastery: bundle.workspace.skillMastery,
      timestampIso: '2026-11-30T12:00:00.000Z',
    });

    assert.ok(eval1.unlockedMilestoneIds.includes('ms-first-activity'));
    assert.ok(eval1.unlockedMilestoneIds.includes('ms-first-stage'));
    assert.ok(eval1.newlyUnlockedCosmeticIds.includes('badge-first-trail'));
    assert.ok(eval1.updatedOwnedItemIds.includes('badge-first-trail'));

    // Re-evaluating after syncing profile produces ZERO duplicate milestone or cosmetic unlocks
    const syncedProfile = normalizeProfileRecord({
      ...bundle.workspace.profile,
      customization: {
        ...bundle.workspace.profile.customization,
        ownedItemIds: eval1.updatedOwnedItemIds,
        inventory: eval1.updatedInventory,
        unlockedMilestoneIds: eval1.unlockedMilestoneIds,
        milestoneUnlockedAt: eval1.milestoneUnlockedAt,
      },
    });
    const eval2 = evaluateAdventureMilestones({
      profile: syncedProfile,
      nodeProgress: bundle.workspace.nodeProgress,
      learningHistory: bundle.workspace.learningHistory,
      processedCompletions: bundle.processedCompletions,
      skillMastery: bundle.workspace.skillMastery,
      timestampIso: '2026-11-30T12:05:00.000Z',
    });
    assert.equal(eval2.newlyUnlockedMilestones.length, 0);
    assert.equal(eval2.newlyUnlockedCosmeticIds.length, 0);

    // Shop item requiring ms-first-stage now passes eligibility
    const tile = SHOP_ITEMS.find((i) => i.id === 'collectible-pythagoras-tile')!;
    assert.equal(isShopItemUnlockedByMilestone(tile, syncedProfile).eligible, true);
    assert.equal(ADVENTURE_MILESTONES.length, 10);
  });

  it('evolves companions monotonically across educational milestones and preserves progress on switch', () => {
    const bundle = makePhase9Bundle('p-evo');
    // Complete 3 activities across Stage 1 + Stage 2
    let state = bundle;
    const r1 = processActivityCompletion(
      state,
      {
        completionEventId: 'evo-1',
        profileId: 'p-evo',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-lesson',
        conceptId: 'missing-angles',
        activityType: 'lesson',
        difficulty: 1,
        correctAnswers: 5,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-29T10:00:00.000Z',
      },
      { completesLevel: true }
    );
    state = r1.nextState;

    const r2 = processActivityCompletion(state, {
      completionEventId: 'evo-2',
      profileId: 'p-evo',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-construction',
      conceptId: 'missing-angles',
      activityType: 'geometric-construction',
      difficulty: 1,
      correctAnswers: 4,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-29T10:05:00.000Z',
    });
    state = r2.nextState;

    const r3 = processActivityCompletion(state, {
      completionEventId: 'evo-3',
      profileId: 'p-evo',
      worldId: 'math-mountain',
      levelId: 'mm-02-triangle-classification',
      activityId: 'mm-02-practice',
      conceptId: 'triangle-classification',
      activityType: 'geometry-problem',
      difficulty: 2,
      correctAnswers: 5,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-29T10:10:00.000Z',
    });
    state = r3.nextState;

    const axisEvo = state.workspace.profile.customization.companionEvolution?.['compass-owl'];
    assert.equal(axisEvo?.unlockedForm, 2);
    assert.ok(r3.outcome.companionEvolutions?.some((e) => e.companionId === 'compass-owl' && e.form === 2));

    // Purchase Vex later -> switching companion preserves Axis's Form 2 & lets Vex catch up monotonically
    const pShop = validateAndExecuteShopPurchase(
      { ...state.workspace.profile, coins: 400 },
      'companion-vector-fox',
      'p-evo'
    );
    assert.equal(pShop.ok, true);
    const evoAfterSwitch = evaluateCompanionEvolution({
      profile: pShop.nextProfile!,
      nodeProgress: state.workspace.nodeProgress,
      learningHistory: state.workspace.learningHistory,
      processedCompletions: state.processedCompletions,
      skillMastery: state.workspace.skillMastery,
      timestampIso: '2026-11-29T10:15:00.000Z',
    });
    assert.equal(evoAfterSwitch.updatedEvolution['compass-owl'].unlockedForm, 2);
    assert.equal(evoAfterSwitch.updatedEvolution['vector-fox'].unlockedForm, 2);

    const metrics = computeEducationalMetricsSnapshot({
      profile: pShop.nextProfile!,
      nodeProgress: state.workspace.nodeProgress,
      learningHistory: state.workspace.learningHistory,
      processedCompletions: state.processedCompletions,
    });
    const summary = getCompanionEvolutionSummary(
      'compass-owl',
      evoAfterSwitch.updatedEvolution['compass-owl'],
      metrics
    );
    assert.equal(summary.currentSpec.form, 2);
    assert.equal(COMPANIONS.length, 4);
    assert.equal(COMPANION_EVOLUTION_CONFIG['compass-owl'].length, 3);
  });

  it('provides non-guilt deterministic companion messages and respects Focus Mode', () => {
    const standardMsg = selectCompanionMessage({
      context: 'welcome-back',
      studentName: 'Sam',
      companionId: 'compass-owl',
      seed: 0,
      calmFocusMode: false,
    });
    assert.ok(standardMsg && standardMsg.includes('Sam'));
    assert.equal(/miss|sad|lonely|streak/i.test(standardMsg), false);

    const focusWelcome = selectCompanionMessage({
      context: 'welcome-back',
      studentName: 'Sam',
      companionId: 'compass-owl',
      seed: 0,
      calmFocusMode: true,
    });
    assert.equal(focusWelcome, null);
  });

  it('rolls over daily/weekly quests on local calendar change, preserves completed unclaimed rewards, and prevents double-claims', () => {
    const bundle = makePhase9Bundle('p-quests');
    const day1 = new Date('2026-11-28T10:00:00');
    const day2 = new Date('2026-11-29T10:00:00');

    const day1Quests = rolloverAndSelectQuests({
      profileId: 'p-quests',
      existingQuests: [],
      nodeProgress: bundle.workspace.nodeProgress,
      skillMastery: bundle.workspace.skillMastery,
      now: day1,
    });

    // Beginner should NOT get proof-count quest while Stage 11 is still locked
    assert.equal(
      day1Quests.some((q) => q.questType === 'proof-count'),
      false
    );

    // Complete 2 activities (one explore/lesson + one construction) so any rotated daily quest completes cleanly
    const step1 = updateQuestsOnCompletion({
      quests: day1Quests,
      event: {
        completionEventId: 'q-evt-1',
        profileId: 'p-quests',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-explore',
        conceptId: 'missing-angles',
        activityType: 'lesson',
        difficulty: 1,
        correctAnswers: 6,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-28T10:30:00.000Z',
      },
      isFirstLevelCompletion: false,
      mathStagesCompletedCount: 0,
      priorProcessedCompletions: [],
    });

    const updateRes = updateQuestsOnCompletion({
      quests: step1.updatedQuests,
      event: {
        completionEventId: 'q-evt-2',
        profileId: 'p-quests',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-construction',
        conceptId: 'missing-angles',
        activityType: 'geometric-construction',
        difficulty: 1,
        correctAnswers: 6,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-28T10:40:00.000Z',
      },
      isFirstLevelCompletion: false,
      mathStagesCompletedCount: 0,
      priorProcessedCompletions: [],
    });

    const completedUnclaimed = updateRes.updatedQuests.find(
      (q) => q.questId !== 'daily-geometry-sprint' && q.status === 'completed'
    );
    assert.ok(completedUnclaimed, 'Expected a completed claimable daily quest');

    // Rollover to day 2 must preserve completed-but-unclaimed reward from day 1 AND refresh today's active slots
    const day2Quests = rolloverAndSelectQuests({
      profileId: 'p-quests',
      existingQuests: updateRes.updatedQuests,
      nodeProgress: bundle.workspace.nodeProgress,
      skillMastery: bundle.workspace.skillMastery,
      now: day2,
    });

    const preservedUnclaimed = day2Quests.find(
      (q) => q.compositeId === completedUnclaimed!.compositeId
    );
    assert.ok(preservedUnclaimed);
    assert.equal(preservedUnclaimed.status, 'completed');
    assert.equal(preservedUnclaimed.claimedAt, null);

    // Claiming grants reward once, and double claim fails safely
    const claim1 = claimQuestRewardPure({
      quest: preservedUnclaimed,
      expectedProfileId: 'p-quests',
    });
    assert.equal(claim1.ok, true);
    assert.ok(claim1.xpGranted > 0 && claim1.coinsGranted > 0);

    const claim2 = claimQuestRewardPure({
      quest: claim1.updatedQuest!,
      expectedProfileId: 'p-quests',
    });
    assert.equal(claim2.ok, false);

    // Safe target route resolves strictly to unlocked curriculum
    const safeTarget = resolveSafeQuestTargetRoute(
      preservedUnclaimed,
      bundle.workspace.nodeProgress,
      bundle.workspace.activitySessions
    );
    assert.equal(safeTarget.levelId, 'mm-01-angles');
  });
});
