import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Flag,
  Gift,
  Map,
  Sparkles,
} from 'lucide-react';
import { buildManageableRevisionQueue } from '../algorithms/adaptiveDifficulty';
import {
  getCompanionEvolutionSummary,
  selectCompanionMessage,
} from '../algorithms/companionEngine';
import {
  getOverallCurriculumStats,
  getWorldCompletionStats,
  resolveContinueLearningDestination,
} from '../algorithms/curriculum';
import { resolveSafeCompanionCustomization } from '../algorithms/customizationEngine';
import {
  computeEducationalMetricsSnapshot,
  evaluateAdventureMilestones,
} from '../algorithms/milestoneEngine';
import { calculateLevelProgress } from '../algorithms/progression';
import { buildPersonalizedRecommendations } from '../algorithms/recommendationEngine';
import { ACHIEVEMENTS } from '../constants/achievements';
import { getCompanionById } from '../constants/companions';
import { getWorldById } from '../constants/worlds';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import {
  AppRoute,
  LearningStageType,
  PresentationStyle,
  RevisionSessionMode,
  RevisionSessionState,
  WorldId,
} from '../types';
import { isFullAdventureActive, WORLD_SHORT_DOMAINS } from '../utils/presentation';
import { HeadquartersBannerSvg } from '../components/adventure/HeadquartersBannerSvg';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CompanionAvatar } from '../components/ui/CompanionAvatar';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { ExplorerAvatar } from '../components/ui/ExplorerAvatar';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ReadAloudButton } from '../components/ui/ReadAloudButton';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { StatReadout } from '../components/ui/StatReadout';

