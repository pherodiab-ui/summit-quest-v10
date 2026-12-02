import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, RotateCcw } from 'lucide-react';
import { validateQuadrilateralQuestionAnswer } from '../../algorithms/quadrilateralMath';
import {
  generateAreaExpeditionQuestions,
  generateDiagonalDetectiveQuestions,
  generateFamilyTreeQuestions,
  generatePerimeterQuestQuestions,
  generateQuadAngleHunterQuestions,
  generateQuadReasoningQuestions,
  generateQuadrilateralSorterQuestions,
  generateShapeArchitectQuestions,
} from '../../algorithms/quadrilateralQuestionGenerator';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  ActivityType,
  DifficultyTier,
  GeometryConceptId,
  PracticeMiniGameId,
  QuadrilateralQuestion,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { QuadrilateralQuestionBody } from './QuadrilateralQuestionBody';

export interface PracticeQuadrilateralSuiteProps {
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

type QuadMiniGameId = Extract<
  PracticeMiniGameId,
  | 'quadrilateral-sorter'
  | 'shape-architect'
  | 'diagonal-detective'
  | 'quad-angle-hunter'
  | 'area-expedition'
  | 'perimeter-quest'
  | 'family-tree-challenge'
  | 'quadrilateral-reasoning'
>;

interface GameMeta {
  id: QuadMiniGameId;
  title: string;
  subtitle: string;
  activityType: ActivityType;
  rewardConceptId: GeometryConceptId;
}

// Note: quadrilateral-reasoning emits 'geometry-problem' ('mathematical-proof' is strictly Stage 11+)
const STAGE10_GAMES: GameMeta[] = [
  {
    id: 'quadrilateral-sorter',
    title: '1. Quadrilateral Sorter',
    subtitle: 'Rotated shapes & non-example bowtie traps',
    activityType: 'geometry-problem',
    rewardConceptId: 'squares',
  },
  {
    id: 'shape-architect',
    title: '2. Shape Architect',
    subtitle: 'Build rectangles, rhombuses, squares, kites',
    activityType: 'geometric-construction',
    rewardConceptId: 'quadrilateral-hierarchy',
  },
  {
    id: 'diagonal-detective',
    title: '3. Diagonal Detective',
    subtitle: 'Equal vs bisecting vs 90° diagonals',
    activityType: 'geometry-problem',
    rewardConceptId: 'rhombuses',
  },
  {
    id: 'quad-angle-hunter',
    title: '4. Angle Hunter (360°)',
    subtitle: 'Missing interior & parallelogram angles',
    activityType: 'geometry-problem',
    rewardConceptId: 'quadrilateral-basics',
  },
  {
    id: 'area-expedition',
    title: '5. Area Expedition',
    subtitle: 'Perpendicular height & diagonal areas',
    activityType: 'geometry-problem',
    rewardConceptId: 'quadrilateral-area-perimeter',
  },
  {
    id: 'perimeter-quest',
    title: '6. Perimeter Quest',
    subtitle: 'Side sums & rhombus diagonal-to-perimeter',
    activityType: 'geometry-problem',
    rewardConceptId: 'quadrilateral-area-perimeter',
  },
  {
    id: 'family-tree-challenge',
    title: '7. Family Tree Challenge',
    subtitle: 'Always / Sometimes / Never hierarchy',
    activityType: 'geometry-problem',
    rewardConceptId: 'quadrilateral-hierarchy',
  },
  {
    id: 'quadrilateral-reasoning',
    title: '8. Quadrilateral Reasoning',
    subtitle: 'Guided 4-step synthesis problems',
    activityType: 'geometry-problem',
    rewardConceptId: 'quadrilateral-area-perimeter',
  },
];

function buildQuestions(id: QuadMiniGameId, tier: DifficultyTier): QuadrilateralQuestion[] {
  switch (id) {
    case 'quadrilateral-sorter':
      return generateQuadrilateralSorterQuestions(tier);
    case 'shape-architect':
      return generateShapeArchitectQuestions(tier);
    case 'diagonal-detective':
      return generateDiagonalDetectiveQuestions(tier);
    case 'quad-angle-hunter':
      return generateQuadAngleHunterQuestions(tier);
    case 'area-expedition':
      return generateAreaExpeditionQuestions(tier);
    case 'perimeter-quest':
      return generatePerimeterQuestQuestions(tier);
    case 'family-tree-challenge':
      return generateFamilyTreeQuestions(tier);
    case 'quadrilateral-reasoning':
      return generateQuadReasoningQuestions(tier);
  }
}

export const PracticeQuadrilateralSuite: React.FC<PracticeQuadrilateralSuiteProps> = ({
  profileId,
  worldId,
  levelId,
  activitySessions,
  ttsEnabled,
  ttsRate,
  reducedMotion = false,
  isFullAdventure = false,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onGoToChallenge,
}) => {
  const [selectedGameId, setSelectedGameId] = useState<QuadMiniGameId>('quadrilateral-sorter');
  const [difficulty, setDifficulty] = useState<DifficultyTier>('beginner');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [hints, setHints] = useState<Record<string, number>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [showWorkedSolution, setShowWorkedSolution] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(null);
  const [completionBanner, setCompletionBanner] = useState<string | null>(null);
  const [completedGames, setCompletedGames] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    STAGE10_GAMES.forEach((g) => {
      if (activitySessions?.[`mm-10-practice-${g.id}`]?.status === 'completed') {
        map[g.id] = true;
      }
    });
    return map;
  });

  const activeMeta = STAGE10_GAMES.find((g) => g.id === selectedGameId) ?? STAGE10_GAMES[0];
  const questions = useMemo(() => buildQuestions(selectedGameId, difficulty), [selectedGameId, difficulty]);
  const currentQ = questions[Math.min(stepIdx, questions.length - 1)];
  const currentVal = answers[currentQ.id] ?? '';
  const correctCount = questions.filter((q) => results[q.id] === true).length;
  const activityId = `mm-10-practice-${selectedGameId}`;

  useEffect(() => {
    const existing = activitySessions?.[activityId];
    if (existing && existing.difficulty === difficulty) {
      setStepIdx(Math.min(existing.currentStepIndex ?? 0, Math.max(0, questions.length - 1)));
      setAnswers(existing.selectedAnswers ?? {});
      setResults(existing.resultsByStep ?? {});
      setHints(existing.hintTiersUsed ?? {});
      setAttempts(existing.attemptsByStep ?? {});
    } else {
      setStepIdx(0);
      setAnswers({});
      setResults({});
      setHints({});
      setAttempts({});
    }
    setFeedback(null);
    setShowWorkedSolution(false);
    setCompletionBanner(null);
  }, [selectedGameId, difficulty, activityId, activitySessions, questions.length]);

  const persistSession = async (
    nextStatus: ActivitySessionRecord['status'],
    nextIdx = stepIdx,
    nextAns = answers,
    nextRes = results,
    nextHints = hints,
    nextAtt = attempts
  ) => {
    await onSaveSession({
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'practice',
      miniGameId: selectedGameId,
      currentStepIndex: nextIdx,
      difficulty,
      questionIds: questions.map((q) => q.id),
      selectedAnswers: nextAns,
      resultsByStep: nextRes,
      hintTiersUsed: nextHints,
      attemptsByStep: nextAtt,
      completionEventId: `evt-${profileId}-${activityId}-${difficulty}`,
      activityType: activeMeta.activityType,
      status: nextStatus,
      startedAt: activitySessions?.[activityId]?.startedAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCheck = async () => {
    const evalRes = validateQuadrilateralQuestionAnswer(currentQ, currentVal);
    if (!evalRes.validInput) {
      setFeedback({ isCorrect: false, title: evalRes.feedbackTitle, body: evalRes.feedbackBody });
      return;
    }

    const nextAtt = { ...attempts, [currentQ.id]: (attempts[currentQ.id] ?? 0) + 1 };
    const nextRes = { ...results, [currentQ.id]: evalRes.correct };
    setAttempts(nextAtt);
    setResults(nextRes);
    await onRecordConceptAttempt(currentQ.conceptId, worldId, levelId, difficulty, evalRes.correct);

    if (evalRes.correct) {
      setFeedback({
        isCorrect: true,
        title: evalRes.feedbackTitle,
        body: evalRes.feedbackBody,
        workedSolution: currentQ.workedSolution,
      });
      const allCleared = questions.every((q) => nextRes[q.id] === true);
      await persistSession(allCleared ? 'completed' : 'in_progress', stepIdx, answers, nextRes, hints, nextAtt);
      if (allCleared) {
        setCompletedGames((prev) => ({ ...prev, [selectedGameId]: true }));
        const totalAtt = Object.values(nextAtt).reduce((s, n) => s + n, 0);
        const outcome = await onCompleteActivity({
          completionEventId: `evt-${profileId}-${activityId}-${difficulty}`,
          profileId,
          worldId,
          levelId,
          activityId,
          conceptId: activeMeta.rewardConceptId,
          activityType: activeMeta.activityType,
          difficulty: difficulty === 'beginner' ? 1 : difficulty === 'intermediate' ? 2 : 3,
          correctAnswers: questions.length,
          incorrectAnswers: Math.max(0, totalAtt - questions.length),
          attempts: Math.max(questions.length, totalAtt),
          status: 'completed',
          completedAt: new Date().toISOString(),
        });
        if (outcome.ok && !outcome.duplicateEvent) {
          setCompletionBanner(
            `${activeMeta.title} (${difficulty}) cleared! +${outcome.rewards.xpEarned} XP and +${outcome.rewards.coinsEarned} Coins.`
          );
        } else {
          setCompletionBanner(`${activeMeta.title} (${difficulty}) cleared!`);
        }
      }
    } else {
      setFeedback({
        isCorrect: false,
        title: evalRes.feedbackTitle,
        body: evalRes.feedbackBody,
        workedSolution: currentQ.workedSolution,
      });
      await persistSession('in_progress', stepIdx, answers, nextRes, hints, nextAtt);
    }
  };

  return (
    <div className="space-y-6">
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Gamepad2 className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Practice: 8 Quadrilateral Mini-Games
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {Object.values(completedGames).filter(Boolean).length}/{STAGE10_GAMES.length} mini-games cleared
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={onGoToChallenge}>
            Go to Stage 10 Challenge →
          </Button>
        </div>

        <ExpandableSection
          title={`Switch Mini-Game (${STAGE10_GAMES.length} available)`}
          summary={`Current: ${activeMeta.title}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {STAGE10_GAMES.map((game) => {
              const active = game.id === selectedGameId;
              const cleared = completedGames[game.id];
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => setSelectedGameId(game.id)}
                  className={`min-h-[58px] rounded-xl border p-2.5 text-left text-xs cursor-pointer ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : cleared
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-semibold">
                    <span>{game.title}</span>
                    {cleared ? <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> : null}
                  </div>
                  <p className="mt-0.5 opacity-90">{game.subtitle}</p>
                </button>
              );
            })}
          </div>
        </ExpandableSection>

        <DifficultySelectorBar
          difficulty={difficulty}
          stepLabel={`${activeMeta.title} · ${difficulty}`}
          onChangeDifficulty={setDifficulty}
        />
      </Card>

      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {activeMeta.title} · Problem {stepIdx + 1} of {questions.length}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Solved: {correctCount}/{questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ReadAloudButton text={currentQ.prompt} enabled={ttsEnabled} rate={ttsRate} label="Read Problem" />
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                setAnswers({});
                setResults({});
                setHints({});
                setAttempts({});
                setStepIdx(0);
                setFeedback(null);
                setShowWorkedSolution(false);
                setCompletionBanner(null);
                await persistSession('in_progress', 0, {}, {}, {}, {});
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>
        </div>

        <ProgressBar value={correctCount} max={questions.length} label="Mini-Game Mastery" />

        {completionBanner ? (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
            {completionBanner}
          </div>
        ) : null}

        <p className="text-base font-medium text-[var(--text-primary)]">{currentQ.prompt}</p>

        <QuadrilateralQuestionBody
          question={currentQ}
          value={currentVal}
          onChange={(val) => {
            setAnswers((prev) => ({ ...prev, [currentQ.id]: val }));
            setFeedback(null);
          }}
        />

        <HintFeedbackPanel
          hints={currentQ.hints}
          hintsRevealed={hints[currentQ.id] ?? 0}
          onRevealNextHint={async () => {
            const nextTier = Math.min(3, (hints[currentQ.id] ?? 0) + 1);
            const nextHints = { ...hints, [currentQ.id]: nextTier };
            setHints(nextHints);
            await persistSession('in_progress', stepIdx, answers, results, nextHints, attempts);
          }}
          feedback={feedback}
          showWorkedSolution={showWorkedSolution}
          onToggleWorkedSolution={() => setShowWorkedSolution((p) => !p)}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              disabled={stepIdx === 0}
              onClick={() => {
                setStepIdx((i) => Math.max(0, i - 1));
                setFeedback(null);
                setShowWorkedSolution(false);
              }}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </Button>
            <Button variant="primary" size="md" onClick={handleCheck}>
              Check Answer
            </Button>
          </div>
          {stepIdx < questions.length - 1 ? (
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setStepIdx((i) => Math.min(questions.length - 1, i + 1));
                setFeedback(null);
                setShowWorkedSolution(false);
              }}
            >
              <span>Next Problem</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </Card>
    </div>
  );
};
