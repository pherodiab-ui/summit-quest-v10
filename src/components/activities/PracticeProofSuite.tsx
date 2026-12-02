import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, RotateCcw } from 'lucide-react';
import { validateProofQuestionAnswer } from '../../algorithms/proofEngine';
import {
  generateCongruenceProofBuilderQuestions,
  generateIndependentProofQuestions,
  generateMissingProofStepQuestions,
  generateProofDetectiveQuestions,
  generateProofSequenceQuestions,
  generateSimilarityProofBuilderQuestions,
  generateStatementReasonQuestions,
} from '../../algorithms/proofQuestionGenerator';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  DifficultyTier,
  GeometryConceptId,
  PracticeMiniGameId,
  ProofQuestion,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { ProofQuestionBody } from './ProofQuestionBody';

export interface PracticeProofSuiteProps {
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

type ProofMiniGameId = Extract<
  PracticeMiniGameId,
  | 'statement-reason-match'
  | 'missing-proof-step'
  | 'proof-sequence'
  | 'proof-detective'
  | 'congruence-proof-builder'
  | 'similarity-proof-builder'
  | 'independent-geometry-proof'
>;

interface GameMeta {
  id: ProofMiniGameId;
  title: string;
  subtitle: string;
  rewardConceptId: GeometryConceptId;
}

const STAGE11_GAMES: GameMeta[] = [
  {
    id: 'statement-reason-match',
    title: '1. Statement-Reason Match',
    subtitle: 'Pair statements with valid theorems',
    rewardConceptId: 'proof-structure',
  },
  {
    id: 'missing-proof-step',
    title: '2. Missing Proof Step',
    subtitle: 'Supply omitted statements & reasons',
    rewardConceptId: 'congruence-proofs',
  },
  {
    id: 'proof-sequence',
    title: '3. Proof Sequence',
    subtitle: 'Order steps with valid dependencies',
    rewardConceptId: 'angle-theorem-proofs',
  },
  {
    id: 'proof-detective',
    title: '4. Proof Detective',
    subtitle: 'Catch circular, visual & SSA flaws',
    rewardConceptId: 'proof-structure',
  },
  {
    id: 'congruence-proof-builder',
    title: '5. Congruence Proof Builder',
    subtitle: 'Construct full SAS & CPCTC proofs',
    rewardConceptId: 'congruence-proofs',
  },
  {
    id: 'similarity-proof-builder',
    title: '6. Similarity Proof Builder',
    subtitle: 'Prove AA similarity & proportions',
    rewardConceptId: 'similarity-proofs',
  },
  {
    id: 'independent-geometry-proof',
    title: '7. Independent Geometry Proof',
    subtitle: 'Parallel sum, Pythagorean & parallelogram proofs',
    rewardConceptId: 'quadrilateral-proofs',
  },
];

function buildQuestions(gameId: ProofMiniGameId, tier: DifficultyTier): ProofQuestion[] {
  switch (gameId) {
    case 'statement-reason-match':
      return generateStatementReasonQuestions(tier);
    case 'missing-proof-step':
      return generateMissingProofStepQuestions(tier);
    case 'proof-sequence':
      return generateProofSequenceQuestions(tier);
    case 'proof-detective':
      return generateProofDetectiveQuestions(tier);
    case 'congruence-proof-builder':
      return generateCongruenceProofBuilderQuestions(tier);
    case 'similarity-proof-builder':
      return generateSimilarityProofBuilderQuestions(tier);
    case 'independent-geometry-proof':
      return generateIndependentProofQuestions(tier);
  }
}

export const PracticeProofSuite: React.FC<PracticeProofSuiteProps> = ({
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
  const [selectedGameId, setSelectedGameId] = useState<ProofMiniGameId>('statement-reason-match');
  const [difficulty, setDifficulty] = useState<DifficultyTier>('beginner');

  const activityId = `mm-11-practice-${selectedGameId}-${difficulty}`;
  const saved = activitySessions?.[activityId];
  const gameMeta = STAGE11_GAMES.find((g) => g.id === selectedGameId) ?? STAGE11_GAMES[0];
  const questions = useMemo(() => buildQuestions(selectedGameId, difficulty), [selectedGameId, difficulty]);

  const [stepIdx, setStepIdx] = useState<number>(saved?.currentStepIndex ?? 0);
  const [answers, setAnswers] = useState<Record<string, string>>(saved?.selectedAnswers ?? {});
  const [results, setResults] = useState<Record<string, boolean>>(saved?.resultsByStep ?? {});
  const [hints, setHints] = useState<Record<string, number>>(saved?.hintTiersUsed ?? {});
  const [attempts, setAttempts] = useState<Record<string, number>>(saved?.attemptsByStep ?? {});
  const [showWorkedSolution, setShowWorkedSolution] = useState<boolean>(false);
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(null);
  const [completionInfo, setCompletionInfo] = useState<{ xp: number; coins: number } | null>(null);

  const loadSessionFor = (gameId: ProofMiniGameId, tier: DifficultyTier) => {
    const nextId = `mm-11-practice-${gameId}-${tier}`;
    const s = activitySessions?.[nextId];
    setStepIdx(s?.currentStepIndex ?? 0);
    setAnswers(s?.selectedAnswers ?? {});
    setResults(s?.resultsByStep ?? {});
    setHints(s?.hintTiersUsed ?? {});
    setAttempts(s?.attemptsByStep ?? {});
    setFeedback(null);
    setShowWorkedSolution(false);
    setPauseMessage(null);
    setCompletionInfo(null);
  };

  const q = questions[Math.min(stepIdx, questions.length - 1)];
  const currentAnswer = answers[q.id] ?? '';
  const correctCount = questions.filter((item) => results[item.id] === true).length;

  const persist = async (
    nextStatus: ActivitySessionRecord['status'] = 'in_progress',
    nextRes = results,
    nextAns = answers,
    nextIdx = stepIdx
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
      hintTiersUsed: hints,
      attemptsByStep: attempts,
      completionEventId: saved?.completionEventId ?? `evt-${profileId}-${activityId}`,
      activityType: 'mathematical-proof',
      status: nextStatus,
      startedAt: saved?.startedAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSubmit = async (overrideAnswer?: string) => {
    const submitted = overrideAnswer ?? currentAnswer;
    const nextAns = overrideAnswer !== undefined ? { ...answers, [q.id]: submitted } : answers;
    if (overrideAnswer !== undefined) setAnswers(nextAns);

    const res = validateProofQuestionAnswer(q, submitted);
    const nextAtt = { ...attempts, [q.id]: (attempts[q.id] ?? 0) + 1 };
    const nextRes = { ...results, [q.id]: results[q.id] === true || res.isCorrect };
    setAttempts(nextAtt);
    setResults(nextRes);
    setFeedback({
      isCorrect: res.isCorrect,
      title: res.feedbackTitle,
      body: res.feedbackBody,
      workedSolution: q.workedSolution,
    });
    await onRecordConceptAttempt(q.conceptId, worldId, levelId, difficulty, res.isCorrect);

    const allSolved = questions.every((item) => nextRes[item.id] === true);
    if (allSolved) {
      await persist('completed', nextRes, nextAns, stepIdx);
      const outcome = await onCompleteActivity({
        completionEventId: `evt-${profileId}-${activityId}-${difficulty}`,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: gameMeta.rewardConceptId,
        activityType: 'mathematical-proof',
        difficulty: difficulty === 'beginner' ? 1 : difficulty === 'intermediate' ? 2 : 3,
        correctAnswers: questions.length,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      if (outcome.ok && outcome.rewards.xpEarned > 0) {
        setCompletionInfo({ xp: outcome.rewards.xpEarned, coins: outcome.rewards.coinsEarned });
      }
    } else {
      await persist('in_progress', nextRes, nextAns, stepIdx);
    }
  };

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
            <Gamepad2 className="h-4 w-4" aria-hidden="true" />
            <span>Stage 11 Practice · 7 Proof Mini-Games</span>
          </p>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">{gameMeta.title}</h2>
          <p className="text-sm text-[var(--text-secondary)]">{gameMeta.subtitle}</p>
        </div>

        <ReadAloudButton
          text={`${gameMeta.title}. ${q.prompt}`}
          enabled={ttsEnabled}
          rate={ttsRate}
          label="Read Proof Prompt"
        />
      </div>

      {/* Mini-game selector */}
      <ExpandableSection
        title={`Switch Mini-Game (${STAGE11_GAMES.length} available)`}
        summary={`Current: ${gameMeta.title}`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {STAGE11_GAMES.map((g) => {
            const active = g.id === selectedGameId;
            const tierDone = activitySessions?.[`mm-11-practice-${g.id}-${difficulty}`]?.status === 'completed';
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setSelectedGameId(g.id);
                  loadSessionFor(g.id, difficulty);
                }}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <p className="text-xs font-bold">
                  {tierDone ? '✓ ' : ''}{g.title}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">{g.subtitle}</p>
              </button>
            );
          })}
        </div>
      </ExpandableSection>

      <DifficultySelectorBar
        difficulty={difficulty}
        onChangeDifficulty={(nextTier) => {
          setDifficulty(nextTier);
          loadSessionFor(selectedGameId, nextTier);
        }}
        stepLabel={`Problem ${stepIdx + 1} of ${questions.length} · ${correctCount}/${questions.length} Solved`}
        onPauseAndSave={async () => {
          await persist('paused');
          setPauseMessage('Proof steps saved cleanly.');
        }}
        pauseStatusMessage={pauseMessage}
      />

      <ProgressBar
        value={Math.round((correctCount / questions.length) * 100)}
        max={100}
        label={`${gameMeta.title} (${difficulty})`}
      />

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
        <p className="text-base font-semibold text-[var(--text-primary)]">{q.prompt}</p>

        <ProofQuestionBody
          question={q}
          currentAnswer={currentAnswer}
          isFullAdventure={isFullAdventure}
          onChangeAnswer={(val) => {
            setAnswers((prev) => ({ ...prev, [q.id]: val }));
            setFeedback(null);
          }}
          onSubmitAnswer={(override) => void handleSubmit(override)}
        />

        <div className="flex flex-wrap items-center gap-3">
          {q.inputMode !== 'two-column-builder' ? (
            <Button variant="primary" size="sm" onClick={() => void handleSubmit()}>
              Check Answer
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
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
          <Button
            variant="ghost"
            size="sm"
            disabled={stepIdx >= questions.length - 1}
            onClick={() => {
              setStepIdx((i) => Math.min(questions.length - 1, i + 1));
              setFeedback(null);
              setShowWorkedSolution(false);
            }}
          >
            <span>Next</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setAnswers({});
              setResults({});
              setFeedback(null);
              setShowWorkedSolution(false);
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Set</span>
          </Button>
        </div>

        <HintFeedbackPanel
          hints={q.hints}
          hintsRevealed={hints[q.id] ?? 0}
          onRevealNextHint={() =>
            setHints((prev) => ({ ...prev, [q.id]: Math.min(3, (prev[q.id] ?? 0) + 1) }))
          }
          feedback={feedback}
          showWorkedSolution={showWorkedSolution}
          onToggleWorkedSolution={() => setShowWorkedSolution((v) => !v)}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
        />
      </div>

      {correctCount === questions.length ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              Completed {gameMeta.title} ({difficulty})!
              {completionInfo ? ` +${completionInfo.xp} XP · +${completionInfo.coins} Coins` : ''}
            </span>
          </div>
          <Button variant="primary" size="sm" onClick={onGoToChallenge}>
            <span>Go to Stage 11 Challenge</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </Card>
  );
};
