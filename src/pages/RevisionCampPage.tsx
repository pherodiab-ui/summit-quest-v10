import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  PauseCircle,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { recommendConceptDifficulty } from '../algorithms/adaptiveDifficulty';
import {
  buildRevisionSessionPlan,
  resolveQuestionByRef,
  selectEquivalentFollowUpQuestion,
  validateRevisionItemAnswer,
} from '../algorithms/adaptiveQuestionSelector';
import { resolveConceptStatusBand } from '../algorithms/conceptMasteryEngine';
import { getActiveMisconceptions } from '../algorithms/misconceptionEngine';
import { CompletionExecutionOptions } from '../algorithms/rewardEngine';
import { MASTERY_BAND_LABELS, SPACED_REVISION_CONFIG } from '../constants/adaptiveConfig';
import {
  getConceptDefinition,
  getUnlockedConceptDefinitions,
  isRegisteredConceptId,
  MISCONCEPTION_DEFINITIONS,
} from '../constants/conceptRegistry';
import { WORLDS } from '../constants/worlds';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  AppRoute,
  ConceptAttemptMeta,
  DifficultyTier,
  EducationalConceptId,
  LearningStageType,
  RevisionSessionMode,
  RevisionSessionSize,
  RevisionSessionState,
  WorldId,
} from '../types';
import { DifficultySelectorBar } from '../components/activities/DifficultySelectorBar';
import { HintFeedbackPanel } from '../components/activities/HintFeedbackPanel';
import { RevisionQuestionRenderer } from '../components/activities/RevisionQuestionRenderer';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ReadAloudButton } from '../components/ui/ReadAloudButton';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { isFullAdventureActive } from '../utils/presentation';

export interface RevisionCampPageProps {
  workspace: StudentWorkspaceSnapshot;
  activeRevisionSession: RevisionSessionState | null;
  initialMode?: RevisionSessionMode;
  initialConceptId?: string;
  onSaveRevisionSession: (session: RevisionSessionState | null) => Promise<void>;
  onRecordConceptAttempt: (
    conceptId: EducationalConceptId,
    worldId: WorldId,
    levelId: string,
    difficulty: DifficultyTier,
    isCorrect: boolean,
    meta?: ConceptAttemptMeta
  ) => Promise<void>;
  onRecordActivityCompletion: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onNavigate: (
    route: AppRoute,
    worldId?: WorldId,
    levelId?: string,
    stageType?: LearningStageType,
    extra?: { conceptId?: string; revisionMode?: RevisionSessionMode }
  ) => void;
}

const MODE_LABELS: { value: RevisionSessionMode; label: string; description: string }[] = [
  {
    value: 'recommended',
    label: 'Recommended Mix',
    description: 'Balances due spaced-revision concepts and areas ready for reinforcement.',
  },
  {
    value: 'concept',
    label: 'Target Concept',
    description: 'Focus directly on one unlocked skill from any world.',
  },
  {
    value: 'mixed',
    label: 'Cumulative Mixed',
    description: 'Blend across unlocked stages in the selected world scope to sharpen recall.',
  },
  {
    value: 'misconception',
    label: 'Misconception Support',
    description: 'Guided review for recently observed patterns or common confusions.',
  },
  {
    value: 'challenging',
    label: 'Stretch Challenge',
    description: 'Optional advanced variations for well-understood skills.',
  },
];

const SIZE_OPTIONS: { value: RevisionSessionSize; label: string }[] = [
  { value: 'quick', label: `Quick (${SPACED_REVISION_CONFIG.sessionQuestionCounts.quick})` },
  { value: 'standard', label: `Standard (${SPACED_REVISION_CONFIG.sessionQuestionCounts.standard})` },
  { value: 'extended', label: `Extended (${SPACED_REVISION_CONFIG.sessionQuestionCounts.extended})` },
];

