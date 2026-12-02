import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { validateSimilarityQuestionAnswer } from '../../algorithms/similarityMath';
import { generateStage8ChallengeQuestions } from '../../algorithms/similarityQuestionGenerator';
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
import { SimilarityQuestionBody } from './SimilarityQuestionBody';

export interface SimilarityChallengeRunnerProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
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

const ACTIVITY_ID = 'mm-08-challenge';
const PASS_THRESHOLD = 70;

export const SimilarityChallengeRunner: React.FC<SimilarityChallengeRunnerProps> = ({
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
  reducedMotion: _reducedMotion = false,
  isFullAdventure: _isFullAdventure = false,
}) => {
  const [difficulty, setDifficulty] = useState<DifficultyTier>(
    existingSession?.difficulty ?? 'beginner'
  );
  const questions = useMemo(() => generateStage8ChallengeQuestions(difficulty), [difficulty]);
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
    nextRes = results
  ) => {
    await onSaveSession({
      compositeId: `${profileId}::${ACTIVITY_ID}`,
      profileId,
      activityId: ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'challenge',
      currentStepIndex: stepIdx,
      difficulty,
      questionIds: questions.map((item) => item.id),
      selectedAnswers: answers,
      resultsByStep: nextRes,
      hintTiersUsed: hints,
      attemptsByStep: attempts,
      completionEventId: eventId,
      activityType: 'geometry-problem',
      status: nextStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCheckProblem = async () => {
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
    await persist('in_progress', nextRes);
  };

  const handleSubmitChallenge = async () => {
    const nextRes = { ...results };
    for (const item of questions) {
      if (typeof nextRes[item.id] !== 'boolean') {
        const evalRes = validateSimilarityQuestionAnswer(item, answers[item.id] ?? '');
        nextRes[item.id] = evalRes.validInput && evalRes.isCorrect;
      }
    }
    setResults(nextRes);

    const finalCorrect = questions.filter((item) => nextRes[item.id]).length;
    const scorePercent = Math.round((finalCorrect / questions.length) * 100);
    const passed = scorePercent >= PASS_THRESHOLD;

    await persist(passed ? 'completed' : 'in_progress', nextRes);
    const outcome = await onCompleteActivity(
      {
        completionEventId: eventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'similarity-reasoning',
        activityType: 'geometry-problem',
        difficulty: difficulty === 'beginner' ? 1 : difficulty === 'intermediate' ? 2 : 3,
        correctAnswers: finalCorrect,
        incorrectAnswers: questions.length - finalCorrect,
        attempts: Math.max(
          questions.length,
          Object.values(attempts).reduce((s, n) => s + n, 0)
        ),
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

  return (
    <div className="space-y-6">
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Stage 08 Challenge — Similarity Plateau Assessment
            </h2>
          </div>
          <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
            Untimed · ≥ {PASS_THRESHOLD}% Unlocks Stage 09 (Pythagorean Spire)
          </span>
        </div>

        <DifficultySelectorBar
          difficulty={difficulty}
          stepLabel={`Stage 8 Challenge · ${difficulty}`}
          onChangeDifficulty={(tier) => {
            setDifficulty(tier);
            setStepIdx(0);
            setAnswers({});
            setResults({});
            setHints({});
            setAttempts({});
            setSummary(null);
            setFeedback({ status: 'idle', title: '', body: '' });
            setEventId(`evt-${profileId}-${ACTIVITY_ID}-${tier}-${Date.now()}`);
          }}
        />

        <ProgressBar
          value={checkedCount}
          max={questions.length}
          label="Challenge Progress"
          valueLabel={`${correctCount} correct · ${checkedCount}/${questions.length} checked`}
        />
      </Card>

      {summary ? (
        <Card
          padding="lg"
          className={`space-y-4 ${
            summary.passed
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-amber-500/40 bg-amber-500/10'
          }`}
        >
          <div className="flex items-center gap-2">
            {summary.passed ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden="true" />
            ) : (
              <Award className="h-6 w-6 text-amber-600" aria-hidden="true" />
            )}
            <h3 className="text-xl font-bold text-[var(--text-primary)]">
              {summary.passed
                ? `Stage 08 Passed (${summary.scorePercent}%) — Stage 09 Unlocked!`
                : `Score: ${summary.scorePercent}% — Review & Retry (No XP Deducted)`}
            </h3>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            {summary.passed
              ? isLevelAlreadyCompleted
                ? `Great revisit! Earned +${summary.xp} XP & +${summary.coins} Coins.`
                : `Congratulations! Stage 09 (Pythagorean Spire) is now unlocked on Math Mountain. Earned +${summary.xp} XP & +${summary.coins} Coins.`
              : 'At least 70% unlocks Stage 09. Use hints or review Practice anytime and try again.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={onReturnToWorldMap}>
              Return to Math Mountain
            </Button>
            {!summary.passed ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setSummary(null);
                  setEventId(`evt-${profileId}-${ACTIVITY_ID}-${difficulty}-${Date.now()}`);
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Retry Assessment</span>
              </Button>
            ) : null}
          </div>
        </Card>
      ) : null}

      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono-tabular text-[var(--text-muted)]">
              Challenge Question {stepIdx + 1} of {questions.length}
            </p>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">{q.prompt}</h3>
          </div>
          <ReadAloudButton text={q.prompt} enabled={ttsEnabled} rate={ttsRate} label="Read Question" />
        </div>

        <SimilarityQuestionBody
          question={q}
          value={currentAnswer}
          onChange={(nextVal) => setAnswers((prev) => ({ ...prev, [q.id]: nextVal }))}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={() => void handleCheckProblem()}>
            Check Problem
          </Button>
          <Button variant="primary" onClick={() => void handleSubmitChallenge()}>
            Submit Stage 8 Challenge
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
            <span>Next Question</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
};
