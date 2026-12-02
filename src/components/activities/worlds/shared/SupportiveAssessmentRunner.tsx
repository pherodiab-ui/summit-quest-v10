import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Shield } from 'lucide-react';
import type { ActivitySessionRecord, ConceptAttemptMeta } from '../../../../types';
import type { SupportiveQuestion } from '../../../../types/supportive';
import { Button } from '../../../ui/Button';
import { Card } from '../../../ui/Card';
import { ExpandableSection } from '../../../ui/ExpandableSection';
import { StageRouterProps } from '../../stageRegistry';
import { DifficultySelectorBar } from '../../DifficultySelectorBar';
import { SupportiveQuestionCard } from './SupportiveQuestionCard';

export interface SupportiveAssessmentRunnerProps {
  routerProps: StageRouterProps;
  prefix: string;
  mode: 'challenge' | 'boss-battle';
  title: string;
  subtitle: string;
  questions: SupportiveQuestion[];
}

export const SupportiveAssessmentRunner: React.FC<SupportiveAssessmentRunnerProps> = ({
  routerProps,
  prefix,
  mode,
  title,
  subtitle,
  questions,
}) => {
  const {
    profileId,
    worldId,
    levelId,
    activitySessions,
    ttsEnabled,
    ttsRate,
    reducedMotion,
    isFullAdventure,
    onSaveSession,
    onRecordConceptAttempt,
    onCompleteActivity,
    onReturnToWorldMap,
  } = routerProps;
  const fullAdventure = Boolean(isFullAdventure);

  const activityId = mode === 'boss-battle' ? `${prefix}-boss` : `${prefix}-challenge`;
  const existing = activitySessions[activityId];

  const [stepIdx, setStepIdx] = useState<number>(() =>
    existing && existing.currentStepIndex < questions.length ? existing.currentStepIndex : 0
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>(
    () => existing?.selectedAnswers ?? {}
  );
  const [resultsByStep, setResultsByStep] = useState<Record<string, boolean>>(
    () => existing?.resultsByStep ?? {}
  );
  const [hintsUsed, setHintsUsed] = useState<Record<string, number>>(
    () => existing?.hintTiersUsed ?? {}
  );
  const [attemptsByStep, setAttemptsByStep] = useState<Record<string, number>>(
    () => existing?.attemptsByStep ?? {}
  );
  const [memoryPhases, setMemoryPhases] = useState<
    Record<string, { phase: 'present' | 'recall'; mode: 'single-pass' | 'repeated' }>
  >(() =>
    ((existing?.customState?.memoryPhases as Record<
      string,
      { phase: 'present' | 'recall'; mode: 'single-pass' | 'repeated' }
    >) ?? {})
  );
  const [pauseMsg, setPauseMsg] = useState<string | null>(null);
  const [summaryMsg, setSummaryMsg] = useState<string | null>(null);

  const currentQuestion = questions[stepIdx] ?? questions[0];
  const answeredCount = useMemo(
    () => questions.filter((q) => resultsByStep[q.id] !== undefined).length,
    [questions, resultsByStep]
  );

  if (!currentQuestion) return null;

  const activityType = mode === 'boss-battle' ? 'boss-battle' : 'supportive-exercise';

  const buildSession = (
    status: ActivitySessionRecord['status'],
    nextIdx: number,
    nextAnswers: Record<string, string>,
    nextResults: Record<string, boolean>,
    nextHints: Record<string, number>,
    nextAttempts: Record<string, number>,
    nextMemPhases: Record<string, { phase: 'present' | 'recall'; mode: 'single-pass' | 'repeated' }>
  ): ActivitySessionRecord => {
    const nowIso = new Date().toISOString();
    return {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: mode === 'boss-battle' ? 'boss-battle' : 'challenge',
      currentStepIndex: nextIdx,
      totalSteps: questions.length,
      difficulty: currentQuestion.difficulty,
      questionIds: questions.map((q) => q.id),
      selectedAnswers: nextAnswers,
      resultsByStep: nextResults,
      hintTiersUsed: nextHints,
      attemptsByStep: nextAttempts,
      customState: {
        memoryPhases: nextMemPhases,
      },
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType,
      status,
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
  };

  const handleSubmit = async (
    answer: string,
    isCorrect: boolean,
    meta: ConceptAttemptMeta
  ) => {
    const qid = currentQuestion.id;
    const nextAnswers = { ...selectedAnswers, [qid]: answer };
    const nextResults = { ...resultsByStep, [qid]: isCorrect };
    const nextHints = { ...hintsUsed, [qid]: meta.hintsUsed ?? 0 };
    const nextAttempts = { ...attemptsByStep, [qid]: meta.attempts ?? 1 };

    setSelectedAnswers(nextAnswers);
    setResultsByStep(nextResults);
    setHintsUsed(nextHints);
    setAttemptsByStep(nextAttempts);

    await onSaveSession(
      buildSession(
        'in_progress',
        stepIdx,
        nextAnswers,
        nextResults,
        nextHints,
        nextAttempts,
        memoryPhases
      )
    );

    await onRecordConceptAttempt(
      currentQuestion.primaryConceptId,
      worldId,
      levelId,
      currentQuestion.difficulty,
      isCorrect,
      {
        ...meta,
        eventId: `${activityId}::${qid}::${meta.attempts ?? 1}`,
        activityId,
        activityType,
      }
    );
  };

  const handleMemoryChange = async (
    phase: 'present' | 'recall',
    memMode: 'single-pass' | 'repeated'
  ) => {
    const nextMem = { ...memoryPhases, [currentQuestion.id]: { phase, mode: memMode } };
    setMemoryPhases(nextMem);
    await onSaveSession(
      buildSession(
        'in_progress',
        stepIdx,
        selectedAnswers,
        resultsByStep,
        hintsUsed,
        attemptsByStep,
        nextMem
      )
    );
  };

  const handlePause = async () => {
    await onSaveSession(
      buildSession(
        'paused',
        stepIdx,
        selectedAnswers,
        resultsByStep,
        hintsUsed,
        attemptsByStep,
        memoryPhases
      )
    );
    setPauseMsg('Assessment saved — resume anytime without penalty.');
  };

  const PASS_THRESHOLD_PERCENT = 70;

  const handleComplete = async () => {
    const correctCount = questions.filter((q) => resultsByStep[q.id]).length;
    const incorrectCount = questions.filter((q) => resultsByStep[q.id] === false).length;
    const checkedCount = correctCount + incorrectCount;

    if (checkedCount < questions.length) {
      const remaining = questions.length - checkedCount;
      setSummaryMsg(
        `Check all ${questions.length} tasks before completing this stage (${remaining} remaining).`
      );
      return;
    }

    const accuracyPercent = Math.round((correctCount / questions.length) * 100);
    const passed = accuracyPercent >= PASS_THRESHOLD_PERCENT;

    const session = buildSession(
      passed ? 'completed' : 'in_progress',
      questions.length - 1,
      selectedAnswers,
      resultsByStep,
      hintsUsed,
      attemptsByStep,
      memoryPhases
    );
    await onSaveSession(session);
    const outcome = await onCompleteActivity(
      {
        completionEventId: passed ? session.completionEventId : `${session.completionEventId}-attempt-${Date.now()}`,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: currentQuestion.primaryConceptId,
        activityType,
        difficulty:
          currentQuestion.difficulty === 'advanced'
            ? 5
            : currentQuestion.difficulty === 'intermediate'
            ? 3
            : 1,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        attempts: Object.values(attemptsByStep).reduce((acc, v) => acc + v, 0) || 1,
        status: passed ? 'completed' : 'attempted',
        completedAt: new Date().toISOString(),
      },
      { completesLevel: passed }
    );

    if (!passed) {
      const needed = Math.ceil((PASS_THRESHOLD_PERCENT / 100) * questions.length);
      setSummaryMsg(
        `Score: ${accuracyPercent}% (${correctCount} / ${questions.length}). Reach ${PASS_THRESHOLD_PERCENT}% (${needed} / ${questions.length}) to unlock the next stage. No XP or coins were deducted — try again whenever you are ready.`
      );
      return;
    }

    if (!outcome.ok) {
      setSummaryMsg(outcome.error ?? 'Progress could not be saved right now. Please try again.');
      return;
    }

    setSummaryMsg(
      `Stage complete! ${correctCount} / ${questions.length} tasks (${accuracyPercent}%) answered accurately. You can replay anytime without losing earned rewards.`
    );
  };

  const handleReplay = () => {
    setStepIdx(0);
    setSelectedAnswers({});
    setResultsByStep({});
    setHintsUsed({});
    setAttemptsByStep({});
    setMemoryPhases({});
    setSummaryMsg(null);
    setPauseMsg(null);
  };

  const activeMem = memoryPhases[currentQuestion.id];

  const worldAccentBorder: Record<string, string> = {
    'sound-island': 'border-t-[3px] border-t-[var(--world-sound)]',
    'word-forest': 'border-t-[3px] border-t-[var(--world-word)]',
    'memory-valley': 'border-t-[3px] border-t-[var(--world-memory)]',
    'story-kingdom': 'border-t-[3px] border-t-[var(--world-story)]',
    'focus-city': 'border-t-[3px] border-t-[var(--world-focus)]',
  };

  const renderTaskPills = () => (
    <div className="flex flex-wrap gap-1.5" role="navigation" aria-label="Assessment task list">
      {questions.map((q, idx) => {
        const isCurrent = idx === stepIdx;
        const res = resultsByStep[q.id];
        return (
          <button
            key={q.id}
            type="button"
            onClick={() => setStepIdx(idx)}
            className={`min-h-[34px] min-w-[38px] rounded-lg border px-2 font-mono-tabular text-xs font-semibold cursor-pointer transition-colors ${
              isCurrent
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : res === true
                ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                : res === false
                ? 'border-amber-400 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            {res === true ? `✓${idx + 1}` : idx + 1}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      <Card
        variant={mode === 'boss-battle' && fullAdventure ? 'adventure' : 'default'}
        padding="md"
        className={`space-y-3 ${worldAccentBorder[worldId] ?? ''}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {mode === 'boss-battle' ? (
              <Shield className="h-5 w-5 text-[var(--accent-gold)] shrink-0" aria-hidden="true" />
            ) : null}
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h2>
              {fullAdventure ? <p className="text-xs text-[var(--text-secondary)]">{subtitle}</p> : null}
            </div>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
            {answeredCount} / {questions.length} checked
          </span>
        </div>

        {fullAdventure ? (
          renderTaskPills()
        ) : (
          <ExpandableSection
            title="Jump to Task"
            summary={`Task ${stepIdx + 1} of ${questions.length}`}
            defaultOpen={false}
            reducedMotion={reducedMotion}
          >
            {renderTaskPills()}
          </ExpandableSection>
        )}
      </Card>

      <DifficultySelectorBar
        difficulty={currentQuestion.difficulty}
        stepLabel={`${mode === 'boss-battle' ? 'Capstone Encounter' : 'Stage Challenge'} · Task ${
          stepIdx + 1
        } / ${questions.length}`}
        onPauseAndSave={handlePause}
        pauseStatusMessage={pauseMsg}
      />

      <Card variant="learning" padding="lg" className="space-y-5">
        <SupportiveQuestionCard
          question={currentQuestion}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
          savedAnswer={selectedAnswers[currentQuestion.id] ?? ''}
          savedCorrect={resultsByStep[currentQuestion.id]}
          savedHints={hintsUsed[currentQuestion.id] ?? 0}
          savedAttempts={attemptsByStep[currentQuestion.id] ?? 0}
          initialMemoryPhase={activeMem?.phase ?? 'present'}
          initialMemoryMode={activeMem?.mode ?? 'single-pass'}
          onMemoryStateChange={handleMemoryChange}
          onSubmitAnswer={handleSubmit}
        />

        {summaryMsg ? (
          <div
            role="status"
            className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-2"
          >
            <p className="text-sm font-medium text-[var(--text-primary)]">{summaryMsg}</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={handleReplay}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Replay Practice Set (Rewards Preserved)</span>
              </Button>
              <Button type="button" variant="primary" size="sm" onClick={onReturnToWorldMap}>
                <span>Return to World Map</span>
              </Button>
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {stepIdx < questions.length - 1 ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setStepIdx((i) => Math.min(questions.length - 1, i + 1))}
              >
                <span>Next Task</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button type="button" variant="primary" size="sm" onClick={handleComplete}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {mode === 'boss-battle' ? 'Complete World Capstone' : 'Complete Stage Challenge'}
                </span>
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