export const RevisionCampPage: React.FC<RevisionCampPageProps> = ({
  workspace,
  activeRevisionSession,
  initialMode,
  initialConceptId,
  onSaveRevisionSession,
  onRecordConceptAttempt,
  onRecordActivityCompletion,
  onNavigate,
}) => {
  const { profile, nodeProgress, conceptMastery, revisionQueue } = workspace;
  const prefs = profile.adaptivePreferences;
  const isFullAdventure = isFullAdventureActive(profile.settings);
  const reducedMotion = profile.settings.reducedMotion;

  const inferredInitialWorld: WorldId | 'all' =
    initialConceptId && isRegisteredConceptId(initialConceptId)
      ? getConceptDefinition(initialConceptId).worldId
      : activeRevisionSession?.worldFilter ?? 'all';

  const [selectedWorldFilter, setSelectedWorldFilter] =
    useState<WorldId | 'all'>(inferredInitialWorld);

  const unlockedSelectableConcepts = useMemo(
    () =>
      getUnlockedConceptDefinitions(nodeProgress, selectedWorldFilter).filter(
        (c) =>
          c.generatorSupport &&
          (c.worldId !== 'math-mountain' || (c.stageNumber >= 1 && c.stageNumber <= 11))
      ),
    [nodeProgress, selectedWorldFilter]
  );

  const validInitialConcept: EducationalConceptId =
    initialConceptId &&
    isRegisteredConceptId(initialConceptId) &&
    unlockedSelectableConcepts.some((c) => c.conceptId === initialConceptId)
      ? initialConceptId
      : unlockedSelectableConcepts[0]?.conceptId ?? 'angle-types';

  const [selectedMode, setSelectedMode] = useState<RevisionSessionMode>(
    initialMode ?? (initialConceptId ? 'concept' : 'recommended')
  );
  const [selectedSize, setSelectedSize] = useState<RevisionSessionSize>(
    prefs?.preferredRevisionSize ?? 'standard'
  );
  const [selectedConceptId, setSelectedConceptId] =
    useState<EducationalConceptId>(validInitialConcept);
  const [manualDifficulty, setManualDifficulty] = useState<DifficultyTier | 'auto'>(
    prefs?.practiceMode === 'manual' ? prefs.preferredDifficulty : 'auto'
  );

  // Active live session state (resumes saved paused/in_progress session if compatible)
  const [liveSession, setLiveSession] = useState<RevisionSessionState | null>(() => {
    if (
      activeRevisionSession &&
      activeRevisionSession.status !== 'completed' &&
      activeRevisionSession.items.length > 0 &&
      !initialConceptId &&
      !initialMode
    ) {
      return activeRevisionSession;
    }
    return null;
  });

  const [draftAnswer, setDraftAnswer] = useState<string>('');
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(null);
  const [showWorkedSolution, setShowWorkedSolution] = useState(false);
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completionSummary, setCompletionSummary] = useState<{
    correct: number;
    answered: number;
    total: number;
    outcome: ActivityCompletionOutcome;
  } | null>(null);

  const hasResumableSession = Boolean(
    activeRevisionSession &&
      activeRevisionSession.status !== 'completed' &&
      activeRevisionSession.items.length > 0 &&
      !liveSession
  );

  const currentItem = liveSession ? liveSession.items[liveSession.currentIndex] ?? null : null;
  const resolvedWrapper = useMemo(
    () => (currentItem ? resolveQuestionByRef(currentItem) : null),
    [currentItem]
  );

  const startNewSession = async (overrideMode?: RevisionSessionMode) => {
    const modeToUse = overrideMode ?? selectedMode;
    const plan = buildRevisionSessionPlan({
      profileId: profile.id,
      mode: modeToUse,
      size: selectedSize,
      worldFilter: selectedWorldFilter,
      targetConceptId: modeToUse === 'concept' ? selectedConceptId : undefined,
      manualDifficulty: manualDifficulty === 'auto' ? undefined : manualDifficulty,
      nodeProgress,
      conceptMastery,
      revisionQueue,
      preferences: prefs,
    });
    setLiveSession(plan);
    setDraftAnswer('');
    setFeedback(null);
    setShowWorkedSolution(false);
    setPauseMessage(null);
    setCompletionSummary(null);
    await onSaveRevisionSession(plan);
  };

  const resumeSavedSession = () => {
    if (!activeRevisionSession) return;
    const restoredItem = activeRevisionSession.items[activeRevisionSession.currentIndex];
    setLiveSession({
      ...activeRevisionSession,
      status: 'in_progress',
    });
    setDraftAnswer(
      restoredItem ? activeRevisionSession.submittedAnswers[restoredItem.questionId] ?? '' : ''
    );
    setFeedback(null);
    setShowWorkedSolution(
      restoredItem
        ? Boolean(activeRevisionSession.workedSolutionViewedByItem[restoredItem.questionId])
        : false
    );
    setPauseMessage(null);
    setCompletionSummary(null);
  };

  const selectQuestionIndex = async (nextIdx: number) => {
    if (!liveSession) return;
    const clamped = Math.max(0, Math.min(liveSession.items.length - 1, nextIdx));
    const targetItem = liveSession.items[clamped];
    const updated: RevisionSessionState = {
      ...liveSession,
      currentIndex: clamped,
      updatedAt: new Date().toISOString(),
    };
    setLiveSession(updated);
    setDraftAnswer(
      targetItem ? updated.submittedAnswers[targetItem.questionId] ?? '' : ''
    );
    setFeedback(null);
    setShowWorkedSolution(
      targetItem ? Boolean(updated.workedSolutionViewedByItem[targetItem.questionId]) : false
    );
    setPauseMessage(null);
    await onSaveRevisionSession(updated);
  };

  const handleCheckAnswer = async (overrideRaw?: string) => {
    if (!liveSession || !currentItem || !resolvedWrapper) return;
    const submission = (overrideRaw ?? draftAnswer).trim();
    const validation = validateRevisionItemAnswer(resolvedWrapper, submission);

    if (!validation.validInput) {
      setFeedback({
        isCorrect: false,
        title: validation.feedbackTitle,
        body: validation.feedbackBody,
      });
      return;
    }

    const prevAttempts = liveSession.attemptsByItem[currentItem.questionId] ?? 0;
    const nextAttempts = prevAttempts + 1;
    const hintsUsed = liveSession.hintsByItem[currentItem.questionId] ?? 0;
    const viewedWorked = Boolean(
      showWorkedSolution || liveSession.workedSolutionViewedByItem[currentItem.questionId]
    );
    const firstAttemptCorrect = nextAttempts === 1 && validation.isCorrect;

    const eventId = `rev-ev-${liveSession.sessionId}-${currentItem.itemIndex}-${currentItem.questionId}-${nextAttempts}`;

    const nextSession: RevisionSessionState = {
      ...liveSession,
      submittedAnswers: {
        ...liveSession.submittedAnswers,
        [currentItem.questionId]: submission,
      },
      resultsByItem: {
        ...liveSession.resultsByItem,
        [currentItem.questionId]: validation.isCorrect,
      },
      attemptsByItem: {
        ...liveSession.attemptsByItem,
        [currentItem.questionId]: nextAttempts,
      },
      completedEventIds: [...liveSession.completedEventIds, eventId],
      updatedAt: new Date().toISOString(),
    };

    setLiveSession(nextSession);
    setFeedback({
      isCorrect: validation.isCorrect,
      title: validation.feedbackTitle,
      body: validation.feedbackBody,
      workedSolution: validation.workedSolution,
    });

    await onSaveRevisionSession(nextSession);

    const attemptConceptId: EducationalConceptId =
      'worldId' in resolvedWrapper
        ? resolvedWrapper.question.primaryConceptId
        : resolvedWrapper.question.conceptId;
    const attemptWorldId: WorldId =
      'worldId' in resolvedWrapper ? resolvedWrapper.worldId : 'math-mountain';

    await onRecordConceptAttempt(
      attemptConceptId,
      attemptWorldId,
      currentItem.levelId,
      currentItem.difficulty,
      validation.isCorrect,
      {
        questionId: currentItem.questionId,
        attempts: nextAttempts,
        hintsUsed,
        firstAttemptCorrect,
        viewedWorkedSolution: viewedWorked,
        submittedValue: submission,
        detectedMisconceptionIds: validation.detectedMisconceptionIds,
        isEquivalentFollowUp: currentItem.isEquivalentFollowUp,
        activityType: 'targeted-revision',
        eventId,
      }
    );
  };

  const handleRevealHint = async () => {
    if (!liveSession || !currentItem) return;
    const nextTier = Math.min(3, (liveSession.hintsByItem[currentItem.questionId] ?? 0) + 1);
    const nextSession: RevisionSessionState = {
      ...liveSession,
      hintsByItem: {
        ...liveSession.hintsByItem,
        [currentItem.questionId]: nextTier,
      },
      updatedAt: new Date().toISOString(),
    };
    setLiveSession(nextSession);
    await onSaveRevisionSession(nextSession);
  };

  const handleToggleWorkedSolution = async () => {
    if (!liveSession || !currentItem) return;
    const nextVal = !showWorkedSolution;
    setShowWorkedSolution(nextVal);
    if (nextVal && !liveSession.workedSolutionViewedByItem[currentItem.questionId]) {
      const nextSession: RevisionSessionState = {
        ...liveSession,
        workedSolutionViewedByItem: {
          ...liveSession.workedSolutionViewedByItem,
          [currentItem.questionId]: true,
        },
        updatedAt: new Date().toISOString(),
      };
      setLiveSession(nextSession);
      await onSaveRevisionSession(nextSession);
    }
  };

  const handleTryEquivalentFollowUp = async () => {
    if (!liveSession || !currentItem) return;
    const usedIds = liveSession.items.map((i) => i.questionId);
    const fresh = selectEquivalentFollowUpQuestion(currentItem, usedIds);
    if (!fresh) {
      setPauseMessage('No additional variant is available in this tier right now.');
      return;
    }

    const updatedItems = liveSession.items.map((it, idx) =>
      idx === liveSession.currentIndex ? fresh : it
    );
    const nextSession: RevisionSessionState = {
      ...liveSession,
      items: updatedItems,
      updatedAt: new Date().toISOString(),
    };
    setLiveSession(nextSession);
    setDraftAnswer('');
    setFeedback(null);
    setShowWorkedSolution(false);
    setPauseMessage('Loaded a fresh equivalent problem for independent practice.');
    await onSaveRevisionSession(nextSession);
  };

  const handlePauseAndSave = async () => {
    if (!liveSession) return;
    const paused: RevisionSessionState = {
      ...liveSession,
      status: 'paused',
      updatedAt: new Date().toISOString(),
    };
    setLiveSession(paused);
    await onSaveRevisionSession(paused);
    setPauseMessage(
      'Session paused and saved locally. Zero penalty applied—resume anytime.'
    );
  };

  const answeredCount = liveSession
    ? liveSession.items.filter((it) => liveSession.resultsByItem[it.questionId] !== undefined)
        .length
    : 0;
  const correctCount = liveSession
    ? liveSession.items.filter((it) => liveSession.resultsByItem[it.questionId] === true).length
    : 0;

  const handleFinishSession = async () => {
    if (!liveSession || isSubmitting || answeredCount === 0) return;
    setIsSubmitting(true);
    try {
      const firstItem = liveSession.items[0];
      const totalAttempts = Math.max(
        answeredCount,
        Object.values(liveSession.attemptsByItem).reduce((acc, v) => acc + v, 0)
      );
      const diffNum =
        firstItem?.difficulty === 'advanced'
          ? 3
          : firstItem?.difficulty === 'intermediate'
          ? 2
          : 1;

      const sessionWorldId: WorldId =
        liveSession.worldFilter && liveSession.worldFilter !== 'all'
          ? liveSession.worldFilter
          : firstItem?.worldId ??
            (firstItem && isRegisteredConceptId(firstItem.conceptId)
              ? getConceptDefinition(firstItem.conceptId).worldId
              : 'math-mountain');

      const outcome = await onRecordActivityCompletion(
        {
          completionEventId: `rev-complete-${liveSession.sessionId}`,
          profileId: profile.id,
          worldId: sessionWorldId,
          levelId: firstItem?.levelId ?? 'mm-01-angles',
          activityId: `revision-camp-${liveSession.sessionId}`,
          conceptId: firstItem?.conceptId ?? 'angle-types',
          activityType: 'targeted-revision',
          difficulty: diffNum,
          correctAnswers: correctCount,
          incorrectAnswers: Math.max(0, answeredCount - correctCount),
          attempts: totalAttempts,
          status: 'completed',
          completedAt: new Date().toISOString(),
        },
        { completesLevel: false }
      );

      const completedState: RevisionSessionState = {
        ...liveSession,
        status: 'completed',
        updatedAt: new Date().toISOString(),
      };
      setLiveSession(completedState);
      await onSaveRevisionSession(completedState);
      setCompletionSummary({
        correct: correctCount,
        answered: answeredCount,
        total: liveSession.items.length,
        outcome,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentConceptDef =
    currentItem && isRegisteredConceptId(currentItem.conceptId)
      ? getConceptDefinition(currentItem.conceptId)
      : null;
  const currentConceptRec = currentItem ? conceptMastery?.[currentItem.conceptId] : undefined;
  const currentBand = resolveConceptStatusBand(currentConceptRec);
  const currentActiveMiscs = currentConceptRec
    ? getActiveMisconceptions(currentConceptRec.activeMisconceptions)
    : [];
  const topMiscDef =
    currentActiveMiscs.length > 0
      ? MISCONCEPTION_DEFINITIONS[currentActiveMiscs[0].misconceptionId]
      : null;

  const autoDiffRecommendation = currentItem
    ? recommendConceptDifficulty({
        conceptRecord: currentConceptRec,
        preferences: prefs,
        manualOverride: manualDifficulty === 'auto' ? undefined : manualDifficulty,
      })
    : null;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Targeted Reinforcement"
        title="Revision Camp"
        subtitle="Untimed, zero-penalty targeted practice tailored to your progress across all six educational worlds and spaced revision queue."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => onNavigate('learning-path')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Learning Path</span>
            </Button>
            <ReadAloudButton
              text={
                resolvedWrapper
                  ? `${resolvedWrapper.question.prompt}${
                      'worldId' in resolvedWrapper && resolvedWrapper.question.contextSentence
                        ? `. ${resolvedWrapper.question.contextSentence}`
                        : ''
                    }`
                  : 'Welcome to Revision Camp. Choose a world focus, mode, and session length to practice any unlocked skill.'
              }
              enabled={profile.settings.ttsEnabled}
              rate={profile.settings.ttsRate}
              label="Read Aloud"
            />
          </div>
        }
      />

      {/* Completion Summary View */}
      {completionSummary ? (
        <Card variant="adventure" padding="lg" className="space-y-5 border-[var(--accent-primary)] sq-topo-backdrop">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2.5 text-lg font-bold text-[var(--text-primary)]">
              <Award className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                Revision Complete · {completionSummary.correct}/{completionSummary.answered} Solved
                ({Math.round((completionSummary.correct / Math.max(1, completionSummary.answered)) * 100)}%)
              </span>
            </div>
            <span className="font-mono-tabular text-sm font-semibold text-[var(--accent-primary)]">
              +{completionSummary.outcome.rewards.xpEarned} XP · +
              {completionSummary.outcome.rewards.coinsEarned} Coins
            </span>
          </div>

          <p className="text-sm text-[var(--text-secondary)]">
            Every solved problem updated your concept mastery record and spaced revision schedule.
            {completionSummary.outcome.notes.length > 0
              ? ` ${completionSummary.outcome.notes.join(' ')}`
              : ''}
          </p>

          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => onNavigate('learning-path')}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>View Updated Learning Path</span>
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setLiveSession(null);
                setCompletionSummary(null);
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Configure Another Session</span>
            </Button>
            <Button variant="ghost" onClick={() => onNavigate('worlds')}>
              <span>Explore Worlds</span>
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Session Configurator (when no live session active) */}
      {!liveSession ? (
        <div className="space-y-6">
          {hasResumableSession && activeRevisionSession ? (
            <Card padding="md" className="flex flex-wrap items-center justify-between gap-4 border-[var(--accent-primary)]">
              <div className="space-y-1">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  Saved Revision Session Ready
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  You paused on problem {activeRevisionSession.currentIndex + 1} of{' '}
                  {activeRevisionSession.items.length} ({activeRevisionSession.mode} mode). Resume
                  with the exact same questions.
                </p>
              </div>
              <Button variant="primary" onClick={resumeSavedSession}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Resume Paused Session</span>
              </Button>
            </Card>
          ) : null}

          <Card variant="adventure" padding="lg" className="flex flex-wrap items-center justify-between gap-4 border-[var(--accent-primary)] sq-topo-backdrop">
            <div className="space-y-1 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                Recommended For You
              </p>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                Recommended Revision Session
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                A calm, untimed mix of skills due for review and unlocked concepts matched to your pace.
              </p>
            </div>
            <Button variant="primary" size="lg" onClick={() => void startNewSession('recommended')}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Start Recommended Revision</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Card>

          <ExpandableSection
            title="Customize Revision Focus & Filters"
            summary={`${MODE_LABELS.find((m) => m.value === selectedMode)?.label ?? selectedMode} · ${selectedSize}`}
            defaultOpen={isFullAdventure || Boolean(initialMode || initialConceptId)}
            reducedMotion={reducedMotion}
          >
            <Card padding="lg" className="space-y-6">
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  1. World Focus
                </h2>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter Revision Camp by world">
                {(
                  [
                    { id: 'all' as const, name: 'All Worlds' },
                    ...WORLDS.map((w) => ({ id: w.id as WorldId, name: w.name })),
                  ] as const
                ).map((entry) => {
                  const selected = selectedWorldFilter === entry.id;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        setSelectedWorldFilter(entry.id);
                        const scoped = getUnlockedConceptDefinitions(nodeProgress, entry.id).filter(
                          (c) =>
                            c.generatorSupport &&
                            (c.worldId !== 'math-mountain' ||
                              (c.stageNumber >= 1 && c.stageNumber <= 11))
                        );
                        if (scoped.length > 0 && !scoped.some((c) => c.conceptId === selectedConceptId)) {
                          setSelectedConceptId(scoped[0].conceptId);
                        }
                      }}
                      className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {entry.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                2. Choose Your Focus Mode
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {MODE_LABELS.map((mode) => {
                  const selected = selectedMode === mode.value;
                  return (
                    <button
                      key={mode.value}
                      type="button"
                      onClick={() => setSelectedMode(mode.value)}
                      className={`rounded-xl border p-4 text-left transition-colors cursor-pointer space-y-1 ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <p className="text-sm font-bold text-[var(--text-primary)]">{mode.label}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{mode.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedMode === 'concept' ? (
              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <label
                  htmlFor="revision-concept-select"
                  className="block text-sm font-bold text-[var(--text-primary)]"
                >
                  Select an Unlocked Concept
                </label>
                <select
                  id="revision-concept-select"
                  value={selectedConceptId}
                  onChange={(e) => setSelectedConceptId(e.target.value as EducationalConceptId)}
                  className="min-h-[44px] w-full max-w-lg rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                >
                  {unlockedSelectableConcepts.map((c) => {
                    const worldTitle = WORLDS.find((w) => w.id === c.worldId)?.name ?? c.worldId;
                    return (
                      <option key={c.conceptId} value={c.conceptId}>
                        {worldTitle} · Stage {String(c.stageNumber).padStart(2, '0')} · {c.displayName}
                      </option>
                    );
                  })}
                </select>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="space-y-2">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  3. Session Length
                </p>
                <SegmentedControl
                  ariaLabel="Select Revision Camp session length"
                  options={SIZE_OPTIONS}
                  value={selectedSize}
                  onChange={setSelectedSize}
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  4. Difficulty Control
                </p>
                <SegmentedControl
                  ariaLabel="Select difficulty mode"
                  options={[
                    { value: 'auto', label: 'Adaptive' },
                    { value: 'beginner', label: 'Beginner' },
                    { value: 'intermediate', label: 'Intermediate' },
                    { value: 'advanced', label: 'Advanced' },
                  ]}
                  value={manualDifficulty}
                  onChange={(val) => setManualDifficulty(val as DifficultyTier | 'auto')}
                />
                <p className="text-xs text-[var(--text-secondary)]">
                  Adaptive mode picks difficulty gradually per concept and lets you override anytime.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button variant="primary" size="lg" onClick={() => void startNewSession()}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Start Revision Session</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
                <Button variant="secondary" onClick={() => onNavigate('settings')}>
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Adaptive Preferences</span>
                </Button>
              </div>
            </Card>
          </ExpandableSection>
        </div>
      ) : null}

      {/* Active Revision Runner */}
      {liveSession && currentItem && resolvedWrapper ? (
        <div className="space-y-6">
          <DifficultySelectorBar
            difficulty={currentItem.difficulty}
            stepLabel={`Problem ${liveSession.currentIndex + 1} of ${liveSession.items.length} · ${
              currentConceptDef?.displayName ?? currentItem.conceptId
            }`}
            onPauseAndSave={handlePauseAndSave}
            pauseStatusMessage={pauseMessage}
          />

          <Card padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-[var(--text-secondary)]">
                <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span className="font-semibold text-[var(--text-primary)]">
                  {WORLDS.find((w) => w.id === (currentItem.worldId ?? currentConceptDef?.worldId ?? 'math-mountain'))?.name ?? 'Math Mountain'} ·{' '}
                  Stage {String(currentItem.stageNumber).padStart(2, '0')} ·{' '}
                  {currentConceptDef?.displayName ?? currentItem.conceptId}
                </span>
                <span aria-hidden="true">·</span>
                <span>{MASTERY_BAND_LABELS[currentBand].studentLabel}</span>
                {isFullAdventure && autoDiffRecommendation ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{autoDiffRecommendation.reason}</span>
                  </>
                ) : null}
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  void handlePauseAndSave();
                  setLiveSession(null);
                }}
              >
                <PauseCircle className="h-4 w-4" aria-hidden="true" />
                <span>Exit to Setup</span>
              </Button>
            </div>

            {topMiscDef ? (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Focus Tip:</strong>{' '}
                {topMiscDef.supportiveGuidance}
              </div>
            ) : null}

            <ProgressBar
              label="Revision Progress"
              value={answeredCount}
              max={liveSession.items.length}
              valueLabel={`${answeredCount} / ${liveSession.items.length} checked · ${correctCount} solved`}
            />

            <ExpandableSection
              title="Jump to Question"
              summary={`Problem ${liveSession.currentIndex + 1} of ${liveSession.items.length}`}
              defaultOpen={isFullAdventure}
              reducedMotion={reducedMotion}
            >
              <div
                className="flex flex-wrap gap-1.5"
                role="navigation"
                aria-label="Revision session problems"
              >
                {liveSession.items.map((item, idx) => {
                  const isCurrent = idx === liveSession.currentIndex;
                  const res = liveSession.resultsByItem[item.questionId];
                  return (
                    <button
                      key={`${item.itemIndex}-${item.questionId}`}
                      type="button"
                      onClick={() => void selectQuestionIndex(idx)}
                      className={`min-h-[38px] min-w-[44px] rounded-lg border px-2.5 font-mono-tabular text-xs font-semibold cursor-pointer ${
                        isCurrent
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : res === true
                          ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                          : res === false
                          ? 'border-amber-400 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      Q{idx + 1}
                    </button>
                  );
                })}
              </div>
            </ExpandableSection>
          </Card>

          <Card variant="learning" padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                  Targeted Revision · {currentItem.difficulty}
                  {currentItem.isEquivalentFollowUp ? ' · Fresh Practice Variant' : ''}
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                  {resolvedWrapper.question.prompt}
                </h2>
              </div>
              <ReadAloudButton
                text={resolvedWrapper.question.prompt}
                enabled={profile.settings.ttsEnabled}
                rate={profile.settings.ttsRate}
                label="Read Problem"
              />
            </div>

            <RevisionQuestionRenderer
              wrapper={resolvedWrapper}
              value={draftAnswer}
              onChange={setDraftAnswer}
              onSubmit={(overrideVal) => void handleCheckAnswer(overrideVal)}
              reducedMotion={profile.settings.reducedMotion}
              disabled={liveSession.status === 'completed'}
              ttsEnabled={profile.settings.ttsEnabled}
              ttsRate={profile.settings.ttsRate}
            />

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={() => void handleCheckAnswer()}>
                <span>Check Answer</span>
              </Button>

              {showWorkedSolution ||
              liveSession.workedSolutionViewedByItem[currentItem.questionId] ? (
                <Button variant="secondary" size="sm" onClick={() => void handleTryEquivalentFollowUp()}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Try Equivalent Problem</span>
                </Button>
              ) : null}
            </div>

            <HintFeedbackPanel
              hints={resolvedWrapper.question.hints}
              hintsRevealed={liveSession.hintsByItem[currentItem.questionId] ?? 0}
              onRevealNextHint={() => void handleRevealHint()}
              feedback={feedback}
              showWorkedSolution={showWorkedSolution}
              onToggleWorkedSolution={() => void handleToggleWorkedSolution()}
              ttsEnabled={profile.settings.ttsEnabled}
              ttsRate={profile.settings.ttsRate}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
              <Button
                variant="secondary"
                disabled={liveSession.currentIndex === 0}
                onClick={() => void selectQuestionIndex(liveSession.currentIndex - 1)}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </Button>

              <div className="flex flex-wrap items-center gap-3">
                {liveSession.currentIndex < liveSession.items.length - 1 ? (
                  <Button
                    variant="secondary"
                    onClick={() => void selectQuestionIndex(liveSession.currentIndex + 1)}
                  >
                    <span>Next Problem</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                ) : null}

                {answeredCount >= 1 && liveSession.status !== 'completed' ? (
                  <Button
                    variant="primary"
                    disabled={isSubmitting}
                    onClick={() => void handleFinishSession()}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isSubmitting
                        ? 'Saving Progress...'
                        : answeredCount === liveSession.items.length
                        ? 'Complete Revision Session'
                        : `Finish Early (${answeredCount}/${liveSession.items.length} Checked)`}
                    </span>
                  </Button>
                ) : null}
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
};
