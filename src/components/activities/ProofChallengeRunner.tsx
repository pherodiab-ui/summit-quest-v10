import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { validateProofQuestionAnswer } from '../../algorithms/proofEngine';
import { generateStage11ChallengeQuestions } from '../../algorithms/proofQuestionGenerator';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  DifficultyTier,
  GeometryConceptId,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { ProofQuestionBody } from './ProofQuestionBody';

export interface ProofChallengeRunnerProps {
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

const ACTIVITY_ID = 'mm-11-challenge';
const PASS_THRESHOLD = 70;

export const ProofChallengeRunner: React.FC<ProofChallengeRunnerProps> = ({
  profileId,
  worldId,
  levelId,
  isLevelAlreadyCompleted,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion: _reducedMotion = false,
  isFullAdventure = false,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onReturnToWorldMap,
}) => {
  const [difficulty, setDifficulty] = useState<DifficultyTier>(
    existingSession?.difficulty ?? 'beginner'
  );
  const questions = useMemo(() => generateStage11ChallengeQuestions(difficulty), [difficulty]);
  const [stepIdx, setStepIdx] = useState<number>(existingSession?.currentStepIndex ?? 0);
  const [answers, setAnswers] = useState<Record<string, string>>(existingSession?.selectedAnswers ?? {});
  const [results, setResults] = useState<Record<string, boolean>>(existingSession?.resultsByStep ?? {});
  const [hints, setHints] = useState<Record<string, number>>(existingSession?.hintTiersUsed ?? {});
  const [attempts, setAttempts] = useState<Record<string, number>>(existingSession?.attemptsByStep ?? {});
  const [showWorkedSolution, setShowWorkedSolution] = useState<boolean>(false);
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(null);
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [eventId, setEventId] = useState<string>(
    existingSession?.completionEventId ?? `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}`
  );
  const [summary, setSummary] = useState<{
    passed: boolean;
    scorePercent: number;
    xp: number;
    coins: number;
  } | null>(null);

  const q = questions[Math.min(stepIdx, questions.length - 1)];
  const currentAnswer = answers[q.id] ?? '';
  const checkedCount = questions.filter((item) => typeof results[item.id] === 'boolean').length;
  const correctCount = questions.filter((item) => results[item.id] === true).length;

  const persist = async (
    nextStatus: ActivitySessionRecord['status'] = 'in_progress',
    nextRes = results,
    nextAns = answers,
    nextIdx = stepIdx
  ) => {
    await onSaveSession({
      compositeId: `${profileId}::${ACTIVITY_ID}`,
      profileId,
      activityId: ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'challenge',
      currentStepIndex: nextIdx,
      difficulty,
      questionIds: questions.map((item) => item.id),
      selectedAnswers: nextAns,
      resultsByStep: nextRes,
      hintTiersUsed: hints,
      attemptsByStep: attempts,
      completionEventId: eventId,
      activityType: 'mathematical-proof',
      status: nextStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCheckStep = async (overrideAnswer?: string) => {
    const submitted = overrideAnswer ?? currentAnswer;
    const nextAns = overrideAnswer !== undefined ? { ...answers, [q.id]: submitted } : answers;
    if (overrideAnswer !== undefined) setAnswers(nextAns);

    const res = validateProofQuestionAnswer(q, submitted);
    const nextRes = { ...results, [q.id]: res.isCorrect };
    setAttempts((prev) => ({ ...prev, [q.id]: (prev[q.id] ?? 0) + 1 }));
    setResults(nextRes);
    setFeedback({
      isCorrect: res.isCorrect,
      title: res.feedbackTitle,
      body: res.feedbackBody,
      workedSolution: q.workedSolution,
    });
    await onRecordConceptAttempt(q.conceptId, worldId, levelId, difficulty, res.isCorrect);
    await persist('in_progress', nextRes, nextAns, stepIdx);
  };

  const handleFinishChallenge = async () => {
    const finalResults = { ...results };
    for (const item of questions) {
      if (typeof finalResults[item.id] !== 'boolean') {
        const res = validateProofQuestionAnswer(item, answers[item.id] ?? '');
        finalResults[item.id] = res.isCorrect;
      }
    }
    const finalCorrect = questions.filter((item) => finalResults[item.id] === true).length;
    const scorePercent = Math.round((finalCorrect / questions.length) * 100);
    const passed = scorePercent >= PASS_THRESHOLD;
    setResults(finalResults);

    await persist(passed ? 'completed' : 'in_progress', finalResults, answers, stepIdx);
    const outcome = await onCompleteActivity(
      {
        completionEventId: eventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'proof-structure',
        activityType: 'mathematical-proof',
        difficulty: difficulty === 'beginner' ? 2 : difficulty === 'intermediate' ? 3 : 4,
        correctAnswers: finalCorrect,
        incorrectAnswers: questions.length - finalCorrect,
        attempts: 1,
        status: passed ? 'completed' : 'attempted',
        completedAt: new Date().toISOString(),
      },
      { completesLevel: passed }
    );
    setSummary({
      passed,
      scorePercent,
      xp: outcome.rewards.xpEarned,
      coins: outcome.rewards.coinsEarned,
    });
  };

  const handleRestart = () => {
    setStepIdx(0);
    setAnswers({});
    setResults({});
    setFeedback(null);
    setSummary(null);
    setEventId(`evt-${profileId}-${ACTIVITY_ID}-${Date.now()}`);
  };

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Stage 11 Challenge · Mathematical Proofs</span>
          </p>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            Hall of Mathematical Proofs Mastery Check
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Score {PASS_THRESHOLD}%+ across reason matching, missing steps, flaw detection, and two-column proofs to unlock Stage 12 Summit!
          </p>
        </div>

        <ReadAloudButton
          text={`Stage 11 Proof Challenge. Question ${stepIdx + 1} of ${questions.length}. ${q.prompt}`}
          enabled={ttsEnabled}
          rate={ttsRate}
          label="Read Challenge"
        />
      </div>

      <DifficultySelectorBar
        difficulty={difficulty}
        onChangeDifficulty={(tier) => {
          setDifficulty(tier);
          handleRestart();
        }}
        stepLabel={`Challenge ${stepIdx + 1} of ${questions.length} · ${correctCount}/${questions.length} Correct`}
        onPauseAndSave={async () => {
          await persist('paused');
          setPauseMessage('Challenge progress saved.');
        }}
        pauseStatusMessage={pauseMessage}
      />

      <ProgressBar
        value={Math.round((checkedCount / questions.length) * 100)}
        max={100}
        label={isLevelAlreadyCompleted ? 'Stage 11 Already Completed (Practice Replay)' : 'Challenge Progress'}
      />

      {summary ? (
        <div
          className={`rounded-xl border p-5 space-y-4 ${
            summary.passed
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
              : 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30'
          }`}
        >
          <div className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <Award className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              {summary.passed
                ? `Stage 11 Passed with ${summary.scorePercent}%! Stage 12 Summit Unlocked!`
                : `Scored ${summary.scorePercent}% (${PASS_THRESHOLD}% needed to unlock Stage 12)`}
            </span>
          </div>
          {summary.xp > 0 ? (
            <p className="font-mono-tabular text-sm font-semibold text-[var(--accent-primary)]">
              +{summary.xp} XP · +{summary.coins} Coins Earned
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" size="sm" onClick={onReturnToWorldMap}>
              Return to Math Mountain Map
            </Button>
            <Button variant="secondary" size="sm" onClick={handleRestart}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retry Challenge</span>
            </Button>
          </div>
        </div>
      ) : (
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
            onSubmitAnswer={(override) => void handleCheckStep(override)}
          />

          <div className="flex flex-wrap items-center gap-3">
            {q.inputMode !== 'two-column-builder' ? (
              <Button variant="primary" size="sm" onClick={() => void handleCheckStep()}>
                Check Question
              </Button>
            ) : null}
            <Button
              variant="ghost"
              size="sm"
              disabled={stepIdx === 0}
              onClick={() => {
                setStepIdx((i) => Math.max(0, i - 1));
                setFeedback(null);
              }}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </Button>
            {stepIdx < questions.length - 1 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setStepIdx((i) => Math.min(questions.length - 1, i + 1));
                  setFeedback(null);
                }}
              >
                <span>Next Question</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={() => void handleFinishChallenge()}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Submit Stage 11 Challenge</span>
              </Button>
            )}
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
      )}
    </Card>
  );
};
