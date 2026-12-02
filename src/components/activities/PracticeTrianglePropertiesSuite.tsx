import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, Layers, RotateCcw } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  evaluateTriangleInequality,
  validateTrianglePropertyAnswer,
  validateTrianglePropertyStepAnswer,
} from '../../algorithms/trianglePropertiesMath';
import {
  generateExteriorAngleDetectiveQuestions,
  generateGeometryPuzzleLabQuestions,
  generateIsoscelesMysteryQuestions,
  generateSideAngleDetectiveQuestions,
  generateTriangleAngleHunterQuestions,
  generateTriangleBuilderQuestions,
} from '../../algorithms/trianglePropertiesQuestionGenerator';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  ActivityType,
  DifficultyTier,
  GeometryConceptId,
  PracticeMiniGameId,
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

export interface PracticeTrianglePropertiesSuiteProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  activitySessions?: Record<string, ActivitySessionRecord>;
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
  onGoToChallenge: () => void;
}

type PropertiesMiniGameId = Extract<
  PracticeMiniGameId,
  | 'triangle-angle-hunter'
  | 'exterior-angle-detective'
  | 'isosceles-mystery'
  | 'triangle-builder'
  | 'side-angle-detective'
  | 'geometry-puzzle-lab'
>;

interface PropertiesMiniGameMeta {
  id: PropertiesMiniGameId;
  title: string;
  subtitle: string;
  activityType: ActivityType;
  rewardConceptId: string;
}

const PROPERTIES_MINI_GAMES: PropertiesMiniGameMeta[] = [
  {
    id: 'triangle-angle-hunter',
    title: 'A. Triangle Angle Hunter',
    subtitle: 'Find missing angles using 180° sum & algebraic expressions',
    activityType: 'geometry-problem',
    rewardConceptId: 'missing-angles',
  },
  {
    id: 'exterior-angle-detective',
    title: 'B. Exterior Angle Detective',
    subtitle: 'Apply remote interior sums & 180° linear pairs',
    activityType: 'geometry-problem',
    rewardConceptId: 'missing-angles',
  },
  {
    id: 'isosceles-mystery',
    title: 'C. Isosceles Mystery',
    subtitle: 'Solve base & vertex angles and converse equal-side puzzles',
    activityType: 'geometry-problem',
    rewardConceptId: 'triangle-properties',
  },
  {
    id: 'triangle-builder',
    title: 'D. Triangle Builder',
    subtitle: 'Test strict inequality, find side ranges & build valid triangles',
    activityType: 'geometric-construction',
    rewardConceptId: 'triangle-inequality',
  },
  {
    id: 'side-angle-detective',
    title: 'E. Side–Angle Detective',
    subtitle: 'Order opposite sides and angles including equal-value ties',
    activityType: 'geometry-problem',
    rewardConceptId: 'triangle-properties',
  },
  {
    id: 'geometry-puzzle-lab',
    title: 'F. Geometry Puzzle Lab',
    subtitle: 'Solve guided multi-step parallel, exterior & isosceles puzzles',
    activityType: 'geometry-problem',
    rewardConceptId: 'triangle-properties',
  },
];

interface PuzzleStepDraft {
  property: string;
  answer: string;
  verified: boolean;
  feedback?: { isCorrect: boolean; title: string; body: string };
}

type PuzzleProgressMap = Record<string, Record<string, PuzzleStepDraft>>;

function buildActivityId(gameId: PropertiesMiniGameId, difficulty: DifficultyTier): string {
  return `mm-03-practice-${gameId}-${difficulty}`;
}