export interface HomePageProps {
  workspace: StudentWorkspaceSnapshot;
  activeRevisionSession?: RevisionSessionState | null;
  onClaimQuest?: (questCompositeId: string) => Promise<{
    ok: boolean;
    message: string;
    xpGranted: number;
    coinsGranted: number;
    starsGranted: number;
  }>;
  onUpdatePresentationStyle?: (style: PresentationStyle) => void;
  onNavigate: (
    route: AppRoute,
    worldId?: WorldId,
    levelId?: string,
    stageType?: LearningStageType,
    extra?: { conceptId?: string; revisionMode?: RevisionSessionMode }
  ) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  workspace,
  activeRevisionSession = null,
  onClaimQuest,
  onUpdatePresentationStyle,
  onNavigate,
}) => {
  const { profile, nodeProgress, achievements, quests } = workspace;
  const [questClaimMsg, setQuestClaimMsg] = useState<string | null>(null);

  const calmMode = profile.settings.calmFocusMode;
  const fullAdventure = isFullAdventureActive(profile.settings);
  const currentStyle: PresentationStyle =
    profile.settings.presentationStyle === 'full-adventure' ? 'full-adventure' : 'calm-adventure';

  const levelSummary = calculateLevelProgress(profile.xp);
  const companion = getCompanionById(profile.activeCompanionId);
  const overallStats = getOverallCurriculumStats(nodeProgress);
  const mathStats = getWorldCompletionStats('math-mountain', nodeProgress);
  const continueTarget = resolveContinueLearningDestination(profile.lastAccessed, nodeProgress);
  const continueWorld = getWorldById(continueTarget.worldId);
  const continueNode = continueWorld.nodes.find((n) => n.id === continueTarget.levelId);

  const metrics = computeEducationalMetricsSnapshot({
    profile,
    nodeProgress,
    learningHistory: workspace.learningHistory,
    processedCompletions: [],
    skillMastery: workspace.skillMastery,
    conceptMastery: workspace.conceptMastery,
  });

  const milestoneEval = evaluateAdventureMilestones({
    profile,
    nodeProgress,
    learningHistory: workspace.learningHistory,
    processedCompletions: [],
    skillMastery: workspace.skillMastery,
    conceptMastery: workspace.conceptMastery,
    timestampIso: profile.updatedAt,
  });

  const evoSummary = getCompanionEvolutionSummary(
    profile.activeCompanionId,
    profile.customization.companionEvolution?.[profile.activeCompanionId],
    metrics
  );
  const compCustom = resolveSafeCompanionCustomization(
    profile.customization.companionCustomization?.[profile.activeCompanionId],
    profile.customization.ownedItemIds
  );

  const recentAchievements = ACHIEVEMENTS.filter((def) =>
    Boolean(achievements[def.id]?.unlockedAt)
  )
    .map((def) => ({
      ...def,
      unlockedAt: achievements[def.id].unlockedAt as string,
    }))
    .sort((a, b) => b.unlockedAt.localeCompare(a.unlockedAt))
    .slice(0, 3);

  const companionWelcome = selectCompanionMessage({
    context: 'welcome-back',
    studentName: profile.displayName,
    companionId: companion.id,
    topic: continueTarget.levelTitle,
    formTitle: evoSummary.currentSpec.title,
    seed: workspace.learningHistory.length + profile.stars,
    calmFocusMode: calmMode,
  });

  const claimableQuests = quests.filter((q) => q.status === 'completed' && !q.claimedAt);
  const activeDailyQuests = quests.filter((q) => q.cadence === 'daily' && q.status === 'active');
  const activeWeeklyQuests = quests.filter((q) => q.cadence === 'weekly' && q.status === 'active');
  const previewQuests = [...claimableQuests, ...activeDailyQuests, ...activeWeeklyQuests].slice(0, 3);
  const unlockedMilestonesCount = milestoneEval.statuses.filter((s) => s.unlocked).length;

  const personalizedRecs = buildPersonalizedRecommendations({
    workspace,
    unfinishedRevisionSession: activeRevisionSession,
  });
  const topLearningRec = personalizedRecs[0] ?? null;
  const dueRevisionCount = buildManageableRevisionQueue(
    workspace.revisionQueue,
    workspace.conceptMastery,
    nodeProgress
  ).filter((entry) => entry.isDue).length;

  const heroSpeechText = `Welcome back, ${profile.displayName}. Your next activity is ${continueTarget.levelTitle} in ${continueTarget.worldName}. Press Continue to start.`;

  return (
    <div className="space-y-6">
      {/* Primary Headquarters Hero: Clear answer to Where am I / What to do / What to press */}
      <section aria-label="Adventure headquarters">
        <Card
          padding="lg"
          variant={fullAdventure ? 'adventure' : 'default'}
          className={fullAdventure ? 'sq-topo-backdrop' : ''}
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className={`${calmMode ? 'lg:col-span-12' : 'lg:col-span-7'} space-y-5`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex items-center -space-x-2 shrink-0">
                    <ExplorerAvatar
                      emblem={profile.customization.avatarEmblem}
                      frame={profile.customization.avatarFrame}
                      tone={profile.customization.bannerTone}
                      appearance={profile.customization.avatarAppearance}
                      size="md"
                    />
                    {fullAdventure ? (
                      <div className="rounded-xl bg-[var(--bg-surface)] p-0.5 ring-2 ring-[var(--bg-surface)] shadow-xs">
                        <CompanionAvatar
                          companionId={companion.id}
                          frameId={profile.customization.avatarFrame}
                          form={evoSummary.currentSpec.form}
                          customization={compCustom}
                          size="sm"
                        />
                      </div>
                    ) : null}
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                      Hi, {profile.displayName}
                    </h1>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {fullAdventure
                        ? `Level ${levelSummary.level} · ${levelSummary.rankTitle} · ${companion.name}`
                        : 'Pick up where you left off, or explore a world.'}
                    </p>
                  </div>
                </div>

                <ReadAloudButton
                  text={heroSpeechText}
                  enabled={profile.settings.ttsEnabled}
                  rate={profile.settings.ttsRate}
                  label="Read Aloud"
                />
              </div>

              {/* Single Recommended Next Activity */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 p-4 space-y-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    {continueTarget.worldName} · {WORLD_SHORT_DOMAINS[continueTarget.worldId]}
                    {continueNode ? ` · ${continueNode.estimatedMinutes} min` : ''}
                  </p>
                  <p className="text-lg font-semibold text-[var(--text-primary)]">
                    {continueTarget.levelTitle}
                  </p>
                </div>

                {continueTarget.fallbackReason ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    {continueTarget.fallbackReason}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() =>
                      onNavigate(
                        'level-detail',
                        continueTarget.worldId,
                        continueTarget.levelId,
                        continueTarget.stageType
                      )
                    }
                  >
                    <span>Continue: {continueTarget.levelTitle}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {/* Secondary Main Actions: Explore Worlds & My Adventure */}
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="secondary" size="md" onClick={() => onNavigate('worlds')}>
                  <Map className="h-4 w-4" aria-hidden="true" />
                  <span>Explore Worlds</span>
                </Button>
                <Button variant="secondary" size="md" onClick={() => onNavigate('adventure')}>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>My Adventure</span>
                </Button>
              </div>
            </div>

            {!calmMode ? (
              <div className="lg:col-span-5 flex flex-col">
                <HeadquartersBannerSvg
                  completedStages={overallStats.completed}
                  totalStages={overallStats.total}
                  calmFocusMode={!fullAdventure}
                />
              </div>
            ) : null}
          </div>
        </Card>
      </section>

      {/* Progressive Disclosure in Calm Adventure vs Richer Overview in Full Adventure */}
      {!fullAdventure ? (
        <ExpandableSection
          title="More progress & options"
          summary={
            dueRevisionCount > 0
              ? `Level ${levelSummary.level} · ${dueRevisionCount} review due`
              : `Level ${levelSummary.level} · ${overallStats.completed}/${overallStats.total} stages`
          }
          reducedMotion={profile.settings.reducedMotion}
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[var(--text-primary)]">View Style</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Switch anytime between Calm Adventure and Full Adventure.
                </p>
              </div>
              {onUpdatePresentationStyle ? (
                <SegmentedControl<PresentationStyle>
                  ariaLabel="Adventure view style"
                  value={currentStyle}
                  onChange={onUpdatePresentationStyle}
                  options={[
                    { value: 'calm-adventure', label: 'Calm Adventure' },
                    { value: 'full-adventure', label: 'Full Adventure' },
                  ]}
                />
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 border-t border-[var(--border-subtle)] pt-4">
              <StatReadout
                label="Level"
                value={`Level ${levelSummary.level}`}
                detail={levelSummary.rankTitle}
              />
              <StatReadout
                label="XP"
                value={`${profile.xp} XP`}
                detail={`${levelSummary.xpForNextLevel - levelSummary.currentLevelXp} to next`}
              />
              <StatReadout
                label="Coins & Stars"
                value={`${profile.coins} / ${profile.stars}★`}
                detail={`${overallStats.starsEarned}/${overallStats.maxStars} stars`}
              />
              <StatReadout
                label="Completed"
                value={`${overallStats.completed}/${overallStats.total}`}
                detail={`${overallStats.percent}% overall`}
              />
            </div>

            {topLearningRec ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-medium text-[var(--text-muted)]">My Journey Suggestion</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {topLearningRec.title}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">{topLearningRec.reason}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => onNavigate('learning-path')}>
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>My Journey</span>
                </Button>
              </div>
            ) : null}
          </div>
        </ExpandableSection>
      ) : (
        <>
          {/* Full Adventure: Progress Summary Strip */}
          <section aria-label="Explorer progress summary">
            <Card padding="md">
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                <StatReadout
                  label="Player Level & Rank"
                  value={`Level ${levelSummary.level}`}
                  detail={levelSummary.rankTitle}
                />
                <StatReadout
                  label="Total XP"
                  value={`${profile.xp} XP`}
                  detail={`${levelSummary.xpForNextLevel - levelSummary.currentLevelXp} XP to Level ${
                    levelSummary.level + 1
                  }`}
                />
                <StatReadout
                  label="Coins & Stars"
                  value={`${profile.coins} / ${profile.stars}★`}
                  detail={`${overallStats.starsEarned}/${overallStats.maxStars} world stars`}
                />
                <StatReadout
                  label="Milestones & Progress"
                  value={`${overallStats.percent}%`}
                  detail={`${unlockedMilestonesCount}/${milestoneEval.statuses.length} milestones`}
                />
              </div>
              <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] grid grid-cols-1 gap-5 sm:grid-cols-2">
                <ProgressBar
                  label={`XP Toward Level ${levelSummary.level + 1}`}
                  value={levelSummary.currentLevelXp}
                  max={levelSummary.xpForNextLevel}
                  valueLabel={`${levelSummary.currentLevelXp} / ${levelSummary.xpForNextLevel} XP`}
                />
                <ProgressBar
                  label="Math Mountain"
                  value={mathStats.completed}
                  max={Math.max(1, mathStats.total)}
                  valueLabel={`${mathStats.completed} / ${mathStats.total} (${mathStats.percent}%)`}
                />
              </div>
            </Card>
          </section>

          {/* Full Adventure: Learning Path + Quests + Companion */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-6">
              {topLearningRec ? (
                <Card padding="md" className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[var(--text-primary)]">
                      <Compass className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                      <h2 className="text-lg font-semibold">My Journey</h2>
                    </div>
                    <span className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
                      {dueRevisionCount} due review{dueRevisionCount === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="text-xs font-medium text-[var(--accent-primary)]">
                        Next · {topLearningRec.estimatedMinutes} min
                      </p>
                      <p className="text-base font-bold text-[var(--text-primary)]">
                        {topLearningRec.title}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{topLearningRec.reason}</p>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        if (topLearningRec.stageType === 'revision-camp') {
                          onNavigate(
                            'revision-camp',
                            topLearningRec.worldId,
                            topLearningRec.levelId,
                            undefined,
                            {
                              conceptId: topLearningRec.conceptId,
                              revisionMode: topLearningRec.revisionMode ?? 'recommended',
                            }
                          );
                        } else {
                          onNavigate(
                            'level-detail',
                            topLearningRec.worldId,
                            topLearningRec.levelId,
                            topLearningRec.stageType
                          );
                        }
                      }}
                    >
                      <span>Start</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant="secondary" size="sm" onClick={() => onNavigate('learning-path')}>
                      <span>Open My Journey</span>
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        onNavigate('revision-camp', 'math-mountain', undefined, undefined, {
                          revisionMode: 'recommended',
                        })
                      }
                    >
                      <span>
                        {activeRevisionSession && activeRevisionSession.status !== 'completed'
                          ? 'Resume Review'
                          : 'Review'}
                      </span>
                    </Button>
                  </div>
                </Card>
              ) : null}

              <Card padding="md" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[var(--text-primary)]">
                    <Flag className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                    <h2 className="text-lg font-semibold">
                      Quests
                      {claimableQuests.length > 0 ? ` (${claimableQuests.length} ready)` : ''}
                    </h2>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => onNavigate('quests')}>
                    <span>All Quests</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                {questClaimMsg ? (
                  <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    {questClaimMsg}
                  </p>
                ) : null}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {previewQuests.map((q) => {
                    const isClaimable = q.status === 'completed' && !q.claimedAt;
                    return (
                      <div
                        key={q.compositeId}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                            {q.cadence}
                          </p>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">{q.title}</p>
                          <ProgressBar
                            label="Progress"
                            value={q.currentCount}
                            max={q.targetCount}
                            valueLabel={`${q.currentCount}/${q.targetCount}`}
                          />
                        </div>
                        {isClaimable && onClaimQuest ? (
                          <Button
                            variant="primary"
                            size="sm"
                            fullWidth
                            onClick={async () => {
                              const res = await onClaimQuest(q.compositeId);
                              setQuestClaimMsg(res.message);
                            }}
                          >
                            <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Claim +{q.rewardCoins}c</span>
                          </Button>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <Card padding="md" className="space-y-4">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Companion
                </h2>
                <div className="flex items-start gap-3">
                  <CompanionAvatar
                    companionId={companion.id}
                    frameId={profile.customization.avatarFrame}
                    form={evoSummary.currentSpec.form}
                    customization={compCustom}
                    size="md"
                  />
                  <div className="space-y-1 min-w-0">
                    <p className="text-base font-semibold text-[var(--text-primary)]">
                      {companion.name}
                    </p>
                    <p className="text-xs font-medium text-[var(--accent-primary)]">
                      Form {evoSummary.currentSpec.form}/3 · {evoSummary.currentSpec.title}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">{companion.specialty}</p>
                  </div>
                </div>

                {companionWelcome ? (
                  <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
                    &ldquo;{companionWelcome}&rdquo;
                  </p>
                ) : null}

                {evoSummary.nextSpec ? (
                  <ProgressBar
                    label={`Next form: ${evoSummary.nextSpec.title}`}
                    value={evoSummary.progressPercentToNext}
                    max={100}
                    valueLabel={`${evoSummary.progressPercentToNext}%`}
                  />
                ) : null}

                <Button variant="secondary" size="sm" fullWidth onClick={() => onNavigate('adventure')}>
                  <span>Open My Adventure</span>
                </Button>
              </Card>

              {recentAchievements.length > 0 ? (
                <Card padding="md" className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-[var(--text-primary)]">
                      Recent Achievements
                    </h2>
                    <Button variant="ghost" size="sm" onClick={() => onNavigate('achievements')}>
                      <span>All</span>
                    </Button>
                  </div>
                  <ul className="space-y-2">
                    {recentAchievements.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs"
                      >
                        <p className="font-semibold text-[var(--text-primary)]">{item.title}</p>
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : null}

              {onUpdatePresentationStyle ? (
                <Card padding="md" className="space-y-3">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">View Style</p>
                  <SegmentedControl<PresentationStyle>
                    ariaLabel="Adventure view style"
                    value={currentStyle}
                    onChange={onUpdatePresentationStyle}
                    options={[
                      { value: 'calm-adventure', label: 'Calm Adventure' },
                      { value: 'full-adventure', label: 'Full Adventure' },
                    ]}
                  />
                </Card>
              ) : null}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
