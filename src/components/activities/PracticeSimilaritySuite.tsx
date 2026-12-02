import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, RotateCcw } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { validateSimilarityQuestionAnswer } from '../../algorithms/similarityMath';
import {
  generateAreaScalingQuestions,
  generateMissingSideHunterQuestions,
  generateParallelPathQuestions,
  generateRatioDetectiveQuestions,
  generateScaleMasterQuestions,
  generateShadowExplorerQuestions,
  generateSimilarityInspectorQuestions,
  generateSimilarityMatcherQuestions,
  generateSimilarityReasoningQuestions,
} from '../../algorithms/similarityQuestionGenerator';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  ActivityType,
  DifficultyTier,
  GeometryConceptId,
  PracticeMiniGameId,
  SimilarityQuestion,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { SimilarityQuestionBody } from './SimilarityQuestionBody';

export interface PracticeSimilaritySuiteProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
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

type SimilarityMiniGameId = Extract<
  PracticeMiniGameId,
  | 'similarity-matcher'
  | 'scale-master'
  | 'ratio-detective'
  | 'similarity-inspector'
  | 'missing-side-hunter'
  | 'parallel-path'
  | 'shadow-explorer'
  | 'area-scaling-challenge'
  | 'similarity-reasoning'
>;

interface GameMeta {
  id: SimilarityMiniGameId;
  title: string;
  subtitle: string;
  activityType: ActivityType;
  rewardConceptId: GeometryConceptId;
}

// NOTE: similarity-reasoning uses 'geometry-problem' (NOT 'mathematical-proof', reserved for Stage 11)
const STAGE8_GAMES: GameMeta[] = [
  {
    id: 'similarity-matcher',
    title: '1. Similarity Matcher',
    subtitle: 'Spot true similar shapes vs. stretch traps',
    activityType: 'geometry-problem',
    rewardConceptId: 'similarity-definition',
  },
  {
    id: 'scale-master',
    title: '2. Scale Master',
    subtitle: 'Build exact uniform scaled triangles',
    activityType: 'geometric-construction',
    rewardConceptId: 'scale-factor',
  },
  {
    id: 'ratio-detective',
    title: '3. Ratio Detective',
    subtitle: 'Find forward k and inverse 1/k ratios',
    activityType: 'geometry-problem',
    rewardConceptId: 'scale-factor',
  },
  {
    id: 'similarity-inspector',
    title: '4. Similarity Inspector',
    subtitle: 'Verify AA, SAS, SSS vs. SSA traps',
    activityType: 'geometry-problem',
    rewardConceptId: 'aa-similarity',
  },
  {
    id: 'missing-side-hunter',
    title: '5. Missing Side Hunter',
    subtitle: 'Solve corresponding proportions cleanly',
    activityType: 'geometry-problem',
    rewardConceptId: 'corresponding-proportions',
  },
  {
    id: 'parallel-path',
    title: '6. Parallel Path',
    subtitle: 'Triangle proportionality DE ∥ BC splits',
    activityType: 'geometry-problem',
    rewardConceptId: 'parallel-line-proportionality',
  },
  {
    id: 'shadow-explorer',
    title: '7. Shadow Explorer',
    subtitle: 'Indirect shadow & mirror heights',
    activityType: 'geometry-problem',
    rewardConceptId: 'indirect-measurement',
  },
  {
    id: 'area-scaling-challenge',
    title: '8. Area Scaling (k²)',
    subtitle: 'Contrast perimeter k vs. area k²',
    activityType: 'geometry-problem',
    rewardConceptId: 'area-scaling',
  },
  {
    id: 'similarity-reasoning',
    title: '9. Similarity Reasoning',
    subtitle: 'Guided 3-step similarity deduction',
    activityType: 'geometry-problem',
    rewardConceptId: 'similarity-reasoning',
  },
];

function buildQuestions(gameId: SimilarityMiniGameId, tier: DifficultyTier): SimilarityQuestion[] {
  switch (gameId) {
    case 'similarity-matcher':
      return generateSimilarityMatcherQuestions(tier);
    case 'scale-master':
      return generateScaleMasterQuestions(tier);
    case 'ratio-detective':
      return generateRatioDetectiveQuestions(tier);
    case 'similarity-inspector':
      return generateSimilarityInspectorQuestions(tier);
    case 'missing-side-hunter':
      return generateMissingSideHunterQuestions(tier);
    case 'parallel-path':
      return generateParallelPathQuestions(tier);
    case 'shadow-explorer':
      return generateShadowExplorerQuestions(tier);
    case 'area-scaling-challenge':
      return generateAreaScalingQuestions(tier);
    case 'similarity-reasoning':
      return generateSimilarityReasoningQuestions(tier);
  }
}

