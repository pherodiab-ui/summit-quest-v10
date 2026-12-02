import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, RotateCcw } from 'lucide-react';
import { validatePythagoreanQuestionAnswer } from '../../algorithms/pythagoreanMath';
import {
  generateDistanceExplorerQuestions,
  generateHypotenuseHunterQuestions,
  generateMissingLegQuestions,
  generatePythagoreanReasoningQuestions,
  generateRealWorldRescueQuestions,
  generateRightTriangleDetectiveQuestions,
  generateSquarePuzzleQuestions,
  generateTripleMatchQuestions,
} from '../../algorithms/pythagoreanQuestionGenerator';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  ActivityType,
  DifficultyTier,
  GeometryConceptId,
  PracticeMiniGameId,
  PythagoreanQuestion,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { PythagoreanQuestionBody } from './PythagoreanQuestionBody';

export interface PracticePythagoreanSuiteProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  activitySessions?: Record<string, ActivitySessionRecord>;
  ttsEnabled: boolean;
  ttsRate: number;
  reducedMotion: boolean;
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
  isFullAdventure?: boolean;
}

type PythagoreanMiniGameId = Extract<
  PracticeMiniGameId,
  | 'hypotenuse-hunter'
  | 'missing-leg-mystery'
  | 'triple-match'
  | 'right-triangle-detective'
  | 'square-puzzle'
  | 'distance-explorer'
  | 'real-world-rescue'
  | 'pythagorean-reasoning'
>;

interface GameMeta {
  id: PythagoreanMiniGameId;
  title: string;
  subtitle: string;
  activityType: ActivityType;
  rewardConceptId: GeometryConceptId;
}

// pythagorean-reasoning stays 'geometry-problem' ('mathematical-proof' is strictly Stage 11+)
const STAGE9_GAMES: GameMeta[] = [
  {
    id: 'hypotenuse-hunter',
    title: '1. Hypotenuse Hunter',
    subtitle: 'Solve c² = a² + b² & simplified radicals',
    activityType: 'geometry-problem',
    rewardConceptId: 'missing-hypotenuse',
  },
  {
    id: 'missing-leg-mystery',
    title: '2. Missing Leg Mystery',
    subtitle: 'Rearrange a² = c² − b² without adding',
    activityType: 'geometry-problem',
    rewardConceptId: 'missing-leg',
  },
  {
    id: 'triple-match',
    title: '3. Triple Match',
    subtitle: 'Identify & scale Pythagorean triples',
    activityType: 'geometry-problem',
    rewardConceptId: 'pythagorean-triples',
  },
  {
    id: 'right-triangle-detective',
    title: '4. Right Triangle Detective',
    subtitle: 'Converse: acute, right, obtuse, or invalid',
    activityType: 'geometry-problem',
    rewardConceptId: 'pythagorean-converse',
  },
  {
    id: 'square-puzzle',
    title: '5. Square Puzzle',
    subtitle: 'Area squares attached to legs & hypotenuse',
    activityType: 'geometry-problem',
    rewardConceptId: 'pythagorean-theorem',
  },
  {
    id: 'distance-explorer',
    title: '6. Distance Explorer',
    subtitle: 'Coordinate grid Δx and Δy distances',
    activityType: 'geometry-problem',
    rewardConceptId: 'pythagorean-applications',
  },
  {
    id: 'real-world-rescue',
    title: '7. Real-World Rescue',
    subtitle: 'Diagonals, ladders, and navigation paths',
    activityType: 'geometry-problem',
    rewardConceptId: 'pythagorean-applications',
  },
  {
    id: 'pythagorean-reasoning',
    title: '8. Pythagorean Reasoning',
    subtitle: 'Guided 4-step applied theorem breakdown',
    activityType: 'geometry-problem',
    rewardConceptId: 'pythagorean-applications',
  },
];

