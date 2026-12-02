import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, RotateCcw } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { validateSpecialLineQuestionAnswer } from '../../algorithms/specialLinesMath';
import {
  generateAltitudeArchitectQuestions,
  generateAngleSplitterQuestions,
  generateConstructionMasterQuestions,
  generateGeometryInvestigatorQuestions,
  generateMedianBuilderQuestions,
  generatePerpBisectorBuilderQuestions,
  generatePropertyDetectiveStage4Questions,
  generatePropertyDetectiveStage5Questions,
} from '../../algorithms/specialLinesQuestionGenerator';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  ActivityType,
  ConstructionSegment,
  DifficultyTier,
  GeometryConceptId,
  Point2D,
  PracticeMiniGameId,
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

export interface PracticeSpecialLinesSuiteProps {
  profileId: string;
  worldId: WorldId;
  levelId: 'mm-04-altitudes-medians' | 'mm-05-bisectors';
  activitySessions?: Record<string, ActivitySessionRecord>;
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
  onGoToChallenge: () => void;
  reducedMotion?: boolean;
  isFullAdventure?: boolean;
}

type SpecialLinesMiniGameId = Extract<
  PracticeMiniGameId,
  | 'altitude-architect'
  | 'median-builder'
  | 'property-detective-s4'
  | 'angle-splitter'
  | 'perpendicular-bisector-builder'
  | 'geometry-investigator'
  | 'construction-master'
  | 'property-detective'
>;

interface MiniGameMeta {
  id: SpecialLinesMiniGameId;
  title: string;
  subtitle: string;
  activityType: ActivityType;
  rewardConceptId: string;
}

const STAGE4_GAMES: MiniGameMeta[] = [
  {
    id: 'altitude-architect',
    title: 'A. Altitude Architect',
    subtitle: 'Construct acute, right-triangle & external obtuse altitudes at 90°',
    activityType: 'geometric-construction',
    rewardConceptId: 'altitudes',
  },
  {
    id: 'median-builder',
    title: 'B. Median Builder',
    subtitle: 'Connect vertices to exact midpoints & solve equal-area problems',
    activityType: 'geometric-construction',
    rewardConceptId: 'medians',
  },
  {
    id: 'property-detective-s4',
    title: 'C. Property Detective',
    subtitle: 'Classify segments strictly from 90° boxes and midpoint markings',
    activityType: 'geometry-problem',
    rewardConceptId: 'altitudes',
  },
];

const STAGE5_GAMES: MiniGameMeta[] = [
  {
    id: 'angle-splitter',
    title: 'A. Angle Splitter',
    subtitle: 'Construct internal angle bisectors & solve Angle Bisector Theorem ratios',
    activityType: 'geometric-construction',
    rewardConceptId: 'angle-bisectors',
  },
  {
    id: 'perpendicular-bisector-builder',
    title: 'B. Perpendicular Bisector Builder',
    subtitle: 'Place 90° midpoint bisectors & apply equidistance + converse logic',
    activityType: 'geometric-construction',
    rewardConceptId: 'perpendicular-bisectors',
  },
  {
    id: 'geometry-investigator',
    title: 'C. Geometry Investigator',
    subtitle: 'Multi-select coinciding special lines on scalene, isosceles & equilateral triangles',
    activityType: 'geometry-problem',
    rewardConceptId: 'special-lines-comparison',
  },
  {
    id: 'construction-master',
    title: 'D. Construction Master',
    subtitle: 'Multi-line workbench: construct multiple requested special lines in one triangle',
    activityType: 'geometric-construction',
    rewardConceptId: 'special-lines-comparison',
  },
  {
    id: 'property-detective',
    title: 'E. Property Detective',
    subtitle: 'Evidence-based reasoning across bisectors, equidistance & symmetry',
    activityType: 'geometry-problem',
    rewardConceptId: 'special-lines-comparison',
  },
];

interface ConstructionDraftState {
  vertices: TriangleVertices;
  segments: ConstructionSegment[];
  draftSegment: { p1: Point2D; p2: Point2D; tool: SpecialLineKind };
}

type ConstructionDraftMap = Record<string, ConstructionDraftState>;

