import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { validateSpecialLineQuestionAnswer } from '../../algorithms/specialLinesMath';
import {
  generateStage4ChallengeQuestions,
  generateStage5ChallengeQuestions,
} from '../../algorithms/specialLinesQuestionGenerator';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  ConstructionSegment,
  DifficultyTier,
  GeometryConceptId,
  Point2D,
  SpecialLineKind,
  SpecialLineQuestion,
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
import { SpecialLinesConstructionWorkspace } from './SpecialLinesConstructionWorkspace';
import { SvgSpecialLinesDiagram } from './SvgSpecialLinesDiagram';

export interface SpecialLinesChallengeRunnerProps {
  profileId: string;
  worldId: WorldId;
  levelId: 'mm-04-altitudes-medians' | 'mm-05-bisectors';
  isLevelAlreadyCompleted: boolean;
  existingSession?: ActivitySessionRecord;
  ttsEnabled: boolean;
  ttsRate: number;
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
  reducedMotion?: boolean;
  isFullAdventure?: boolean;
}

const PASS_THRESHOLD_PERCENT = 70;

interface ConstructionDraftState {
  vertices: TriangleVertices;
  segments: ConstructionSegment[];
  draftSegment: { p1: Point2D; p2: Point2D; tool: SpecialLineKind };
}

type ConstructionDraftMap = Record<string, ConstructionDraftState>;

function getChallengeActivityId(levelId: 'mm-04-altitudes-medians' | 'mm-05-bisectors'): string {
  return levelId === 'mm-04-altitudes-medians' ? 'mm-04-challenge' : 'mm-05-challenge';
}

