import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  evaluateTriangleInequality,
  validateTrianglePropertyAnswer,
} from '../../algorithms/trianglePropertiesMath';
import { generateTrianglePropertiesChallengeQuestions } from '../../algorithms/trianglePropertiesQuestionGenerator';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  DifficultyTier,
  GeometryConceptId,
  TrianglePropertyQuestion,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { SvgTrianglePropertyDiagram } from './SvgTrianglePropertyDiagram';

export interface TrianglePropertiesChallengeRunnerProps {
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

const CHALLENGE_ACTIVITY_ID = 'mm-03-challenge';
const PASS_THRESHOLD_PERCENT = 70;

function makeChallengeEventId(profileId: string): string {
  return `evt-${profileId}-${CHALLENGE_ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function getInitialSideBuild(question: TrianglePropertyQuestion, savedRaw?: string): {
  a: number;
  b: number;
  c: number;
} {
  if (savedRaw) {
    try {
      const parsed = JSON.parse(savedRaw) as { a: number; b: number; c: number };
      if (
        typeof parsed?.a === 'number' &&
        typeof parsed?.b === 'number' &&
        typeof parsed?.c === 'number'
      ) {
        return parsed;
      }
    } catch {
      // ignore
    }
  }
  const c = question.sideBuildConstraints;
  if (question.diagram.kind === 'triangle-sides') {
    return {
      a: c?.fixedA ?? question.diagram.sideAB,
      b: c?.fixedB ?? question.diagram.sideBC,
      c: question.diagram.sideCA,
    };
  }
  return { a: c?.fixedA ?? 3, b: c?.fixedB ?? 6, c: 9 };
}

function parseSavedIntegers(savedRaw?: string): number[] {
  if (!savedRaw) return [];
  try {
    const arr = savedRaw.startsWith('[')
      ? (JSON.parse(savedRaw) as number[])
      : savedRaw.split(',').map((s) => Number(s.trim()));
    return arr.filter((n) => Number.isFinite(n));
  } catch {
    return [];
  }
}

export const TrianglePropertiesChallengeRunner: React.FC<
  TrianglePropertiesChallengeRunnerProps
> = ({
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
  const [difficulty, setDifficulty] = useState<DifficultyTier>(
    existingSession?.difficulty ?? 'intermediate'
  );
  const questions = useMemo(
    () => generateTrianglePropertiesChallengeQuestions(difficulty),
    [difficulty]
  );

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
  const [selectedIntegers, setSelectedIntegers] = useState<number[]>([]);
  const [sideBuild, setSideBuild] = useState<{ a: number; b: number; c: number }>({
    a: 3,
    b: 6,
    c: 9,
  });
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
    if (question.inputMode === 'multi-select-integers') {
      setSelectedIntegers(parseSavedIntegers(savedVal));
    }
    if (question.inputMode === 'side-lengths-build') {
      setSideBuild(getInitialSideBuild(question, savedVal));
    }
    setShowWorkedSolution(false);
    if (resultsByStep[question.id] !== undefined) {
      const wasCorrect = resultsByStep[question.id] === true;
      setFeedback({
        isCorrect: wasCorrect,
        title: wasCorrect
          ? 'Answer Recorded: Correct'
          : 'Answer Recorded — Review & Retry Anytime',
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
        | 'difficulty'
        | 'currentStepIndex'
        | 'selectedAnswers'
        | 'resultsByStep'
        | 'hintTiersUsed'
        | 'attemptsByStep'
        | 'completionEventId'
        | 'status'
      >
    > & { nextQuestions?: TrianglePropertyQuestion[] }
  ) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${CHALLENGE_ACTIVITY_ID}`,
      profileId,
      activityId: CHALLENGE_ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'challenge',
      currentStepIndex: overrides?.currentStepIndex ?? safeStep,
      difficulty: overrides?.difficulty ?? difficulty,
      questionIds: (overrides?.nextQuestions ?? questions).map((q) => q.id),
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

  const handleChangeDifficulty = async (nextDiff: DifficultyTier) => {
    if (nextDiff === difficulty) return;
    const nextQs = generateTrianglePropertiesChallengeQuestions(nextDiff);
    const freshId =
      sessionStatus === 'completed' ? completionEventId : makeChallengeEventId(profileId);
    setDifficulty(nextDiff);
    setStepIndex(0);
    setSelectedAnswers({});
    setResultsByStep({});
    setHintTiersUsed({});
    setAttemptsByStep({});
    setCompletionEventId(freshId);
    setSummaryBanner(null);
    setFeedback(null);
    setDraftInput('');
    setSelectedIntegers([]);
    setPauseMessage(`Switched Stage 3 Challenge to ${nextDiff} difficulty.`);
    await persistSession({
      difficulty: nextDiff,
      nextQuestions: nextQs,
      currentStepIndex: 0,
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completionEventId: freshId,
      status: sessionStatus === 'completed' ? 'completed' : 'in_progress',
    });
  };

  const answeredCount = questions.filter((q) => resultsByStep[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => resultsByStep[q.id] === true).length;
  const allAnswered = answeredCount === questions.length;

  const handleCheckQuestion = async () => {
    let submission = draftInput;
    if (question.inputMode === 'side-lengths-build') {
      submission = JSON.stringify(sideBuild);
    } else if (question.inputMode === 'multi-select-integers') {
      submission = JSON.stringify([...selectedIntegers].sort((u, v) => u - v));
    }

    const validation = validateTrianglePropertyAnswer(question, submission);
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
      const diffNum = difficulty === 'beginner' ? 1 : difficulty === 'intermediate' ? 2 : 3;

      const outcome = await onCompleteActivity(
        {
          completionEventId,
          profileId,
          worldId,
          levelId,
          activityId: CHALLENGE_ACTIVITY_ID,
          conceptId: 'triangle-properties',
          activityType: 'geometry-problem',
          difficulty: diffNum,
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
        unlockedNext: outcome.unlockedNextLevelIds.includes('mm-04-altitudes-medians'),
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
    setSelectedIntegers([]);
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
        difficulty={difficulty}
        onChangeDifficulty={handleChangeDifficulty}
        stepLabel={`Challenge Problem ${safeStep + 1} of ${questions.length} · Untimed`}
        onPauseAndSave={handlePauseAndSave}
        pauseStatusMessage={pauseMessage}
      />

      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              Stage 3 Challenge ({answeredCount}/{questions.length} Checked · {correctCount}{' '}
              Correct · Pass at {PASS_THRESHOLD_PERCENT}%)
            </span>
          </div>
          {isLevelAlreadyCompleted ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Stage 03 Completed</span>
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
            className="grid grid-cols-4 sm:grid-cols-8 gap-1.5"
            role="navigation"
            aria-label="Triangle Properties Challenge questions"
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
                  ? `Stage 03 Complete! Score: ${summaryBanner.accuracy}% (${summaryBanner.correct}/${summaryBanner.total})`
                  : `Score: ${summaryBanner.accuracy}% (${summaryBanner.correct}/${summaryBanner.total}) — Keep Going!`}
              </span>
            </div>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            {summaryBanner.passed
              ? summaryBanner.unlockedNext
                ? 'Stage 04 (Altitudes & Medians Ridge) is now unlocked and playable on Math Mountain! Keep climbing toward Stage 12.'
                : 'Stage 03 mastery recorded cleanly. You can try higher Challenge difficulty tiers anytime or continue exploring Math Mountain.'
              : `No XP or coins were deducted. You need ${PASS_THRESHOLD_PERCENT}% (${Math.ceil(
                  (PASS_THRESHOLD_PERCENT / 100) * summaryBanner.total
                )}/${summaryBanner.total}) to complete Stage 03. Review any hints and retry anytime!`}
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

        {question.inputMode === 'side-lengths-build' && question.sideBuildConstraints ? (
          (() => {
            const c = question.sideBuildConstraints!;
            const evalRes = evaluateTriangleInequality(sideBuild.a, sideBuild.b, sideBuild.c);
            const unit = c.unitLabel ? ` ${c.unitLabel}` : '';
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-6">
                  <SvgTrianglePropertyDiagram
                    spec={{
                      kind: 'triangle-sides',
                      sideAB: sideBuild.a,
                      sideBC: sideBuild.c,
                      sideCA: sideBuild.b,
                      unitLabel: c.unitLabel,
                      labels: {
                        ab: `a = ${sideBuild.a}${unit}`,
                        ca: `b = ${sideBuild.b}${unit}`,
                        bc: `c = ${sideBuild.c}${unit}`,
                      },
                    }}
                  />
                </div>
                <div className="lg:col-span-6 space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Inequality Check
                    </span>
                    <span
                      className={`font-mono-tabular font-bold ${
                        evalRes.valid
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {evalRes.status.toUpperCase()}
                    </span>
                  </div>
                  {[
                    {
                      key: 'a' as const,
                      label: `Side a${c.fixedA !== undefined ? ' (Fixed)' : ''}`,
                      val: sideBuild.a,
                      locked: c.fixedA !== undefined,
                    },
                    {
                      key: 'b' as const,
                      label: `Side b${c.fixedB !== undefined ? ' (Fixed)' : ''}`,
                      val: sideBuild.b,
                      locked: c.fixedB !== undefined,
                    },
                    {
                      key: 'c' as const,
                      label: 'Side c',
                      val: sideBuild.c,
                      locked: false,
                    },
                  ].map((item) => (
                    <div key={item.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {item.label}:{' '}
                          <span className="font-mono-tabular text-[var(--accent-primary)]">
                            {item.val}
                            {unit}
                          </span>
                        </span>
                        {!item.locked ? (
                          <div className="flex gap-1">
                            <Button
                              variant="secondary"
                              size="sm"
                              aria-label={`Decrease ${item.label}`}
                              onClick={() =>
                                setSideBuild((prev) => ({
                                  ...prev,
                                  [item.key]: Math.max(c.minSide, prev[item.key] - c.step),
                                }))
                              }
                            >
                              -{c.step}
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              aria-label={`Increase ${item.label}`}
                              onClick={() =>
                                setSideBuild((prev) => ({
                                  ...prev,
                                  [item.key]: Math.min(c.maxSide, prev[item.key] + c.step),
                                }))
                              }
                            >
                              +{c.step}
                            </Button>
                          </div>
                        ) : null}
                      </div>
                      {!item.locked ? (
                        <input
                          type="range"
                          min={c.minSide}
                          max={c.maxSide}
                          step={c.step}
                          value={item.val}
                          aria-label={item.label}
                          onChange={(e) =>
                            setSideBuild((prev) => ({
                              ...prev,
                              [item.key]: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-[var(--accent-primary)] min-h-[36px]"
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()
        ) : (
          <div className="max-w-md">
            <SvgTrianglePropertyDiagram spec={question.diagram} />
          </div>
        )}

        {question.inputMode === 'multiple-choice' && question.choices ? (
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

        {question.inputMode === 'numeric' || question.inputMode === 'interval' ? (
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor={`prop-chal-input-${question.id}`}
              className="text-sm font-medium text-[var(--text-secondary)]"
            >
              {question.inputMode === 'interval'
                ? 'Strict Inequality Range (e.g. 3 < c < 13):'
                : `Your Answer${question.unitSuffix ? ` (${question.unitSuffix.trim()})` : ''}:`}
            </label>
            <input
              id={`prop-chal-input-${question.id}`}
              type="text"
              inputMode={question.inputMode === 'numeric' ? 'decimal' : 'text'}
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleCheckQuestion();
              }}
              placeholder={
                question.inputMode === 'interval' ? '3 < c < 13' : `e.g. ${question.correctValue}`
              }
              className="min-h-[44px] w-48 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-base text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>
        ) : null}

        {question.inputMode === 'multi-select-integers' && question.integerOptions ? (
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Integer choices">
            {question.integerOptions.map((num) => {
              const checked = selectedIntegers.includes(num);
              return (
                <button
                  key={num}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() =>
                    setSelectedIntegers((prev) =>
                      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
                    )
                  }
                  className={`min-h-[44px] min-w-[56px] rounded-xl border px-4 py-2 font-mono-tabular text-sm font-bold transition-colors cursor-pointer ${
                    checked
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={handleCheckQuestion}>
            <span>
              {question.inputMode === 'side-lengths-build' ? 'Check Construction' : 'Check Problem'}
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
                <span>{isSubmitting ? 'Evaluating...' : 'Submit Stage 3 Challenge'}</span>
              </Button>
            ) : (
              <span className="text-xs text-[var(--text-secondary)]">
                Check all {questions.length} problems before submitting the Stage 3 Challenge.
              </span>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