function buildActivityId(
  levelId: 'mm-04-altitudes-medians' | 'mm-05-bisectors',
  gameId: SpecialLinesMiniGameId,
  difficulty: DifficultyTier
): string {
  const prefix = levelId === 'mm-04-altitudes-medians' ? 'mm-04' : 'mm-05';
  return `${prefix}-practice-${gameId}-${difficulty}`;
}

function makePracticeEventId(profileId: string, activityId: string): string {
  return `evt-${profileId}-${activityId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function getQuestionsForGame(
  gameId: SpecialLinesMiniGameId,
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  switch (gameId) {
    case 'altitude-architect':
      return generateAltitudeArchitectQuestions(difficulty);
    case 'median-builder':
      return generateMedianBuilderQuestions(difficulty);
    case 'property-detective-s4':
      return generatePropertyDetectiveStage4Questions(difficulty);
    case 'angle-splitter':
      return generateAngleSplitterQuestions(difficulty);
    case 'perpendicular-bisector-builder':
      return generatePerpBisectorBuilderQuestions(difficulty);
    case 'geometry-investigator':
      return generateGeometryInvestigatorQuestions(difficulty);
    case 'construction-master':
      return generateConstructionMasterQuestions(difficulty);
    case 'property-detective':
      return generatePropertyDetectiveStage5Questions(difficulty);
  }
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

export const PracticeSpecialLinesSuite: React.FC<PracticeSpecialLinesSuiteProps> = ({
  profileId,
  worldId,
  levelId,
  activitySessions = {},
  ttsEnabled,
  ttsRate,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onGoToChallenge,
  reducedMotion = false,
  isFullAdventure = false,
}) => {
  const games = levelId === 'mm-04-altitudes-medians' ? STAGE4_GAMES : STAGE5_GAMES;
  const stageNum = levelId === 'mm-04-altitudes-medians' ? 4 : 5;

  const [selectedGameId, setSelectedGameId] = useState<SpecialLinesMiniGameId>(games[0].id);
  const [difficulty, setDifficulty] = useState<DifficultyTier>('beginner');

  useEffect(() => {
    setSelectedGameId(games[0].id);
  }, [levelId]);

  const activeMeta = games.find((g) => g.id === selectedGameId) ?? games[0];
  const activityId = buildActivityId(levelId, activeMeta.id, difficulty);
  const existingSession = activitySessions[activityId];
  const questions = useMemo(
    () => getQuestionsForGame(activeMeta.id, difficulty),
    [activeMeta.id, difficulty]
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
    existingSession?.completionEventId ?? makePracticeEventId(profileId, activityId)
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const saved = activitySessions[activityId];
    setStepIndex(saved?.currentStepIndex ?? 0);
    setSelectedAnswers(saved?.selectedAnswers ?? {});
    setResultsByStep(saved?.resultsByStep ?? {});
    setHintTiersUsed(saved?.hintTiersUsed ?? {});
    setAttemptsByStep(saved?.attemptsByStep ?? {});
    setConstructionDrafts(
      (saved?.customState?.constructionDrafts as ConstructionDraftMap) ?? {}
    );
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
    if (activeQuestion.inputMode === 'multi-select-classifications') {
      setSelectedMulti(parseSavedMultiChoice(savedVal));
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

  const activeConstruction: ConstructionDraftState | null = activeQuestion
    ? constructionDrafts[activeQuestion.id] ?? createDefaultConstructionDraft(activeQuestion)
    : null;

  const updateActiveConstruction = (patch: Partial<ConstructionDraftState>) => {
    if (!activeQuestion || !activeConstruction) return;
    setConstructionDrafts((prev) => ({
      ...prev,
      [activeQuestion.id]: {
        ...activeConstruction,
        ...patch,
      },
    }));
  };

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
    > & { constructionDrafts?: ConstructionDraftMap }
  ) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'practice',
      miniGameId: activeMeta.id,
      currentStepIndex: overrides?.currentStepIndex ?? safeStep,
      difficulty,
      questionIds: questions.map((q) => q.id),
      selectedAnswers: overrides?.selectedAnswers ?? selectedAnswers,
      resultsByStep: overrides?.resultsByStep ?? resultsByStep,
      hintTiersUsed: overrides?.hintTiersUsed ?? hintTiersUsed,
      attemptsByStep: overrides?.attemptsByStep ?? attemptsByStep,
      customState: {
        constructionDrafts: overrides?.constructionDrafts ?? constructionDrafts,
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

  const handleCheckQuestion = async () => {
    if (!activeQuestion) return;
    let submission = draftInput;

    if (activeQuestion.inputMode === 'multi-select-classifications') {
      submission = JSON.stringify(selectedMulti);
    } else if (
      activeQuestion.inputMode === 'special-line-construct' &&
      activeQuestion.constructionTask &&
      activeConstruction
    ) {
      const segs: ConstructionSegment[] =
        activeQuestion.constructionTask.mode === 'single'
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

    const validation = validateSpecialLineQuestionAnswer(activeQuestion, submission);
    if (!validation.validInput) {
      setFeedback({
        isCorrect: false,
        title: validation.feedbackTitle,
        body: validation.feedbackBody,
      });
      return;
    }

    const nextAnswers = { ...selectedAnswers, [activeQuestion.id]: submission.trim() };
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
    let nextAnswers = selectedAnswers;
    if (activeQuestion?.inputMode === 'multi-select-classifications') {
      nextAnswers = {
        ...selectedAnswers,
        [activeQuestion.id]: JSON.stringify(selectedMulti),
      };
      setSelectedAnswers(nextAnswers);
    }
    await persistSession({ status: nextStatus, selectedAnswers: nextAnswers });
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
    setConstructionDrafts({});
    setCompletionEventId(freshEvent);
    setSessionStatus('in_progress');
    setFeedback(null);
    setDraftInput('');
    setSelectedMulti([]);
    await onSaveSession({
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'practice',
      miniGameId: activeMeta.id,
      currentStepIndex: 0,
      difficulty,
      questionIds: questions.map((q) => q.id),
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      customState: { constructionDrafts: {} },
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
              Stage {stageNum} Special Lines Practice ({games.length} Mini-Games)
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onGoToChallenge}>
            <span>Ready for Stage {stageNum} Challenge</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <ExpandableSection
          title={`Switch Mini-Game (${games.length} available)`}
          summary={`Current: ${activeMeta.title}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {games.map((game) => {
              const isSelected = game.id === activeMeta.id;
              const tierSession = activitySessions[buildActivityId(levelId, game.id, difficulty)];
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

          {/* Interactive Construction Workbench OR Static Geometry Diagram */}
          {activeQuestion.inputMode === 'special-line-construct' &&
          activeQuestion.constructionTask &&
          activeConstruction ? (
            <SpecialLinesConstructionWorkspace
              task={activeQuestion.constructionTask}
              vertices={activeConstruction.vertices}
              segments={activeConstruction.segments}
              draftSegment={activeConstruction.draftSegment}
              onChangeSegments={(nextSegs) => updateActiveConstruction({ segments: nextSegs })}
              onChangeDraft={(nextDraft) => updateActiveConstruction({ draftSegment: nextDraft })}
            />
          ) : (
            <div className="max-w-lg">
              <SvgSpecialLinesDiagram spec={activeQuestion.diagram} />
            </div>
          )}

          {/* Evidence Notes if provided */}
          {activeQuestion.evidenceNotes && activeQuestion.evidenceNotes.length > 0 ? (
            <ul className="space-y-1 text-xs text-[var(--text-secondary)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              {activeQuestion.evidenceNotes.map((note) => (
                <li key={note}>• {note}</li>
              ))}
            </ul>
          ) : null}

          {/* Input Modes */}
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

          {activeQuestion.inputMode === 'multi-select-classifications' && activeQuestion.choices ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Select All Applicable Classifications
              </p>
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                role="group"
                aria-label="Select all valid special-line classifications"
              >
                {activeQuestion.choices.map((choice) => {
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

          {activeQuestion.inputMode === 'numeric' ? (
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor={`sl-practice-input-${activeQuestion.id}`}
                className="text-sm font-medium text-[var(--text-secondary)]"
              >
                Your Answer
                {activeQuestion.unitSuffix ? ` (${activeQuestion.unitSuffix.trim()})` : ''}:
              </label>
              <input
                id={`sl-practice-input-${activeQuestion.id}`}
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
                {activeQuestion.inputMode === 'special-line-construct'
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
                  <span>Proceed to Stage {stageNum} Challenge</span>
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
