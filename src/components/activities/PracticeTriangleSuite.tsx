import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, GripVertical, RotateCcw } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { validateTriangleQuestionAnswer } from '../../algorithms/triangleMath';
import {
  generateDoubleClassificationQuestions,
  generateShapeShifterQuestions,
  generateTriangleDetectiveQuestions,
  generateTriangleSorterQuestions,
} from '../../algorithms/triangleQuestionGenerator';
import { EXPLORE_DEFAULT_TRIANGLE } from '../../constants/triangleClassificationContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  ActivityType,
  DifficultyTier,
  GeometryConceptId,
  PracticeMiniGameId,
  TriangleQuestion,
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

export interface PracticeTriangleSuiteProps {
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

type TriangleMiniGameId = Extract<
  PracticeMiniGameId,
  'triangle-sorter' | 'shape-shifter' | 'double-classification' | 'triangle-detective'
>;

interface TriangleMiniGameMeta {
  id: TriangleMiniGameId;
  title: string;
  subtitle: string;
  activityType: ActivityType;
  rewardConceptId: string;
}

const TRIANGLE_MINI_GAMES: TriangleMiniGameMeta[] = [
  {
    id: 'triangle-sorter',
    title: 'A. Triangle Sorter',
    subtitle: 'Sort triangles by sides, angles, or both across orientations',
    activityType: 'geometry-problem',
    rewardConceptId: 'triangle-classification',
  },
  {
    id: 'shape-shifter',
    title: 'B. Shape Shifter',
    subtitle: 'Construct equilateral, isosceles, scalene, right & obtuse triangles',
    activityType: 'geometric-construction',
    rewardConceptId: 'triangle-constructions',
  },
  {
    id: 'double-classification',
    title: 'C. Double Classification',
    subtitle: 'Combine side & angle types and spot impossible triangles',
    activityType: 'geometry-problem',
    rewardConceptId: 'triangle-classification',
  },
  {
    id: 'triangle-detective',
    title: 'D. Triangle Detective',
    subtitle: 'Deduce classification from partial clues or spot missing evidence',
    activityType: 'geometry-problem',
    rewardConceptId: 'triangle-classification',
  },
];

function buildActivityId(gameId: TriangleMiniGameId, difficulty: DifficultyTier): string {
  return `mm-02-practice-${gameId}-${difficulty}`;
}

function makePracticeEventId(profileId: string, activityId: string): string {
  return `evt-${profileId}-${activityId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function getQuestionsForTriangleGame(
  gameId: TriangleMiniGameId,
  difficulty: DifficultyTier
): TriangleQuestion[] {
  switch (gameId) {
    case 'triangle-sorter':
      return generateTriangleSorterQuestions(difficulty);
    case 'shape-shifter':
      return generateShapeShifterQuestions(difficulty);
    case 'double-classification':
      return generateDoubleClassificationQuestions(difficulty);
    case 'triangle-detective':
      return generateTriangleDetectiveQuestions(difficulty);
  }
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

export const PracticeTriangleSuite: React.FC<PracticeTriangleSuiteProps> = ({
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
  const [selectedGameId, setSelectedGameId] = useState<TriangleMiniGameId>('triangle-sorter');
  const [difficulty, setDifficulty] = useState<DifficultyTier>('beginner');

  const activeMeta =
    TRIANGLE_MINI_GAMES.find((m) => m.id === selectedGameId) ?? TRIANGLE_MINI_GAMES[0];
  const activityId = buildActivityId(selectedGameId, difficulty);
  const existingSession = activitySessions[activityId];
  const questions = useMemo(
    () => getQuestionsForTriangleGame(selectedGameId, difficulty),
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
  const [constructedVertices, setConstructedVertices] = useState<TriangleVertices>(
    EXPLORE_DEFAULT_TRIANGLE
  );
  const [dragOverBin, setDragOverBin] = useState<string | null>(null);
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
    if (activeQuestion.inputMode === 'triangle-construct') {
      setConstructedVertices(
        parseSavedVertices(savedVal, activeQuestion.vertices ?? EXPLORE_DEFAULT_TRIANGLE)
      );
    }
    setShowWorkedSolution(false);
    if (resultsByStep[activeQuestion.id] === true) {
      setFeedback({
        isCorrect: true,
        title: 'Challenge Solved!',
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
    >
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
    const validation = validateTriangleQuestionAnswer(activeQuestion, submissionValue);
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
    const submission =
      activeQuestion.inputMode === 'triangle-construct'
        ? JSON.stringify(constructedVertices)
        : draftInput;
    await evaluateSubmission(submission);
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
    const updatedAnswers =
      activeQuestion?.inputMode === 'triangle-construct'
        ? { ...selectedAnswers, [activeQuestion.id]: JSON.stringify(constructedVertices) }
        : selectedAnswers;
    if (activeQuestion?.inputMode === 'triangle-construct') {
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
    setCompletionEventId(freshEvent);
    setSessionStatus('in_progress');
    setFeedback(null);
    setDraftInput('');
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
              {isFullAdventure ? 'Triangle Practice Mini-Games (4 Modes)' : activeMeta.title}
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onGoToChallenge}>
            <span>Ready for Stage Challenge</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <ExpandableSection
          title={`Switch Mini-Game (${TRIANGLE_MINI_GAMES.length} available)`}
          summary={`Current: ${activeMeta.title}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TRIANGLE_MINI_GAMES.map((game) => {
              const isSelected = game.id === selectedGameId;
              const tierSession = activitySessions[buildActivityId(game.id, difficulty)];
              const isDoneForTier = tierSession?.status === 'completed';
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setSelectedGameId(game.id)}
                  className={`min-h-[60px] rounded-xl border p-3 text-left transition-colors cursor-pointer ${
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
              text={`${activeQuestion.prompt}${
                activeQuestion.evidenceNotes ? `. ${activeQuestion.evidenceNotes.join('. ')}` : ''
              }`}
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

          {/* Evidence Notes Panel for Triangle Detective */}
          {activeQuestion.evidenceNotes && activeQuestion.evidenceNotes.length > 0 ? (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Evidence Dossier
              </p>
              <ul className="space-y-1 text-sm text-[var(--text-primary)] list-disc pl-5">
                {activeQuestion.evidenceNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Interactive Shape Shifter OR Triangle Sorter / Diagram */}
          {activeQuestion.inputMode === 'triangle-construct' && activeQuestion.constructionTarget ? (
            <div className="space-y-3">
              <TriangleConstructionWorkbench
                vertices={constructedVertices}
                initialVertices={activeQuestion.vertices ?? EXPLORE_DEFAULT_TRIANGLE}
                targetMission={activeQuestion.constructionTarget}
                onChangeVertices={setConstructedVertices}
              />
              <p className="text-xs text-[var(--text-secondary)]">
                Adjust vertices by dragging, arrow keys, or sliders, then click{' '}
                <strong>Check Construction</strong> below to validate.
              </p>
            </div>
          ) : activeQuestion.inputMode === 'sorter-bins' && activeQuestion.vertices && activeQuestion.choices ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', activeQuestion.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                className="lg:col-span-6 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[var(--text-muted)] px-1">
                  <span className="inline-flex items-center gap-1">
                    <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Drag card into a sorting bin OR click a bin</span>
                  </span>
                </div>
                <SvgTriangleDiagram
                  vertices={activeQuestion.vertices}
                  options={activeQuestion.diagramOptions}
                />
              </div>

              <div className="lg:col-span-6 space-y-2.5" role="radiogroup" aria-label={activeQuestion.prompt}>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Sorting Bins ({activeQuestion.sorterAxis === 'both' ? 'Sides & Angles' : activeQuestion.sorterAxis})
                </p>
                {activeQuestion.choices.map((choice) => {
                  const selected = draftInput === choice.value;
                  const isDragTarget = dragOverBin === choice.value;
                  return (
                    <button
                      key={choice.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setDraftInput(choice.value)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverBin(choice.value);
                      }}
                      onDragLeave={() => setDragOverBin(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverBin(null);
                        setDraftInput(choice.value);
                        void evaluateSubmission(choice.value);
                      }}
                      className={`w-full min-h-[48px] rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors cursor-pointer ${
                        isDragTarget
                          ? 'border-[var(--accent-primary)] border-dashed bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : selected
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
          ) : (
            <div className="space-y-4">
              {activeQuestion.vertices ? (
                <div className="max-w-md">
                  <SvgTriangleDiagram
                    vertices={activeQuestion.vertices}
                    options={activeQuestion.diagramOptions}
                  />
                </div>
              ) : null}

              {activeQuestion.choices ? (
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
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={handleCheckQuestion}>
              <span>
                {activeQuestion.inputMode === 'triangle-construct'
                  ? 'Check Construction'
                  : 'Check Answer'}
              </span>
            </Button>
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
                <Button
                  variant="primary"
                  disabled={isSubmitting}
                  onClick={handleFinishMiniGame}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? 'Saving...'
                      : `Complete ${activeMeta.title} & Claim Rewards`}
                  </span>
                </Button>
              ) : sessionStatus === 'completed' ? (
                <Button variant="primary" onClick={onGoToChallenge}>
                  <span>Proceed to Stage 2 Challenge</span>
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