function makeChallengeEventId(profileId: string, activityId: string): string {
  return `evt-${profileId}-${activityId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function createDefaultConstructionDraft(question: SpecialLineQuestion): ConstructionDraftState {
  const task = question.constructionTask;
  return {
    vertices: task?.initialVertices ?? question.diagram.vertices,
    segments: [],
    draftSegment: {
      p1: { x: 110, y: 95 },
      p2: { x: 240, y: 175 },
      tool: task?.allowedTools[0] ?? 'altitude',
    },
  };
}

function parseSavedMultiChoice(raw?: string): string[] {
  if (!raw) return [];
  try {
    const arr = raw.startsWith('[') ? (JSON.parse(raw) as string[]) : raw.split(/[,|]/);
    return arr.map((s) => String(s).trim()).filter(Boolean);
  } catch {
    return [];
  }
}

export const SpecialLinesChallengeRunner: React.FC<SpecialLinesChallengeRunnerProps> = ({
  profileId,
  worldId,
  levelId,
  isLevelAlreadyCompleted,
  existingSession,
  ttsEnabled,
  ttsRate,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onReturnToWorldMap,
  reducedMotion = false,
  isFullAdventure = false,
}) => {
  const activityId = getChallengeActivityId(levelId);
  const stageNum = levelId === 'mm-04-altitudes-medians' ? 4 : 5;
  const nextUnlockId =
    levelId === 'mm-04-altitudes-medians' ? 'mm-05-bisectors' : 'mm-06-triangle-centers';

  const [difficulty, setDifficulty] = useState<DifficultyTier>(
    existingSession?.difficulty ?? 'intermediate'
  );
  const questions = useMemo(
    () =>
      levelId === 'mm-04-altitudes-medians'
        ? generateStage4ChallengeQuestions(difficulty)
        : generateStage5ChallengeQuestions(difficulty),
    [levelId, difficulty]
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
  const [constructionDrafts, setConstructionDrafts] = useState<ConstructionDraftMap>(
    (existingSession?.customState?.constructionDrafts as ConstructionDraftMap) ?? {}
  );
  const [completionEventId, setCompletionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeChallengeEventId(profileId, activityId)
  );
  const [sessionStatus, setSessionStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [startedAt, setStartedAt] = useState<string>(
    existingSession?.startedAt ?? new Date().toISOString()
  );

  const [draftInput, setDraftInput] = useState<string>('');
  const [selectedMulti, setSelectedMulti] = useState<string[]>([]);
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

  useEffect(() => {
    setDifficulty(existingSession?.difficulty ?? 'intermediate');
    setStepIndex(existingSession?.currentStepIndex ?? 0);
    setSelectedAnswers(existingSession?.selectedAnswers ?? {});
    setResultsByStep(existingSession?.resultsByStep ?? {});
    setHintTiersUsed(existingSession?.hintTiersUsed ?? {});
    setAttemptsByStep(existingSession?.attemptsByStep ?? {});
    setConstructionDrafts(
      (existingSession?.customState?.constructionDrafts as ConstructionDraftMap) ?? {}
    );
    setCompletionEventId(
      existingSession?.completionEventId ?? makeChallengeEventId(profileId, activityId)
    );
    setSessionStatus(existingSession?.status ?? 'in_progress');
    setStartedAt(existingSession?.startedAt ?? new Date().toISOString());
    setSummaryBanner(null);
    setPauseMessage(null);
  }, [levelId, profileId]);

  const safeStep = Math.max(0, Math.min(questions.length - 1, stepIndex));
  const question = questions[safeStep];

  useEffect(() => {
    if (!question) return;
    const savedVal = selectedAnswers[question.id] ?? '';
    setDraftInput(savedVal);
    if (question.inputMode === 'multi-select-classifications') {
      setSelectedMulti(parseSavedMultiChoice(savedVal));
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
  }, [question?.id]);

  const activeConstruction: ConstructionDraftState | null = question
    ? constructionDrafts[question.id] ?? createDefaultConstructionDraft(question)
    : null;

  const updateActiveConstruction = (patch: Partial<ConstructionDraftState>) => {
    if (!question || !activeConstruction) return;
    setConstructionDrafts((prev) => ({
      ...prev,
      [question.id]: {
        ...activeConstruction,
        ...patch,
      },
    }));
  };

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
    > & {
      nextQuestions?: SpecialLineQuestion[];
      constructionDrafts?: ConstructionDraftMap;
    }
  ) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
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
      customState: {
        constructionDrafts: overrides?.constructionDrafts ?? constructionDrafts,
      },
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
    const nextQs =
      levelId === 'mm-04-altitudes-medians'
        ? generateStage4ChallengeQuestions(nextDiff)
        : generateStage5ChallengeQuestions(nextDiff);
    const freshId =
      sessionStatus === 'completed'
        ? completionEventId
        : makeChallengeEventId(profileId, activityId);

    setDifficulty(nextDiff);
    setStepIndex(0);
    setSelectedAnswers({});
    setResultsByStep({});
    setHintTiersUsed({});
    setAttemptsByStep({});
    setConstructionDrafts({});
    setCompletionEventId(freshId);
    setSummaryBanner(null);
    setFeedback(null);
    setDraftInput('');
    setSelectedMulti([]);
    setPauseMessage(`Switched Stage ${stageNum} Challenge to ${nextDiff} difficulty.`);

    await persistSession({
      difficulty: nextDiff,
      nextQuestions: nextQs,
      currentStepIndex: 0,
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      constructionDrafts: {},
      completionEventId: freshId,
      status: sessionStatus === 'completed' ? 'completed' : 'in_progress',
    });
  };

  const answeredCount = questions.filter((q) => resultsByStep[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => resultsByStep[q.id] === true).length;
  const allAnswered = answeredCount === questions.length;

  const handleCheckQuestion = async () => {
    if (!question) return;
    let submission = draftInput;

    if (question.inputMode === 'multi-select-classifications') {
      submission = JSON.stringify(selectedMulti);
    } else if (
      question.inputMode === 'special-line-construct' &&
      question.constructionTask &&
      activeConstruction
    ) {
      const segs: ConstructionSegment[] =
        question.constructionTask.mode === 'single'
          ? activeConstruction.segments.length > 0
            ? activeConstruction.segments
            : [
                {
                  id: 'draft-single',
                  p1: activeConstruction.draftSegment.p1,
                  p2: activeConstruction.draftSegment.p2,
                  tool: activeConstruction.draftSegment.tool,
                },
              ]
          : activeConstruction.segments;
      submission = JSON.stringify({
        vertices: activeConstruction.vertices,
        segments: segs,
      });
    }

    const validation = validateSpecialLineQuestionAnswer(question, submission);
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
          activityId,
          conceptId: levelId === 'mm-04-altitudes-medians' ? 'medians' : 'special-lines-comparison',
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
      const nextEventId = passed ? completionEventId : makeChallengeEventId(profileId, activityId);
      setSessionStatus(nextStatus);
      if (!passed) setCompletionEventId(nextEventId);

      await persistSession({ status: nextStatus, completionEventId: nextEventId });
      setSummaryBanner({
        passed,
        accuracy,
        correct: correctCount,
        total: questions.length,
        unlockedNext: outcome.unlockedNextLevelIds.includes(nextUnlockId),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryChallenge = async () => {
    const freshId = makeChallengeEventId(profileId, activityId);
    setStepIndex(0);
    setSelectedAnswers({});
    setResultsByStep({});
    setHintTiersUsed({});
    setAttemptsByStep({});
    setConstructionDrafts({});
    setCompletionEventId(freshId);
    setSessionStatus('in_progress');
    setSummaryBanner(null);
    setFeedback(null);
    setDraftInput('');
    setSelectedMulti([]);
    await persistSession({
      currentStepIndex: 0,
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      constructionDrafts: {},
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
              Stage {stageNum} Challenge ({answeredCount}/{questions.length} Checked · {correctCount}{' '}
              Correct · Pass at {PASS_THRESHOLD_PERCENT}%)
            </span>
          </div>
          {isLevelAlreadyCompleted ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Stage {String(stageNum).padStart(2, '0')} Completed</span>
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
            className="grid grid-cols-3 sm:grid-cols-7 gap-1.5"
            role="navigation"
            aria-label={`Stage ${stageNum} Challenge questions`}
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
                  ? `Stage ${String(stageNum).padStart(2, '0')} Complete! Score: ${summaryBanner.accuracy}% (${summaryBanner.correct}/${summaryBanner.total})`
                  : `Score: ${summaryBanner.accuracy}% (${summaryBanner.correct}/${summaryBanner.total}) — Keep Going!`}
              </span>
            </div>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            {summaryBanner.passed
              ? summaryBanner.unlockedNext
                ? levelId === 'mm-04-altitudes-medians'
                  ? 'Stage 05 (Angle & Perpendicular Bisectors) is now unlocked and playable on Math Mountain!'
                  : 'Stage 06 (Four Triangle Centers) is now unlocked and playable on Math Mountain!'
                : `Stage ${String(stageNum).padStart(2, '0')} mastery recorded cleanly. You can try higher Challenge tiers anytime or explore Math Mountain.`
              : `No XP or coins were deducted. You need ${PASS_THRESHOLD_PERCENT}% (${Math.ceil(
                  (PASS_THRESHOLD_PERCENT / 100) * summaryBanner.total
                )}/${summaryBanner.total}) to complete Stage ${String(stageNum).padStart(
                  2,
                  '0'
                )}. Review hints and retry anytime!`}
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
              Stage {stageNum} Challenge · {question.difficulty}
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

        {question.inputMode === 'special-line-construct' &&
        question.constructionTask &&
        activeConstruction ? (
          <SpecialLinesConstructionWorkspace
            task={question.constructionTask}
            vertices={activeConstruction.vertices}
            segments={activeConstruction.segments}
            draftSegment={activeConstruction.draftSegment}
            onChangeSegments={(nextSegs) => updateActiveConstruction({ segments: nextSegs })}
            onChangeDraft={(nextDraft) => updateActiveConstruction({ draftSegment: nextDraft })}
          />
        ) : (
          <div className="max-w-lg">
            <SvgSpecialLinesDiagram spec={question.diagram} />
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

        {question.inputMode === 'multi-select-classifications' && question.choices ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Select All Applicable Classifications
            </p>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              role="group"
              aria-label="Select all valid classifications"
            >
              {question.choices.map((choice) => {
                const checked = selectedMulti.includes(choice.value);
                return (
                  <button
                    key={choice.value}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => {
                      if (choice.value === 'none') {
                        setSelectedMulti(checked ? [] : ['none']);
                      } else {
                        setSelectedMulti((prev) => {
                          const cleaned = prev.filter((v) => v !== 'none');
                          return cleaned.includes(choice.value)
                            ? cleaned.filter((v) => v !== choice.value)
                            : [...cleaned, choice.value];
                        });
                      }
                    }}
                    className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                      checked
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {question.inputMode === 'numeric' ? (
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor={`sl-chal-input-${question.id}`}
              className="text-sm font-medium text-[var(--text-secondary)]"
            >
              Your Answer{question.unitSuffix ? ` (${question.unitSuffix.trim()})` : ''}:
            </label>
            <input
              id={`sl-chal-input-${question.id}`}
              type="text"
              inputMode="decimal"
              value={draftInput}
              onChange={(e) => setDraftInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleCheckQuestion();
              }}
              placeholder="Enter number"
              className="min-h-[44px] w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-base text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={handleCheckQuestion}>
            <span>
              {question.inputMode === 'special-line-construct'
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
                <span>
                  {isSubmitting ? 'Evaluating...' : `Submit Stage ${stageNum} Challenge`}
                </span>
              </Button>
            ) : (
              <span className="text-xs text-[var(--text-secondary)]">
                Check all {questions.length} problems before submitting the Stage {stageNum}{' '}
                Challenge.
              </span>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