function buildGameQuestions(id: PythagoreanMiniGameId, tier: DifficultyTier): PythagoreanQuestion[] {
  switch (id) {
    case 'hypotenuse-hunter':
      return generateHypotenuseHunterQuestions(tier);
    case 'missing-leg-mystery':
      return generateMissingLegQuestions(tier);
    case 'triple-match':
      return generateTripleMatchQuestions(tier);
    case 'right-triangle-detective':
      return generateRightTriangleDetectiveQuestions(tier);
    case 'square-puzzle':
      return generateSquarePuzzleQuestions(tier);
    case 'distance-explorer':
      return generateDistanceExplorerQuestions(tier);
    case 'real-world-rescue':
      return generateRealWorldRescueQuestions(tier);
    case 'pythagorean-reasoning':
      return generatePythagoreanReasoningQuestions(tier);
  }
}

export const PracticePythagoreanSuite: React.FC<PracticePythagoreanSuiteProps> = ({
  profileId,
  worldId,
  levelId,
  activitySessions,
  ttsEnabled,
  ttsRate,
  reducedMotion,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onGoToChallenge,
  isFullAdventure = false,
}) => {
  const [selectedGameId, setSelectedGameId] = useState<PythagoreanMiniGameId>('hypotenuse-hunter');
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
    STAGE9_GAMES.forEach((g) => {
      if (activitySessions?.[`mm-09-practice-${g.id}`]?.status === 'completed') {
        map[g.id] = true;
      }
    });
    return map;
  });

  const activeMeta = STAGE9_GAMES.find((g) => g.id === selectedGameId) ?? STAGE9_GAMES[0];
  const questions = useMemo(
    () => buildGameQuestions(selectedGameId, difficulty),
    [selectedGameId, difficulty]
  );
  const currentQ = questions[Math.min(stepIdx, questions.length - 1)];
  const currentVal = answers[currentQ.id] ?? '';
  const correctCount = questions.filter((q) => results[q.id] === true).length;
  const activityId = `mm-09-practice-${selectedGameId}`;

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
    const evalRes = validatePythagoreanQuestionAnswer(currentQ, currentVal);
    if (!evalRes.validInput) {
      setFeedback({
        isCorrect: false,
        title: evalRes.feedbackTitle,
        body: evalRes.feedbackBody,
      });
      return;
    }

    const nextAtt = { ...attempts, [currentQ.id]: (attempts[currentQ.id] ?? 0) + 1 };
    const nextRes = { ...results, [currentQ.id]: evalRes.correct };
    setAttempts(nextAtt);
    setResults(nextRes);

    await onRecordConceptAttempt(
      currentQ.conceptId,
      worldId,
      levelId,
      difficulty,
      evalRes.correct
    );

    if (evalRes.correct) {
      setFeedback({
        isCorrect: true,
        title: evalRes.feedbackTitle,
        body: evalRes.feedbackBody,
        workedSolution: currentQ.workedSolution,
      });
      const allCleared = questions.every((q) => nextRes[q.id] === true);
      const nextStatus: ActivitySessionRecord['status'] = allCleared ? 'completed' : 'in_progress';
      await persistSession(nextStatus, stepIdx, answers, nextRes, hints, nextAtt);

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
          setCompletionBanner(`${activeMeta.title} (${difficulty}) cleared cleanly!`);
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
                Practice: 8 Pythagorean Mini-Games
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {Object.values(completedGames).filter(Boolean).length}/{STAGE9_GAMES.length} mini-games cleared · Switch difficulty anytime
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={onGoToChallenge}>
            Go to Stage 09 Challenge →
          </Button>
        </div>

        <ExpandableSection
          title={`Switch Mini-Game (${STAGE9_GAMES.length} available)`}
          summary={`Current: ${activeMeta.title}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {STAGE9_GAMES.map((game) => {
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
          onChangeDifficulty={(tier) => setDifficulty(tier)}
        />
      </Card>

      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {activeMeta.title} · Problem {stepIdx + 1} of {questions.length}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Solved in this tier: {correctCount}/{questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ReadAloudButton
              text={currentQ.prompt}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Problem"
            />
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

        <PythagoreanQuestionBody
          question={currentQ}
          value={currentVal}
          reducedMotion={reducedMotion}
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
          onToggleWorkedSolution={() => setShowWorkedSolution((prev) => !prev)}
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