export const PracticeSimilaritySuite: React.FC<PracticeSimilaritySuiteProps> = ({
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
  const [selectedGameId, setSelectedGameId] = useState<SimilarityMiniGameId>('similarity-matcher');
  const [difficulty, setDifficulty] = useState<DifficultyTier>('beginner');

  const gameMeta = STAGE8_GAMES.find((g) => g.id === selectedGameId) ?? STAGE8_GAMES[0];
  const activityId = `mm-08-practice-${selectedGameId}-${difficulty}`;
  const existingSession = activitySessions[activityId];
  const questions = useMemo(() => buildQuestions(selectedGameId, difficulty), [selectedGameId, difficulty]);

  const [stepIdx, setStepIdx] = useState<number>(existingSession?.currentStepIndex ?? 0);
  const [answers, setAnswers] = useState<Record<string, string>>(existingSession?.selectedAnswers ?? {});
  const [results, setResults] = useState<Record<string, boolean>>(existingSession?.resultsByStep ?? {});
  const [hints, setHints] = useState<Record<string, number>>(existingSession?.hintTiersUsed ?? {});
  const [attempts, setAttempts] = useState<Record<string, number>>(existingSession?.attemptsByStep ?? {});
  const [feedback, setFeedback] = useState<{ status: 'idle' | 'correct' | 'try-again'; title: string; body: string }>({
    status: 'idle',
    title: '',
    body: '',
  });
  const [startedAt, setStartedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [eventId, setEventId] = useState<string>(
    existingSession?.completionEventId ?? `evt-${profileId}-${activityId}-${Date.now()}`
  );
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    const saved = activitySessions[activityId];
    setStepIdx(saved?.currentStepIndex ?? 0);
    setAnswers(saved?.selectedAnswers ?? {});
    setResults(saved?.resultsByStep ?? {});
    setHints(saved?.hintTiersUsed ?? {});
    setAttempts(saved?.attemptsByStep ?? {});
    setStartedAt(saved?.startedAt ?? new Date().toISOString());
    setEventId(saved?.completionEventId ?? `evt-${profileId}-${activityId}-${Date.now()}`);
    setFeedback({ status: 'idle', title: '', body: '' });
    setBanner(null);
  }, [activityId, profileId]);

  const q = questions[Math.min(stepIdx, questions.length - 1)];
  const currentAnswer = answers[q.id] ?? '';
  const passedCount = questions.filter((item) => results[item.id]).length;

  const persist = async (
    nextIdx = stepIdx,
    nextAns = answers,
    nextRes = results,
    nextHints = hints,
    nextAtt = attempts,
    nextStatus: ActivitySessionRecord['status'] = 'in_progress'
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
      questionIds: questions.map((item) => item.id),
      selectedAnswers: nextAns,
      resultsByStep: nextRes,
      hintTiersUsed: nextHints,
      attemptsByStep: nextAtt,
      completionEventId: eventId,
      activityType: gameMeta.activityType,
      status: nextStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCheck = async () => {
    const res = validateSimilarityQuestionAnswer(q, currentAnswer);
    if (!res.validInput) {
      setFeedback({ status: 'try-again', title: res.feedbackTitle, body: res.feedbackBody });
      return;
    }

    const nextAtt = { ...attempts, [q.id]: (attempts[q.id] ?? 0) + 1 };
    const nextRes = { ...results, [q.id]: res.isCorrect };
    setAttempts(nextAtt);
    setResults(nextRes);
    await onRecordConceptAttempt(q.conceptId, worldId, levelId, difficulty, res.isCorrect);

    setFeedback({
      status: res.isCorrect ? 'correct' : 'try-again',
      title: res.feedbackTitle,
      body: res.feedbackBody,
    });

    const allDone = questions.every((item) => nextRes[item.id]);
    const nextStatus: ActivitySessionRecord['status'] = allDone ? 'completed' : 'in_progress';
    await persist(stepIdx, answers, nextRes, hints, nextAtt, nextStatus);

    if (allDone) {
      const outcome = await onCompleteActivity({
        completionEventId: eventId,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: gameMeta.rewardConceptId,
        activityType: gameMeta.activityType,
        difficulty: difficulty === 'beginner' ? 1 : difficulty === 'intermediate' ? 2 : 3,
        correctAnswers: questions.length,
        incorrectAnswers: Math.max(
          0,
          Object.values(nextAtt).reduce((s, n) => s + n, 0) - questions.length
        ),
        attempts: Object.values(nextAtt).reduce((s, n) => s + n, 0),
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setBanner(
        outcome.duplicateEvent
          ? `${gameMeta.title} (${difficulty}) practiced again!`
          : `${gameMeta.title} (${difficulty}) Complete! +${outcome.rewards.xpEarned} XP & +${outcome.rewards.coinsEarned} Coins.`
      );
    }
  };

  return (
    <div className="space-y-6">
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Stage 08 Practice — 9 Similarity Mini-Games
            </h2>
          </div>
          <Button variant="secondary" size="sm" onClick={onGoToChallenge}>
            Jump to Stage 08 Challenge
          </Button>
        </div>

        <ExpandableSection
          title={`Switch Mini-Game (${STAGE8_GAMES.length} available)`}
          summary={`Current: ${gameMeta.title}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {STAGE8_GAMES.map((g) => {
              const active = g.id === selectedGameId;
              const played = activitySessions[`mm-08-practice-${g.id}-${difficulty}`]?.status === 'completed';
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGameId(g.id)}
                  className={`min-h-[56px] rounded-xl border px-3 py-2 text-left cursor-pointer ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  <p className="text-xs font-bold">
                    {played ? '✓ ' : ''}
                    {g.title}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{g.subtitle}</p>
                </button>
              );
            })}
          </div>
        </ExpandableSection>

        <DifficultySelectorBar
          difficulty={difficulty}
          onChangeDifficulty={setDifficulty}
          stepLabel="Select Beginner, Intermediate, or Advanced difficulty"
        />
      </Card>

      {banner ? (
        <Card padding="md" className="border-emerald-500/40 bg-emerald-500/10 flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <span>{banner}</span>
        </Card>
      ) : null}

      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono-tabular text-[var(--text-muted)]">
              {gameMeta.title} · Problem {stepIdx + 1} of {questions.length}
            </p>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">{q.prompt}</h3>
          </div>
          <ReadAloudButton text={q.prompt} enabled={ttsEnabled} rate={ttsRate} label="Read Problem" />
        </div>

        <ProgressBar
          value={passedCount}
          max={questions.length}
          label="Mini-Game Progress"
          valueLabel={`${passedCount} / ${questions.length}`}
        />

        <SimilarityQuestionBody
          question={q}
          value={currentAnswer}
          onChange={(nextVal) => setAnswers((prev) => ({ ...prev, [q.id]: nextVal }))}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => void handleCheck()}>
            {q.inputMode === 'scale-construct' ? 'Check Scaled Triangle' : 'Check Answer'}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setAnswers({});
              setResults({});
              setHints({});
              setAttempts({});
              setStepIdx(0);
              setFeedback({ status: 'idle', title: '', body: '' });
              setBanner(null);
              setEventId(`evt-${profileId}-${activityId}-${Date.now()}`);
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>New Round</span>
          </Button>
        </div>

        <HintFeedbackPanel
          hints={q.hints}
          hintsRevealed={hints[q.id] ?? 0}
          onRevealNextHint={() =>
            setHints((prev) => ({ ...prev, [q.id]: Math.min(3, (prev[q.id] ?? 0) + 1) }))
          }
          feedback={
            feedback.status === 'idle'
              ? null
              : {
                  isCorrect: feedback.status === 'correct',
                  title: feedback.title,
                  body: feedback.body,
                  workedSolution: q.workedSolution,
                }
          }
          showWorkedSolution={feedback.status === 'correct'}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
        />

        <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
          <Button
            variant="ghost"
            disabled={stepIdx === 0}
            onClick={() => {
              setStepIdx((i) => Math.max(0, i - 1));
              setFeedback({ status: 'idle', title: '', body: '' });
            }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </Button>
          <Button
            variant="secondary"
            disabled={stepIdx >= questions.length - 1}
            onClick={() => {
              setStepIdx((i) => Math.min(questions.length - 1, i + 1));
              setFeedback({ status: 'idle', title: '', body: '' });
            }}
          >
            <span>Next Problem</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
};
