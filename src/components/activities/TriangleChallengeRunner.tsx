import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { validateTriangleQuestionAnswer } from '../../algorithms/triangleMath';
import { generateTriangleChallengeQuestions } from '../../algorithms/triangleQuestionGenerator';
import { EXPLORE_DEFAULT_TRIANGLE } from '../../constants/triangleClassificationContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  DifficultyTier,
  GeometryConceptId,
  TriangleVertices,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { SvgTriangleDiagram } from './SvgTriangleDiagram';
import { TriangleConstructionWorkbench } from './TriangleConstructionWorkbench';

export interface TriangleChallengeRunnerProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  isLevelAlreadyCompleted: boolean;
  existingSession?: ActivitySessionRecord;
  ttsEnabled: boolean;
  ttsRate: number;
  reducedMotion?: boolean;
  isFullAdventure?: boolean;
  onSaveSession: (session: ActivitySessionRecord) => Promise<void>;
  onRecordConceptAttempt: (
    conceptId: GeometryConceptId,
    worldId: WorldId,
    levelId: string,
    difficulty: DifficultyTier,
    isCorrect: boolean
  ) => Promise<void>;
  onCompleteActivity: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onReturnToWorldMap: () => void;
}

const CHALLENGE_ACTIVITY_ID = 'mm-02-challenge';
const PASS_THRESHOLD_PERCENT = 70;

