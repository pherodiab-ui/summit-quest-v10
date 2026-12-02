import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Gamepad2,
  Lock,
  Shield,
  ShieldAlert,
  Sparkles,
  Star,
  Target,
  Unlock,
} from 'lucide-react';
import {
  getCompanionEvolutionSummary,
  selectCompanionMessage,
} from '../algorithms/companionEngine';
import { canExecuteLevelStage, isNodeUnlocked } from '../algorithms/curriculum';
import { resolveSafeCompanionCustomization } from '../algorithms/customizationEngine';
import { computeEducationalMetricsSnapshot } from '../algorithms/milestoneEngine';
import { CompletionExecutionOptions } from '../algorithms/rewardEngine';
import { WORLD_ENVIRONMENT_THEMES } from '../algorithms/worldMapHelpers';
import { getCompanionById } from '../constants/companions';
import { getStagesForLevel } from '../constants/levelStages';
import { REWARD_CONFIG } from '../constants/rewards';
import { getWorldById } from '../constants/worlds';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  AppRoute,
  ConceptAttemptMeta,
  DifficultyTier,
  EducationalConceptId,
  LearningStageType,
  WorldId,
} from '../types';
import { resolvePresentationStyle, isFullAdventureActive } from '../utils/presentation';
import { StageActivityRouter } from '../components/activities/StageActivityRouter';
import {
  isStageRendererRegistered,
  STAGE_RENDERER_META,
} from '../components/activities/stageRegistry';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CompanionAvatar } from '../components/ui/CompanionAvatar';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { ReadAloudButton } from '../components/ui/ReadAloudButton';
import { SectionHeader } from '../components/ui/SectionHeader';
import { WorldArtwork } from '../components/ui/WorldArtwork';

export interface LevelDetailPageProps {
  worldId: WorldId;
  levelId: string;
  initialStageType?: LearningStageType;
  workspace: StudentWorkspaceSnapshot;
  onSelectStageType?: (stageType: LearningStageType) => void;
  onRecordActivityCompletion: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onSaveActivitySession: (session: ActivitySessionRecord) => Promise<void>;
  onRecordConceptAttempt: (
    conceptId: EducationalConceptId,
    worldId: WorldId,
    levelId: string,
    difficulty: DifficultyTier,
    isCorrect: boolean,
    meta?: ConceptAttemptMeta
  ) => Promise<void>;
  onNavigate: (
    route: AppRoute,
    worldId?: WorldId,
    levelId?: string,
    stageType?: LearningStageType
  ) => void;
}

const STAGE_ICONS: Record<LearningStageType, React.ComponentType<{ className?: string }>> = {
  discover: BookOpen,
  explore: Compass,
  practice: Gamepad2,
  challenge: Target,
  'boss-battle': Shield,
};