function makePracticeEventId(profileId: string, activityId: string): string {
  return `evt-${profileId}-${activityId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function getQuestionsForPropertiesGame(
  gameId: PropertiesMiniGameId,
  difficulty: DifficultyTier
): TrianglePropertyQuestion[] {
  switch (gameId) {
    case 'triangle-angle-hunter':
      return generateTriangleAngleHunterQuestions(difficulty);
    case 'exterior-angle-detective':
      return generateExteriorAngleDetectiveQuestions(difficulty);
    case 'isosceles-mystery':
      return generateIsoscelesMysteryQuestions(difficulty);
    case 'triangle-builder':
      return generateTriangleBuilderQuestions(difficulty);
    case 'side-angle-detective':
      return generateSideAngleDetectiveQuestions(difficulty);
    case 'geometry-puzzle-lab':
      return generateGeometryPuzzleLabQuestions(difficulty);
  }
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
      // ignore malformed draft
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
  return { a: c?.fixedA ?? 4, b: c?.fixedB ?? 5, c: 9 };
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

export const PracticeTrianglePropertiesSuite: React.FC<
  PracticeTrianglePropertiesSuiteProps
> = ({
  profileId,
  worldId,
  levelId,
  activitySessions = {},
  ttsEnabled,
  ttsRate,
  reducedMotion = false,
  isFullAdventure = false,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onGoToChallenge,
}) => {
  const [selectedGameId, setSelectedGameId] =
    useState<PropertiesMiniGameId>('triangle-angle-hunter');
  const [difficulty, setDifficulty] = useState<DifficultyTier>('beginner');

  const activeMeta =
    PROPERTIES_MINI_GAMES.find((m) => m.id === selectedGameId) ?? PROPERTIES_MINI_GAMES[0];
  const activityId = buildActivityId(selectedGameId, difficulty);
  const existingSession = activitySessions[activityId];
  const questions = useMemo(
    () => getQuestionsForPropertiesGame(selectedGameId, difficulty),
    [selectedGameId, difficulty]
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
  const [puzzleProgress, setPuzzleProgress] = useState<PuzzleProgressMap>(
    ((existingSession?.customState?.puzzleProgress as PuzzleProgressMap) ?? {})
  );
  const [completionEventId, setCompletionEventId] = useState<string>(
    existingSession?.completionEventId ?? makePracticeEventId(profileId, activityId)
  );
  const [sessionStatus, setSessionStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [startedAt, setStartedAt] = useState<string>(
    existingSession?.startedAt ?? new Date().toISOString()
  );

  const [draftInput, setDraftInput] = useState<string>('');
  const [selectedIntegers, setSelectedIntegers] = useState<number[]>([]);
  const [sideBuild, setSideBuild] = useState<{ a: number; b: number; c: number }>({
    a: 4,
    b: 5,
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const saved = activitySessions[activityId];
    setStepIndex(saved?.currentStepIndex ?? 0);
    setSelectedAnswers(saved?.selectedAnswers ?? {});
    setResultsByStep(saved?.resultsByStep ?? {});
    setHintTiersUsed(saved?.hintTiersUsed ?? {});
    setAttemptsByStep(saved?.attemptsByStep ?? {});
    setPuzzleProgress((saved?.customState?.puzzleProgress as PuzzleProgressMap) ?? {});
    setCompletionEventId(saved?.completionEventId ?? makePracticeEventId(profileId, activityId));
    setSessionStatus(saved?.status ?? 'in_progress');
    setStartedAt(saved?.startedAt ?? new Date().toISOString());
    setPauseMessage(null);
    setShowWorkedSolution(false);
    setFeedback(null);
  }, [activityId, profileId]);

  const safeStep = questions.length > 0 ? Math.max(0, Math.min(questions.length - 1, stepIndex)) : 0;
  const activeQuestion = questions[safeStep];

  useEffect(() => {
    if (!activeQuestion) return;
    const savedVal = selectedAnswers[activeQuestion.id] ?? '';
    setDraftInput(savedVal);
    if (activeQuestion.inputMode === 'multi-select-integers') {
      setSelectedIntegers(parseSavedIntegers(savedVal));
    }
    if (activeQuestion.inputMode === 'side-lengths-build') {
      setSideBuild(getInitialSideBuild(activeQuestion, savedVal));
    }
    setShowWorkedSolution(false);
    if (resultsByStep[activeQuestion.id] === true) {
      setFeedback({
        isCorrect: true,
        title: 'Problem Solved!',
        body: activeQuestion.conceptExplanation,
        workedSolution: activeQuestion.workedSolution,
      });
    } else {
      setFeedback(null);
    }
  }, [activeQuestion?.id]);

  const persistSession = async (
    overrides?: Partial<
      Pick<
        ActivitySessionRecord,
        | 'currentStepIndex'
        | 'selectedAnswers'
        | 'resultsByStep'
        | 'hintTiersUsed'
        | 'attemptsByStep'
        | 'status'
      >
    > & { puzzleProgress?: PuzzleProgressMap }
  ) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'practice',
      miniGameId: selectedGameId,
      currentStepIndex: overrides?.currentStepIndex ?? safeStep,
      difficulty,
      questionIds: questions.map((q) => q.id),
      selectedAnswers: overrides?.selectedAnswers ?? selectedAnswers,
      resultsByStep: overrides?.resultsByStep ?? resultsByStep,
      hintTiersUsed: overrides?.hintTiersUsed ?? hintTiersUsed,
      attemptsByStep: overrides?.attemptsByStep ?? attemptsByStep,
      customState: {
        puzzleProgress: overrides?.puzzleProgress ?? puzzleProgress,
      },
      completionEventId,
      activityType: activeMeta.activityType,
      status: overrides?.status ?? sessionStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    };
    await onSaveSession(record);
  };

  const correctCount = questions.filter((q) => resultsByStep[q.id] === true).length;
  const allQuestionsDone = questions.length > 0 && correctCount === questions.length;

  const evaluateSubmission = async (submissionValue: string) => {
    if (!activeQuestion) return;
    const validation = validateTrianglePropertyAnswer(activeQuestion, submissionValue);
    if (!validation.validInput) {
      setFeedback({
        isCorrect: false,
        title: validation.feedbackTitle,
        body: validation.feedbackBody,
      });
      return;
    }

    const nextAnswers = { ...selectedAnswers, [activeQuestion.id]: submissionValue.trim() };
    const nextAttempts = {
      ...attemptsByStep,
      [activeQuestion.id]: (attemptsByStep[activeQuestion.id] ?? 0) + 1,
    };
    const nextResults = {
      ...resultsByStep,
      [activeQuestion.id]: resultsByStep[activeQuestion.id] === true || validation.isCorrect,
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
      activeQuestion.conceptId,
      worldId,
      levelId,
      difficulty,
      validation.isCorrect
    );

    await persistSession({
      selectedAnswers: nextAnswers,
      attemptsByStep: nextAttempts,
      resultsByStep: nextResults,
      status: sessionStatus === 'completed' ? 'completed' : 'in_progress',
    });
  };

  const handleCheckQuestion = async () => {
    if (!activeQuestion) return;
    let submission = draftInput;
    if (activeQuestion.inputMode === 'side-lengths-build') {
      submission = JSON.stringify(sideBuild);
    } else if (activeQuestion.inputMode === 'multi-select-integers') {
      submission = JSON.stringify([...selectedIntegers].sort((u, v) => u - v));
    } else if (activeQuestion.inputMode === 'multi-step') {
      const steps = activeQuestion.steps ?? [];
      const qProgress = puzzleProgress[activeQuestion.id] ?? {};
      const allStepsOk = steps.length > 0 && steps.every((s) => qProgress[s.id]?.verified === true);
      if (!allStepsOk) {
        setFeedback({
          isCorrect: false,
          title: 'Verify Every Puzzle Step First',
          body: 'Verify each reasoning step above (both property and value) before completing this puzzle.',
        });
        return;
      }
      submission = JSON.stringify({ allStepsCorrect: true });
    }
    await evaluateSubmission(submission);
  };

  const handleUpdatePuzzleStep = (
    questionId: string,
    stepId: string,
    patch: Partial<PuzzleStepDraft>
  ) => {
    setPuzzleProgress((prev) => {
      const qMap = prev[questionId] ?? {};
      const current: PuzzleStepDraft = qMap[stepId] ?? {
        property: '',
        answer: '',
        verified: false,
      };
      return {
        ...prev,
        [questionId]: {
          ...qMap,
          [stepId]: { ...current, ...patch },
        },
      };
    });
  };

  const handleCheckPuzzleStep = async (
    question: TrianglePropertyQuestion,
    stepIndexInPuzzle: number
  ) => {
    const steps = question.steps ?? [];
    const step = steps[stepIndexInPuzzle];
    if (!step) return;
    const draft = puzzleProgress[question.id]?.[step.id] ?? {
      property: '',
      answer: '',
      verified: false,
    };
    const res = validateTrianglePropertyStepAnswer(step, draft.property, draft.answer);

    const updatedStep: PuzzleStepDraft = {
      ...draft,
      verified: res.isCorrect,
      feedback: {
        isCorrect: res.isCorrect,
        title: res.feedbackTitle,
        body: res.feedbackBody,
      },
    };
    const nextProgress: PuzzleProgressMap = {
      ...puzzleProgress,
      [question.id]: {
        ...(puzzleProgress[question.id] ?? {}),
        [step.id]: updatedStep,
      },
    };
    setPuzzleProgress(nextProgress);

    const allStepsVerified = steps.every((s) =>
      s.id === step.id ? res.isCorrect : nextProgress[question.id]?.[s.id]?.verified === true
    );

    if (allStepsVerified) {
      const payload = JSON.stringify({ allStepsCorrect: true });
      const nextAnswers = { ...selectedAnswers, [question.id]: payload };
      const nextAttempts = {
        ...attemptsByStep,
        [question.id]: (attemptsByStep[question.id] ?? 0) + 1,
      };
      const nextResults = { ...resultsByStep, [question.id]: true };
      setSelectedAnswers(nextAnswers);
      setAttemptsByStep(nextAttempts);
      setResultsByStep(nextResults);
      setFeedback({
        isCorrect: true,
        title: 'Multi-Step Puzzle Solved!',
        body: question.conceptExplanation,
        workedSolution: question.workedSolution,
      });
      await onRecordConceptAttempt(question.conceptId, worldId, levelId, difficulty, true);
      await persistSession({
        selectedAnswers: nextAnswers,
        attemptsByStep: nextAttempts,
        resultsByStep: nextResults,
        puzzleProgress: nextProgress,
      });
    } else {
      await persistSession({ puzzleProgress: nextProgress });
    }
  };

  const handleRevealHint = async () => {
    if (!activeQuestion) return;
    const nextTier = Math.min(3, (hintTiersUsed[activeQuestion.id] ?? 0) + 1);
    const nextHints = { ...hintTiersUsed, [activeQuestion.id]: nextTier };
    setHintTiersUsed(nextHints);
    await persistSession({ hintTiersUsed: nextHints });
  };

  const handlePauseAndSave = async () => {
    const nextStatus = sessionStatus === 'completed' ? 'completed' : 'paused';
    setSessionStatus(nextStatus);
    let updatedAnswers = selectedAnswers;
    if (activeQuestion?.inputMode === 'side-lengths-build') {
      updatedAnswers = { ...selectedAnswers, [activeQuestion.id]: JSON.stringify(sideBuild) };
      setSelectedAnswers(updatedAnswers);
    } else if (activeQuestion?.inputMode === 'multi-select-integers') {
      updatedAnswers = {
        ...selectedAnswers,
        [activeQuestion.id]: JSON.stringify([...selectedIntegers].sort((u, v) => u - v)),
      };
      setSelectedAnswers(updatedAnswers);
    }
    await persistSession({ status: nextStatus, selectedAnswers: updatedAnswers });
    setPauseMessage(`Saved ${activeMeta.title} (${difficulty}) progress locally.`);
  };

  const handleFinishMiniGame = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const totalAttempts = Object.values(attemptsByStep).reduce((acc, v) => acc + v, 0);
      const wrongCount = Math.max(0, totalAttempts - correctCount);
      const diffNum = difficulty === 'beginner' ? 1 : difficulty === 'intermediate' ? 2 : 3;

      await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: activeMeta.rewardConceptId,
        activityType: activeMeta.activityType,
        difficulty: diffNum,
        correctAnswers: correctCount,
        incorrectAnswers: wrongCount,
        attempts: Math.max(1, totalAttempts),
        status: 'completed',
        completedAt: new Date().toISOString(),
      });

      setSessionStatus('completed');
      await persistSession({ status: 'completed' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetGame = async () => {
    const freshEvent = makePracticeEventId(profileId, activityId);
    setStepIndex(0);
    setSelectedAnswers({});
    setResultsByStep({});
    setHintTiersUsed({});
    setAttemptsByStep({});
    setPuzzleProgress({});
    setCompletionEventId(freshEvent);
    setSessionStatus('in_progress');
    setFeedback(null);
    setDraftInput('');
    setSelectedIntegers([]);
    await onSaveSession({
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'practice',
      miniGameId: selectedGameId,
      currentStepIndex: 0,
      difficulty,
      questionIds: questions.map((q) => q.id),
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      customState: { puzzleProgress: {} },
      completionEventId: freshEvent,
      activityType: activeMeta.activityType,
      status: 'in_progress',
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[var(--text-primary)]">
            <Gamepad2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-base font-bold">
              {isFullAdventure ? 'Triangle Properties Practice (6 Mini-Games)' : activeMeta.title}
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onGoToChallenge}>
            <span>Ready for Stage 3 Challenge</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <ExpandableSection
          title={`Switch Mini-Game (${PROPERTIES_MINI_GAMES.length} available)`}
          summary={`Current: ${activeMeta.title}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {PROPERTIES_MINI_GAMES.map((game) => {
              const isSelected = game.id === selectedGameId;
              const tierSession = activitySessions[buildActivityId(game.id, difficulty)];
              const isDoneForTier = tierSession?.status === 'completed';
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setSelectedGameId(game.id)}
                  className={`min-h-[64px] rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">{game.title}</span>
                    {isDoneForTier ? (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{game.subtitle}</p>
                </button>
              );
            })}
          </div>
        </ExpandableSection>
      </Card>

      <DifficultySelectorBar
        difficulty={difficulty}
        onChangeDifficulty={setDifficulty}
        stepLabel={`Problem ${safeStep + 1} of ${questions.length}`}
        onPauseAndSave={handlePauseAndSave}
        pauseStatusMessage={pauseMessage}
      />

      {activeQuestion ? (
        <Card padding="lg" className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                {activeMeta.title} · {difficulty}
              </p>
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                {activeQuestion.prompt}
              </h3>
            </div>
            <ReadAloudButton
              text={activeQuestion.prompt}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Problem"
            />
          </div>

          <ProgressBar
            label="Round Progress"
            value={correctCount}
            max={questions.length}
            valueLabel={`${correctCount} / ${questions.length} solved`}
          />

          {/* Interactive Side-Length Builder OR Question Diagram */}
          {activeQuestion.inputMode === 'side-lengths-build' && activeQuestion.sideBuildConstraints ? (
            (() => {
              const c = activeQuestion.sideBuildConstraints!;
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
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                        Live Inequality Check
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
              <SvgTrianglePropertyDiagram spec={activeQuestion.diagram} />
            </div>
          )}

          {/* Input Controls by inputMode */}
          {activeQuestion.inputMode === 'multiple-choice' && activeQuestion.choices ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              role="radiogroup"
              aria-label={activeQuestion.prompt}
            >
              {activeQuestion.choices.map((choice) => {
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

          {activeQuestion.inputMode === 'numeric' || activeQuestion.inputMode === 'interval' ? (
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor={`prop-practice-input-${activeQuestion.id}`}
                className="text-sm font-medium text-[var(--text-secondary)]"
              >
                {activeQuestion.inputMode === 'interval'
                  ? 'Strict Inequality Range (e.g. 3 < c < 11):'
                  : `Your Answer${
                      activeQuestion.unitSuffix ? ` (${activeQuestion.unitSuffix.trim()})` : ''
                    }:`}
              </label>
              <input
                id={`prop-practice-input-${activeQuestion.id}`}
                type="text"
                inputMode={activeQuestion.inputMode === 'numeric' ? 'decimal' : 'text'}
                value={draftInput}
                onChange={(e) => setDraftInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleCheckQuestion();
                }}
                placeholder={
                  activeQuestion.inputMode === 'interval'
                    ? '3 < c < 11'
                    : `e.g. ${activeQuestion.correctValue}`
                }
                className="min-h-[44px] w-48 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-base text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              />
            </div>
          ) : null}

          {activeQuestion.inputMode === 'multi-select-integers' && activeQuestion.integerOptions ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Select All Valid Integer Side Lengths
              </p>
              <div
                className="flex flex-wrap gap-2.5"
                role="group"
                aria-label="Valid integer side length options"
              >
                {activeQuestion.integerOptions.map((num) => {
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
            </div>
          ) : null}

          {/* Guided Multi-Step Player for Geometry Puzzle Lab */}
          {activeQuestion.inputMode === 'multi-step' && activeQuestion.steps ? (
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Guided Multi-Step Reasoning</span>
              </div>

              {activeQuestion.steps.map((step, sIdx) => {
                const draft = puzzleProgress[activeQuestion.id]?.[step.id] ?? {
                  property: '',
                  answer: '',
                  verified: false,
                };
                const prevDone =
                  sIdx === 0 ||
                  puzzleProgress[activeQuestion.id]?.[activeQuestion.steps![sIdx - 1].id]?.verified ===
                    true;
                return (
                  <div
                    key={step.id}
                    className={`rounded-xl border p-4 space-y-3 ${
                      draft.verified
                        ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[var(--text-primary)]">{step.prompt}</p>
                      {draft.verified ? (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>

                    {!prevDone ? (
                      <p className="text-xs text-[var(--text-secondary)]">
                        Verify Step {sIdx} above to unlock this step.
                      </p>
                    ) : (
                      <>
                        <div
                          className="grid grid-cols-1 gap-2"
                          role="radiogroup"
                          aria-label={step.prompt}
                        >
                          {step.propertyChoices.map((pc) => {
                            const sel = draft.property === pc.value;
                            return (
                              <button
                                key={pc.value}
                                type="button"
                                role="radio"
                                aria-checked={sel}
                                onClick={() =>
                                  handleUpdatePuzzleStep(activeQuestion.id, step.id, {
                                    property: pc.value,
                                  })
                                }
                                className={`min-h-[40px] rounded-lg border px-3 py-2 text-left text-xs font-medium cursor-pointer ${
                                  sel
                                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                                }`}
                              >
                                {pc.label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="space-y-2 pt-1">
                          <p className="text-xs font-semibold text-[var(--text-primary)]">
                            {step.answerPrompt}
                          </p>
                          {step.inputMode === 'multiple-choice' && step.choices ? (
                            <div className="flex flex-wrap gap-2">
                              {step.choices.map((sc) => {
                                const sel = draft.answer === sc.value;
                                return (
                                  <button
                                    key={sc.value}
                                    type="button"
                                    onClick={() =>
                                      handleUpdatePuzzleStep(activeQuestion.id, step.id, {
                                        answer: sc.value,
                                      })
                                    }
                                    className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                                      sel
                                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                                    }`}
                                  >
                                    {sc.label}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <input
                              type="text"
                              inputMode={step.inputMode === 'numeric' ? 'decimal' : 'text'}
                              value={draft.answer}
                              aria-label={step.answerPrompt}
                              placeholder={step.inputMode === 'interval' ? '4 < c < 14' : 'Value'}
                              onChange={(e) =>
                                handleUpdatePuzzleStep(activeQuestion.id, step.id, {
                                  answer: e.target.value,
                                })
                              }
                              className="min-h-[40px] w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono-tabular text-sm text-[var(--text-primary)]"
                            />
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleCheckPuzzleStep(activeQuestion, sIdx)}
                          >
                            Verify Step {sIdx + 1}
                          </Button>
                          {draft.feedback ? (
                            <span
                              className={`text-xs font-medium ${
                                draft.feedback.isCorrect
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {draft.feedback.title}: {draft.feedback.body}
                            </span>
                          ) : null}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            {activeQuestion.inputMode !== 'multi-step' ? (
              <Button variant="primary" onClick={handleCheckQuestion}>
                <span>
                  {activeQuestion.inputMode === 'side-lengths-build'
                    ? 'Check Triangle Build'
                    : 'Check Answer'}
                </span>
              </Button>
            ) : null}
            {sessionStatus === 'completed' ? (
              <Button variant="ghost" size="sm" onClick={handleResetGame}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Replay Tier</span>
              </Button>
            ) : null}
          </div>

          <HintFeedbackPanel
            hints={activeQuestion.hints}
            hintsRevealed={hintTiersUsed[activeQuestion.id] ?? 0}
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
              ) : allQuestionsDone && sessionStatus !== 'completed' ? (
                <Button variant="primary" disabled={isSubmitting} onClick={handleFinishMiniGame}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? 'Saving...'
                      : `Complete ${activeMeta.title} & Claim Rewards`}
                  </span>
                </Button>
              ) : sessionStatus === 'completed' ? (
                <Button variant="primary" onClick={onGoToChallenge}>
                  <span>Proceed to Stage 3 Challenge</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : (
                <span className="text-xs text-[var(--text-secondary)]">
                  Solve all {questions.length} items to claim {activeMeta.title} rewards.
                </span>
              )}
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
};