function makeChallengeEventId(profileId: string): string {
  return `evt-${profileId}-${CHALLENGE_ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function parseSavedVertices(raw: string | undefined, fallback: TriangleVertices): TriangleVertices {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as TriangleVertices;
    if (parsed?.a && parsed?.b && parsed?.c) return parsed;
  } catch {
    // ignore malformed draft
  }
  return fallback;
}

export const TriangleChallengeRunner: React.FC<TriangleChallengeRunnerProps> = ({
  profileId,
  worldId,
  levelId,
  isLevelAlreadyCompleted,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion = false,
  isFullAdventure = false,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onReturnToWorldMap,
}) => {
  const questions = useMemo(() => generateTriangleChallengeQuestions(), []);

  const [stepIndex, setStepIndex] = useState<number>(existingSession?.currentStepIndex ?? 0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>(
    existingSession?.selectedAnswers ?? {}
  );
  const [resultsByStep, setResultsByStep] = useState<Record<string, boolean>>(
    existingSession?.resultsByStep ?? {}
  );
  const [hintTiersUsed, setHintTiersUsed] = useState<Record<string, number>>(
    existingSession?.hintTiersUsed ?? {}
  );
  const [attemptsByStep, setAttemptsByStep] = useState<Record<string, number>>(
    existingSession?.attemptsByStep ?? {}
  );
  const [completionEventId, setCompletionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeChallengeEventId(profileId)
  );
  const [sessionStatus, setSessionStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());

  const [draftInput, setDraftInput] = useState<string>('');
  const [constructedVertices, setConstructedVertices] = useState<TriangleVertices>(
    EXPLORE_DEFAULT_TRIANGLE
  );
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(null);
  const [showWorkedSolution, setShowWorkedSolution] = useState(false);
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [summaryBanner, setSummaryBanner] = useState<{
    passed: boolean;
    accuracy: number;
    correct: number;
    total: number;
    unlockedNext: boolean;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const safeStep = Math.max(0, Math.min(questions.length - 1, stepIndex));
  const question = questions[safeStep];

  useEffect(() => {
    const savedVal = selectedAnswers[question.id] ?? '';
    setDraftInput(savedVal);
    if (question.inputMode === 'triangle-construct') {
      setConstructedVertices(
        parseSavedVertices(savedVal, question.vertices ?? EXPLORE_DEFAULT_TRIANGLE)
      );
    }
    setShowWorkedSolution(false);
    if (resultsByStep[question.id] !== undefined) {
      const wasCorrect = resultsByStep[question.id] === true;
      setFeedback({
        isCorrect: wasCorrect,
        title: wasCorrect ? 'Answer Recorded: Correct' : 'Answer Recorded — Review & Retry Anytime',
        body: question.conceptExplanation,
        workedSolution: question.workedSolution,
      });
    } else {
      setFeedback(null);
    }
  }, [question.id]);

  const persistSession = async (
    overrides?: Partial<
      Pick<
        ActivitySessionRecord,
        | 'currentStepIndex'
        | 'selectedAnswers'
        | 'resultsByStep'
        | 'hintTiersUsed'
        | 'attemptsByStep'
        | 'completionEventId'
        | 'status'
      >
    >
  ) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${CHALLENGE_ACTIVITY_ID}`,
      profileId,
      activityId: CHALLENGE_ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'challenge',
      currentStepIndex: overrides?.currentStepIndex ?? safeStep,
      difficulty: 'intermediate',
      questionIds: questions.map((q) => q.id),
      selectedAnswers: overrides?.selectedAnswers ?? selectedAnswers,
      resultsByStep: overrides?.resultsByStep ?? resultsByStep,
      hintTiersUsed: overrides?.hintTiersUsed ?? hintTiersUsed,
      attemptsByStep: overrides?.attemptsByStep ?? attemptsByStep,
      completionEventId: overrides?.completionEventId ?? completionEventId,
      activityType: 'geometry-problem',
      status: overrides?.status ?? sessionStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    };
    await onSaveSession(record);
  };

  const answeredCount = questions.filter((q) => resultsByStep[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => resultsByStep[q.id] === true).length;
  const allAnswered = answeredCount === questions.length;

  const handleCheckQuestion = async () => {
    const submission =
      question.inputMode === 'triangle-construct'
        ? JSON.stringify(constructedVertices)
        : draftInput;

    const validation = validateTriangleQuestionAnswer(question, submission);
    if (!validation.validInput) {
      setFeedback({
        isCorrect: false,
        title: validation.feedbackTitle,
        body: validation.feedbackBody,
      });
      return;
    }

    const nextAnswers = { ...selectedAnswers, [question.id]: submission.trim() };
    const nextAttempts = {
      ...attemptsByStep,
      [question.id]: (attemptsByStep[question.id] ?? 0) + 1,
    };
    const nextResults = {
      ...resultsByStep,
      [question.id]: validation.isCorrect,
    };

    setSelectedAnswers(nextAnswers);
    setAttemptsByStep(nextAttempts);
    setResultsByStep(nextResults);
    setFeedback({
      isCorrect: validation.isCorrect,
      title: validation.feedbackTitle,
      body: validation.feedbackBody,
      workedSolution: validation.workedSolution,
    });

    await onRecordConceptAttempt(
      question.conceptId,
      worldId,
      levelId,
      question.difficulty,
      validation.isCorrect
    );

    await persistSession({
      selectedAnswers: nextAnswers,
      attemptsByStep: nextAttempts,
      resultsByStep: nextResults,
      status: sessionStatus === 'completed' ? 'completed' : 'in_progress',
    });
  };

  const handleRevealHint = async () => {
    const nextTier = Math.min(3, (hintTiersUsed[question.id] ?? 0) + 1);
    const nextHints = { ...hintTiersUsed, [question.id]: nextTier };
    setHintTiersUsed(nextHints);
    await persistSession({ hintTiersUsed: nextHints });
  };

  const handlePauseAndSave = async () => {
    const nextStatus = sessionStatus === 'completed' ? 'completed' : 'paused';
    setSessionStatus(nextStatus);
    await persistSession({ status: nextStatus });
    setPauseMessage('Challenge progress saved locally. Resume anytime with no timer pressure.');
  };

  const handleSubmitChallenge = async () => {
    if (!allAnswered || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const accuracy = Math.round((correctCount / questions.length) * 100);
      const passed = accuracy >= PASS_THRESHOLD_PERCENT;
      const totalAttempts = Math.max(
        1,
        Object.values(attemptsByStep).reduce((acc, v) => acc + v, 0)
      );

      const outcome = await onCompleteActivity(
        {
          completionEventId,
          profileId,
          worldId,
          levelId,
          activityId: CHALLENGE_ACTIVITY_ID,
          conceptId: 'triangle-classification',
          activityType: 'geometry-problem',
          difficulty: 2,
          correctAnswers: correctCount,
          incorrectAnswers: questions.length - correctCount,
          attempts: totalAttempts,
          status: passed ? 'completed' : 'attempted',
          completedAt: new Date().toISOString(),
        },
        { completesLevel: passed }
      );

      const nextStatus = passed ? 'completed' : 'in_progress';
      const nextEventId = passed ? completionEventId : makeChallengeEventId(profileId);
      setSessionStatus(nextStatus);
      if (!passed) setCompletionEventId(nextEventId);

      await persistSession({ status: nextStatus, completionEventId: nextEventId });
      setSummaryBanner({
        passed,
        accuracy,
        correct: correctCount,
        total: questions.length,
        unlockedNext: outcome.unlockedNextLevelIds.includes('mm-03-triangle-properties'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryChallenge = async () => {
    const freshId = makeChallengeEventId(profileId);
    setStepIndex(0);
    setSelectedAnswers({});
    setResultsByStep({});
    setHintTiersUsed({});
    setAttemptsByStep({});
    setCompletionEventId(freshId);
    setSessionStatus('in_progress');
    setSummaryBanner(null);
    setFeedback(null);
    setDraftInput('');
    await persistSession({
      currentStepIndex: 0,
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completionEventId: freshId,
      status: sessionStatus === 'completed' ? 'completed' : 'in_progress',
    });
  };

  return (
    <div className="space-y-6">
      <DifficultySelectorBar
        difficulty={question.difficulty}
        stepLabel={`Challenge Problem ${safeStep + 1} of ${questions.length} · Untimed`}
        onPauseAndSave={handlePauseAndSave}
        pauseStatusMessage={pauseMessage}
      />

      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              Stage 2 Challenge ({answeredCount}/{questions.length} Checked · {correctCount}{' '}
              Correct · Pass at {PASS_THRESHOLD_PERCENT}%)
            </span>
          </div>
          {isLevelAlreadyCompleted ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Stage 02 Completed</span>
            </span>
          ) : null}
        </div>

        <ProgressBar
          label="Challenge Progress"
          value={answeredCount}
          max={questions.length}
          valueLabel={`${answeredCount} / ${questions.length}`}
        />

        <ExpandableSection
          title="Jump to Question"
          summary={`Q${safeStep + 1} of ${questions.length}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div
            className="grid grid-cols-5 sm:grid-cols-9 gap-1.5"
            role="navigation"
            aria-label="Triangle Challenge questions"
          >
            {questions.map((q, idx) => {
              const isCurrent = idx === safeStep;
              const res = resultsByStep[q.id];
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={async () => {
                    setStepIndex(idx);
                    await persistSession({ currentStepIndex: idx });
                  }}
                  className={`min-h-[40px] rounded-lg border font-mono-tabular text-xs font-semibold cursor-pointer ${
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

      {summaryBanner ? (
        <Card padding="md" className="space-y-3 border-[var(--accent-primary)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
              <Award className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {summaryBanner.passed
                  ? `Stage 02 Complete! Score: ${summaryBanner.accuracy}% (${summaryBanner.correct}/${summaryBanner.total})`
                  : `Score: ${summaryBanner.accuracy}% (${summaryBanner.correct}/${summaryBanner.total}) — Keep Going!`}
              </span>
            </div>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            {summaryBanner.passed
              ? summaryBanner.unlockedNext
                ? 'Stage 03 (Triangle Properties Pass) is now unlocked and playable on Math Mountain! Keep climbing toward Stage 12.'
                : 'Stage 02 mastery recorded cleanly. You can revisit anytime or continue climbing Math Mountain.'
              : `No XP or coins were deducted. You need ${PASS_THRESHOLD_PERCENT}% (${Math.ceil(
                  (PASS_THRESHOLD_PERCENT / 100) * summaryBanner.total
                )}/${summaryBanner.total}) to complete Stage 02. Review any hints and retry anytime!`}
          </p>
          <div className="flex flex-wrap gap-3">
            {summaryBanner.passed ? (
              <Button variant="primary" onClick={onReturnToWorldMap}>
                <span>Return to Math Mountain Map</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button variant="primary" onClick={handleRetryChallenge}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Retry Challenge Assessment</span>
              </Button>
            )}
          </div>
        </Card>
      ) : null}

      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
              Challenge · {question.difficulty}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              {question.prompt}
            </h2>
          </div>
          <ReadAloudButton
            text={question.prompt}
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Problem"
          />
        </div>

        {question.evidenceNotes && question.evidenceNotes.length > 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Given Evidence
            </p>
            <ul className="space-y-1 text-sm text-[var(--text-primary)] list-disc pl-5">
              {question.evidenceNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {question.inputMode === 'triangle-construct' && question.constructionTarget ? (
          <TriangleConstructionWorkbench
            vertices={constructedVertices}
            initialVertices={question.vertices ?? EXPLORE_DEFAULT_TRIANGLE}
            targetMission={question.constructionTarget}
            onChangeVertices={setConstructedVertices}
          />
        ) : (
          <>
            {question.vertices ? (
              <div className="max-w-md">
                <SvgTriangleDiagram
                  vertices={question.vertices}
                  options={question.diagramOptions}
                />
              </div>
            ) : null}

            {question.choices ? (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                role="radiogroup"
                aria-label={question.prompt}
              >
                {question.choices.map((choice) => {
                  const selected = draftInput === choice.value;
                  return (
                    <button
                      key={choice.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setDraftInput(choice.value)}
                      className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={handleCheckQuestion}>
            <span>
              {question.inputMode === 'triangle-construct'
                ? 'Check Construction'
                : 'Check Problem'}
            </span>
          </Button>
          <Button variant="ghost" size="sm" onClick={handleRetryChallenge}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Restart Challenge</span>
          </Button>
        </div>

        <HintFeedbackPanel
          hints={question.hints}
          hintsRevealed={hintTiersUsed[question.id] ?? 0}
          onRevealNextHint={handleRevealHint}
          feedback={feedback}
          showWorkedSolution={showWorkedSolution}
          onToggleWorkedSolution={() => setShowWorkedSolution((v) => !v)}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <Button
            variant="secondary"
            disabled={safeStep === 0}
            onClick={async () => {
              const prev = Math.max(0, safeStep - 1);
              setStepIndex(prev);
              await persistSession({ currentStepIndex: prev });
            }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </Button>

          <div className="flex flex-wrap items-center gap-3">
            {safeStep < questions.length - 1 ? (
              <Button
                variant="primary"
                onClick={async () => {
                  const next = Math.min(questions.length - 1, safeStep + 1);
                  setStepIndex(next);
                  await persistSession({ currentStepIndex: next });
                }}
              >
                <span>Next Problem</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : allAnswered ? (
              <Button variant="primary" disabled={isSubmitting} onClick={handleSubmitChallenge}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Evaluating...' : 'Submit Stage 2 Challenge'}</span>
              </Button>
            ) : (
              <span className="text-xs text-[var(--text-secondary)]">
                Check all {questions.length} problems before submitting the Stage 2 Challenge.
              </span>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