export const LevelDetailPage: React.FC<LevelDetailPageProps> = ({
  worldId,
  levelId,
  initialStageType,
  workspace,
  onSelectStageType,
  onRecordActivityCompletion,
  onSaveActivitySession,
  onRecordConceptAttempt,
  onNavigate,
}) => {
  const world = getWorldById(worldId);
  const envTheme = WORLD_ENVIRONMENT_THEMES[world.id];
  const node = world.nodes.find((entry) => entry.id === levelId) ?? world.nodes[0];
  const stages = getStagesForLevel(node);
  const defaultStage =
    stages.find((s) => s.stageType === initialStageType)?.stageType ??
    stages[0]?.stageType ??
    'discover';

  const [activeStageType, setActiveStageType] = useState<LearningStageType>(defaultStage);

  useEffect(() => {
    const resolved =
      stages.find((s) => s.stageType === initialStageType)?.stageType ??
      stages[0]?.stageType ??
      'discover';
    setActiveStageType(resolved);
  }, [node.id, initialStageType]);

  const activeSlot = stages.find((s) => s.stageType === activeStageType) ?? stages[0];
  const { settings } = workspace.profile;
  const fullAdventure = isFullAdventureActive(settings);
  const presentationStyle = resolvePresentationStyle(settings);
  const progress = workspace.nodeProgress[node.id];
  const unlocked = isNodeUnlocked(node, workspace.nodeProgress);
  const isCompleted = progress?.status === 'completed';

  const prerequisiteDetails = node.prerequisiteIds.map((pid) => {
    const target = world.nodes.find((n) => n.id === pid);
    const met = workspace.nodeProgress[pid]?.status === 'completed';
    return {
      id: pid,
      title: target?.title ?? pid,
      order: target?.order,
      met,
    };
  });

  const executionGuard = canExecuteLevelStage(node, activeSlot, workspace.nodeProgress);
  const stageReward = REWARD_CONFIG[activeSlot.rewardKey];
  const levelBonus = !node.isBossBattle ? REWARD_CONFIG['level-completion'] : null;

  const companion = getCompanionById(workspace.profile.activeCompanionId);
  const metrics = computeEducationalMetricsSnapshot({
    profile: workspace.profile,
    nodeProgress: workspace.nodeProgress,
    learningHistory: workspace.learningHistory,
    processedCompletions: [],
    skillMastery: workspace.skillMastery,
    conceptMastery: workspace.conceptMastery,
  });
  const evoSummary = getCompanionEvolutionSummary(
    companion.id,
    workspace.profile.customization.companionEvolution?.[companion.id],
    metrics
  );
  const compCustom = resolveSafeCompanionCustomization(
    workspace.profile.customization.companionCustomization?.[companion.id],
    workspace.profile.customization.ownedItemIds
  );
  const companionTip = selectCompanionMessage({
    context: progress?.status === 'completed' ? 'activity-completed' : 'welcome-back',
    studentName: workspace.profile.displayName,
    companionId: companion.id,
    topic: node.title,
    formTitle: evoSummary.currentSpec.title,
    seed: node.order + (progress?.attempts ?? 0),
    calmFocusMode: settings.calmFocusMode || presentationStyle === 'calm-adventure',
  });

  const handleChooseStage = (nextStage: LearningStageType) => {
    setActiveStageType(nextStage);
    onSelectStageType?.(nextStage);
  };

  const sessions = workspace.activitySessions ?? {};
  const registeredLevelId = isStageRendererRegistered(node.id) ? node.id : null;
  const isPlayableStage = executionGuard.allowed && registeredLevelId !== null;

  const getSlotStatusBadge = (stageType: LearningStageType): string | null => {
    if (!activeSlot || !registeredLevelId) return null;
    const prefix = STAGE_RENDERER_META[registeredLevelId].prefix;

    if (stageType === 'discover') {
      const s = sessions[`${prefix}-discover`];
      if (s?.status === 'completed') return 'Done';
      if (s?.status === 'paused' || s?.status === 'in_progress') return 'Paused / Resume';
    } else if (stageType === 'explore') {
      const s = sessions[`${prefix}-explore-missions`];
      if (s?.status === 'completed') return 'Done';
      if (s?.status === 'paused' || s?.status === 'in_progress') return 'In Progress';
    } else if (stageType === 'practice') {
      const practiceSessions = Object.values(sessions).filter(
        (s) => s.levelId === node.id && s.stageType === 'practice'
      );
      if (practiceSessions.some((s) => s.status === 'completed')) return 'Played';
      if (practiceSessions.length > 0) return 'In Progress';
    } else if (stageType === 'challenge') {
      const s = sessions[`${prefix}-challenge`];
      if (s?.status === 'completed' || isCompleted) return 'Passed';
      if (s?.status === 'paused' || s?.status === 'in_progress') return 'In Progress';
    } else if (stageType === 'boss-battle') {
      const s = sessions[`${prefix}-boss`];
      if (s?.status === 'completed' || (node.isBossBattle && isCompleted)) return 'Defeated';
      if (s?.status === 'paused' || s?.status === 'in_progress') return 'In Progress';
    }
    return null;
  };

  const recommendedSlot = (() => {
    const inProgressSlot = stages.find((slot) => {
      const badge = getSlotStatusBadge(slot.stageType);
      return badge === 'Paused / Resume' || badge === 'In Progress';
    });
    if (inProgressSlot) return inProgressSlot;

    const coreOrder: LearningStageType[] = node.isBossBattle
      ? ['discover', 'explore', 'boss-battle']
      : ['discover', 'explore', 'practice', 'challenge'];

    for (const type of coreOrder) {
      const slot = stages.find((s) => s.stageType === type);
      if (!slot) continue;
      const badge = getSlotStatusBadge(type);
      if (badge !== 'Done' && badge !== 'Played' && badge !== 'Passed' && badge !== 'Defeated') {
        return slot;
      }
    }
    return stages.find((s) => s.stageType === (node.isBossBattle ? 'boss-battle' : 'challenge')) ?? stages[0];
  })();

  const handlePrimaryAction = () => {
    if (recommendedSlot && recommendedSlot.stageType !== activeSlot.stageType) {
      handleChooseStage(recommendedSlot.stageType);
    }
    if (typeof document !== 'undefined') {
      const el = document.getElementById('stage-workspace');
      if (el) {
        el.scrollIntoView({ behavior: settings.reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }
  };

  const primaryObjective = node.learningObjectives[0] ?? node.subtitle;
  const secondaryObjectives = node.learningObjectives.slice(1);
  const recommendedBadge = recommendedSlot ? getSlotStatusBadge(recommendedSlot.stageType) : null;
  const primaryActionLabel = !unlocked
    ? 'Locked by Prerequisites'
    : recommendedBadge === 'Paused / Resume' || recommendedBadge === 'In Progress'
    ? `Resume ${recommendedSlot.label}`
    : activeSlot.stageType === recommendedSlot.stageType
    ? `Start ${recommendedSlot.label} Below`
    : `Go to ${recommendedSlot.label}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('world-detail', world.id, node.id)}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {world.name}</span>
        </Button>

        <ReadAloudButton
          text={
            fullAdventure
              ? `${world.name}, Stage ${node.order}: ${node.title}. ${node.subtitle}. Learning objectives: ${node.learningObjectives.join(
                  '. '
                )}. Active learning stage: ${activeSlot.label}. ${activeSlot.description}.`
              : `${world.name}, Stage ${node.order}: ${node.title}. Goal: ${primaryObjective}. Recommended activity: ${recommendedSlot.label}.`
          }
          enabled={settings.ttsEnabled}
          rate={settings.ttsRate}
          label="Read Stage Briefing"
        />
      </div>

      {/* Header Briefing Card */}
      <Card padding="lg" variant={fullAdventure ? 'adventure' : 'default'} className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4 min-w-0 max-w-2xl">
            {fullAdventure ? (
              <div className="hidden sm:block w-28 shrink-0">
                <WorldArtwork
                  src={world.artworkPath}
                  alt={`${world.name} stage preview`}
                  title={world.name}
                  accentColor={world.accentColor}
                  showScrim={false}
                  className="aspect-[4/3]"
                />
              </div>
            ) : null}
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                {world.name}
                {fullAdventure ? ` · ${envTheme.biomeLabel}` : ''} · Stage {String(node.order).padStart(2, '0')}
                {node.isBossBattle ? ' · Boss Encounter' : ''} · {node.estimatedMinutes} min
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {node.title}
              </h1>
              {fullAdventure ? (
                <p className="text-base text-[var(--text-secondary)]">{node.subtitle}</p>
              ) : (
                <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-primary)]">Goal: </span>
                  {primaryObjective}
                </p>
              )}
            </div>
          </div>

          {fullAdventure ? (
            <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
              {isCompleted ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Completed · Revisit Available</span>
                </span>
              ) : unlocked ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)]">
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                  <span>{isPlayableStage ? 'Unlocked · Playable Now' : 'Unlocked · Briefing Ready'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)]">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Locked by Prerequisites</span>
                </span>
              )}
              <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                {progress?.starsEarned ?? 0} / 3 Stars · {progress?.masteryScore ?? 0}% Mastery ·{' '}
                {progress?.attempts ?? 0} Attempts
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Recommended: <span className="font-semibold text-[var(--text-primary)]">{recommendedSlot.label}</span>
              </p>
              <Button
                variant="primary"
                size="sm"
                disabled={!unlocked}
                onClick={handlePrimaryAction}
              >
                <span>{primaryActionLabel}</span>
              </Button>
            </div>
          )}
        </div>

        {/* Stage Selector (Discover / Explore / Practice / Challenge / Boss Battle) */}
        <div className="space-y-2.5 pt-3 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              {fullAdventure ? 'Learning Stage Flow' : 'Choose Activity'}
            </p>
            {!fullAdventure ? (
              <span className="text-xs text-[var(--text-muted)]">
                Recommended next: {recommendedSlot.label}
              </span>
            ) : null}
          </div>
          <div
            role="tablist"
            aria-label="Educational level stages"
            className={`grid grid-cols-2 gap-2.5 ${
              stages.length === 3
                ? 'sm:grid-cols-3'
                : stages.length === 5
                ? 'sm:grid-cols-3 lg:grid-cols-5'
                : 'sm:grid-cols-4'
            }`}
          >
            {stages.map((slot, index) => {
              const selected = slot.stageType === activeSlot.stageType;
              const statusNote = getSlotStatusBadge(slot.stageType);
              const isRecommended = slot.stageType === recommendedSlot.stageType && unlocked;
              const Icon = STAGE_ICONS[slot.stageType] ?? BookOpen;
              return (
                <button
                  key={slot.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleChooseStage(slot.stageType)}
                  className={`flex min-h-[56px] flex-col items-start justify-center rounded-xl border px-3.5 py-2 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-xs ring-1 ring-[var(--accent-primary)]/30'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <span className="text-[11px] font-mono-tabular text-[var(--text-muted)] flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {fullAdventure
                        ? `Step ${index + 1} · ${slot.estimatedMinutes}m${statusNote ? ` · ${statusNote}` : ''}`
                        : statusNote ?? (isRecommended ? 'Recommended' : `Step ${index + 1}`)}
                    </span>
                  </span>
                  <span className="text-sm font-semibold mt-0.5">{slot.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Playable Stage Workspace (lazy-loaded per registered stage) */}
      <div id="stage-workspace">
        {isPlayableStage && registeredLevelId ? (
          <StageActivityRouter
            key={`${registeredLevelId}::${activeSlot.stageType}`}
            profileId={workspace.profile.id}
            studentNickname={workspace.profile.displayName}
            skillMastery={workspace.skillMastery}
            worldId={world.id}
            levelId={registeredLevelId}
            stageType={activeSlot.stageType}
            isLevelCompleted={isCompleted}
            activitySessions={sessions}
            ttsEnabled={settings.ttsEnabled}
            ttsRate={settings.ttsRate}
            reducedMotion={settings.reducedMotion}
            calmFocusMode={settings.calmFocusMode}
            isFullAdventure={fullAdventure}
            onSaveSession={onSaveActivitySession}
            onRecordConceptAttempt={onRecordConceptAttempt}
            onCompleteActivity={onRecordActivityCompletion}
            onSelectStageType={handleChooseStage}
            onReturnToWorldMap={() => onNavigate('world-detail', world.id, node.id)}
          />
        ) : null}
      </div>

      {/* Prerequisite Lock Notice (Always prominent when not playable) */}
      {!isPlayableStage ? (
        <Card padding="md" className="space-y-4">
          <SectionHeader
            title={`${activeSlot.label} Stage Overview`}
            subtitle={activeSlot.description}
          />
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <ShieldAlert className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>
                  {!unlocked
                    ? 'Stage Status: Locked Until Prerequisites Complete'
                    : 'Stage Status: Activity Unavailable'}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-mono-tabular text-[var(--text-secondary)]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Est. {activeSlot.estimatedMinutes} min</span>
              </span>
            </div>

            <p className="text-sm text-[var(--text-secondary)]">
              {executionGuard.reason ??
                'Complete earlier trail checkpoints to unlock interactive lessons and practice sets for this stage.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="secondary" disabled aria-disabled="true">
                <span>
                  {!unlocked
                    ? 'Locked Until Prerequisites Complete'
                    : `${activeSlot.label} Activity Unavailable`}
                </span>
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Secondary Stage Details: Full Adventure renders immediately; Calm Adventure uses ExpandableSection */}
      {fullAdventure ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <Card padding="md" className="space-y-4">
              <SectionHeader
                title={`${activeSlot.label} Stage Objectives`}
                subtitle={activeSlot.description}
              />
              <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
                {node.learningObjectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="lg:col-span-5 space-y-6">
            {companionTip ? (
              <Card padding="md" className="space-y-3">
                <div className="flex items-start gap-3">
                  <CompanionAvatar
                    companionId={companion.id}
                    frameId={workspace.profile.customization.avatarFrame}
                    form={evoSummary.currentSpec.form}
                    customization={compCustom}
                    size="sm"
                  />
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                      {companion.name} · Briefing Note
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      &ldquo;{companionTip}&rdquo;
                    </p>
                  </div>
                </div>
              </Card>
            ) : null}

            <Card padding="md" className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Stage Prerequisites
              </h2>
              {prerequisiteDetails.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  No prior stages required. This entry stage is open immediately for all explorers.
                </p>
              ) : (
                <ul className="space-y-2">
                  {prerequisiteDetails.map((prereq) => (
                    <li
                      key={prereq.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm"
                    >
                      <span className="font-medium text-[var(--text-primary)]">
                        {prereq.order ? `Stage ${String(prereq.order).padStart(2, '0')}: ` : ''}
                        {prereq.title}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                          prereq.met
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {prereq.met ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Met</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Pending</span>
                          </>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card padding="md" className="space-y-4">
              <div className="flex items-center gap-2 text-[var(--text-primary)]">
                <Award className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <h2 className="text-base font-semibold">Potential Rewards (Centralized Engine)</h2>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">{stageReward.label}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      For completing {activeSlot.label}
                    </p>
                  </div>
                  <span className="font-mono-tabular font-semibold text-[var(--accent-primary)] shrink-0">
                    +{stageReward.xp} XP · +{stageReward.coins} Coins
                  </span>
                </div>

                {levelBonus ? (
                  <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">{levelBonus.label}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        First full completion of Stage {String(node.order).padStart(2, '0')}
                      </p>
                    </div>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)] shrink-0">
                      +{levelBonus.xp} XP · +{levelBonus.coins} Coins
                    </span>
                  </div>
                ) : null}

                <div className="flex items-center justify-between px-1 pt-1 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                    <span>Up to 3 Mastery Stars on first completion</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                    <span>Duplicate-protected</span>
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <ExpandableSection
            title="Stage Details & Learning Objectives"
            summary={`${node.learningObjectives.length} objectives · ${progress?.starsEarned ?? 0}/3 Stars · ${progress?.masteryScore ?? 0}% Mastery`}
            defaultOpen={false}
            reducedMotion={settings.reducedMotion}
          >
            <div className="space-y-4 text-sm">
              <div>
                <p className="font-semibold text-[var(--text-primary)]">{activeSlot.label}: {activeSlot.description}</p>
                <p className="mt-1 text-[var(--text-secondary)]">{node.subtitle}</p>
              </div>
              {secondaryObjectives.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1.5">
                    Additional Objectives
                  </p>
                  <ul className="space-y-1 text-[var(--text-secondary)] list-disc pl-5">
                    {secondaryObjectives.map((objective) => (
                      <li key={objective}>{objective}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)] font-mono-tabular">
                <span>Status: {isCompleted ? 'Completed' : unlocked ? 'Unlocked' : 'Locked'}</span>
                <span>Stars: {progress?.starsEarned ?? 0} / 3</span>
                <span>Mastery: {progress?.masteryScore ?? 0}%</span>
                <span>Attempts: {progress?.attempts ?? 0}</span>
              </div>
              {prerequisiteDetails.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1.5">
                    Prerequisites
                  </p>
                  <ul className="space-y-1.5">
                    {prerequisiteDetails.map((prereq) => (
                      <li
                        key={prereq.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[var(--text-primary)]">
                          {prereq.order ? `Stage ${String(prereq.order).padStart(2, '0')}: ` : ''}
                          {prereq.title}
                        </span>
                        <span
                          className={
                            prereq.met
                              ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                              : 'text-[var(--text-muted)]'
                          }
                        >
                          {prereq.met ? 'Met' : 'Pending'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </ExpandableSection>

          <ExpandableSection
            title="Rewards & Companion Guidance"
            summary={`+${stageReward.xp} XP · +${stageReward.coins} Coins`}
            defaultOpen={false}
            reducedMotion={settings.reducedMotion}
          >
            <div className="space-y-4">
              {companionTip ? (
                <div className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                  <CompanionAvatar
                    companionId={companion.id}
                    frameId={workspace.profile.customization.avatarFrame}
                    form={evoSummary.currentSpec.form}
                    customization={compCustom}
                    size="sm"
                  />
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                      {companion.name} · Briefing Note
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      &ldquo;{companionTip}&rdquo;
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">{stageReward.label}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      For completing {activeSlot.label}
                    </p>
                  </div>
                  <span className="font-mono-tabular font-semibold text-[var(--accent-primary)] shrink-0">
                    +{stageReward.xp} XP · +{stageReward.coins} Coins
                  </span>
                </div>

                {levelBonus ? (
                  <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">{levelBonus.label}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        First full completion of Stage {String(node.order).padStart(2, '0')}
                      </p>
                    </div>
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)] shrink-0">
                      +{levelBonus.xp} XP · +{levelBonus.coins} Coins
                    </span>
                  </div>
                ) : null}

                <p className="text-xs text-[var(--text-muted)] px-1">
                  Up to 3 Mastery Stars on first completion · Duplicate-protected
                </p>
              </div>
            </div>
          </ExpandableSection>
        </div>
      )}
    </div>
  );
};
