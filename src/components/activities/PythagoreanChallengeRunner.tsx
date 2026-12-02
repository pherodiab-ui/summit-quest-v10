import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { validatePythagoreanQuestionAnswer } from '../../algorithms/pythagoreanMath';
import { generateStage9ChallengeQuestions } from '../../algorithms/pythagoreanQuestionGenerator';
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
import { PythagoreanQuestionBody } from './PythagoreanQuestionBody';

export interface PythagoreanChallengeRunnerProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  isLevelAlreadyCompleted: boolean;
  existingSession?: ActivitySessionRecord;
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
  onReturnToWorldMap: () => void;
  isFullAdventure?: boolean;
}

const ACTIVITY_ID = 'mm-09-challenge';
const PASS_THRESHOLD = 70;

export const PythagoreanChallengeRunner: React.FC<PythagoreanChallengeRunnerProps> = ({
  profileId,
  worldId,
  levelId,
  isLevelAlreadyCompleted,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onReturnToWorldMap,
  isFullAdventure: _isFullAdventure = false,
}) => {
  const [difficulty, setDifficulty] = useState<DifficultyTier>(
    existingSession?.difficulty ?? 'beginner'
  );
  const questions = useMemo(() => generateStage9ChallengeQuestions(difficulty), [difficulty]);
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
    const res = validatePythagoreanQuestionAnswer(q, currentAnswer);
    if (!res.validInput) {
      setFeedback({ isCorrect: false, title: res.feedbackTitle, body: res.feedbackBody });
      return;
    }
    const nextRes = { ...results, [q.id]: res.correct };
    const nextAttempts = { ...attempts, [q.id]: (attempts[q.id] ?? 0) + 1 };
    setResults(nextRes);
    setAttempts(nextAttempts);
    setFeedback({
      isCorrect: res.correct,
      title: res.feedbackTitle,
      body: res.feedbackBody,
      workedSolution: q.workedSolution,
    });
    await onRecordConceptAttempt(q.conceptId, worldId, levelId, difficulty, res.correct);
    await persist('in_progress', nextRes, stepIdx);
  };

  const handleFinishChallenge = async () => {
    const nextRes = { ...results };
    for (const item of questions) {
      if (typeof nextRes[item.id] !== 'boolean') {
        const evalRes = validatePythagoreanQuestionAnswer(item, answers[item.id] ?? '');
        nextRes[item.id] = evalRes.validInput && evalRes.correct;
      }
    }
    setResults(nextRes);

    const finalCorrect = questions.filter((item) => nextRes[item.id]).length;
    const scorePercent = Math.round((finalCorrect / questions.length) * 100);
    const passed = scorePercent >= PASS_THRESHOLD;
    const totalAttempts = Math.max(
      questions.length,
      Object.values(attempts).reduce((s, v) => s + v, 0)
    );

    await persist(passed ? 'completed' : 'in_progress', nextRes, stepIdx);
    const outcome = await onCompleteActivity(
      {
        completionEventId: eventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'pythagorean-theorem',
        activityType: 'geometry-problem',
        difficulty: difficulty === 'beginner' ? 1 : difficulty === 'intermediate' ? 2 : 3,
        correctAnswers: finalCorrect,
        incorrectAnswers: questions.length - finalCorrect,
        attempts: totalAttempts,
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

  const handleReset = async (nextTier: DifficultyTier = difficulty) => {
    setDifficulty(nextTier);
    setStepIdx(0);
    setAnswers({});
    setResults({});
    setHints({});
    setAttempts({});
    setSummary(null);
    setFeedback(null);
    setShowWorkedSolution(false);
    setPauseMessage(null);
    setEventId(`evt-${profileId}-${ACTIVITY_ID}-${nextTier}-${Date.now()}`);
  };

  return (
    <div className="space-y-6">
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Stage 09 Challenge: Pythagorean Assessment
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Pass at {PASS_THRESHOLD}%+ to master Stage 09 and unlock Stage 10 Quadrilaterals.
                {isLevelAlreadyCompleted ? ' (Stage completed — replay anytime!)' : ''}
              </p>
            </div>
          </div>
        </div>

        <DifficultySelectorBar
          difficulty={difficulty}
          stepLabel={`Stage 9 Challenge · ${difficulty}`}
          onChangeDifficulty={(tier) => handleReset(tier)}
          pauseStatusMessage={pauseMessage}
          onPauseAndSave={async () => {
            await persist('paused');
            setPauseMessage('Challenge paused & saved locally.');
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
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center gap-3">
            <Award className={`h-8 w-8 ${summary.passed ? 'text-emerald-600' : 'text-amber-600'}`} />
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">
                {summary.passed
                  ? `Stage 09 Mastered! Score: ${summary.scorePercent}%`
                  : `Keep Practicing — Score: ${summary.scorePercent}%`}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {summary.passed
                  ? `Stage 10 (Quadrilaterals) is now unlocked! ${
                      summary.xp > 0 ? `Earned +${summary.xp} XP and +${summary.coins} Coins.` : ''
                    }`
                  : `Reach ${PASS_THRESHOLD}% or higher to unlock Stage 10. Use hints or try again calmly.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="primary" size="md" onClick={onReturnToWorldMap}>
              Return to Math Mountain Map
            </Button>
            <Button variant="secondary" size="md" onClick={() => handleReset(difficulty)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retry Challenge</span>
            </Button>
          </div>
        </Card>
      ) : (
        <Card padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[var(--text-secondary)]">
              Question {stepIdx + 1} of {questions.length}
            </span>
            <ReadAloudButton
              text={q.prompt}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Question"
            />
          </div>

          <p className="text-base font-medium text-[var(--text-primary)]">{q.prompt}</p>

          <PythagoreanQuestionBody
            question={q}
            value={currentAnswer}
            reducedMotion={reducedMotion}
            onChange={(val) => {
              setAnswers((prev) => ({ ...prev, [q.id]: val }));
              setFeedback(null);
            }}
          />

          <HintFeedbackPanel
            hints={q.hints}
            hintsRevealed={hints[q.id] ?? 0}
            onRevealNextHint={async () => {
              const nextTier = Math.min(3, (hints[q.id] ?? 0) + 1);
              const nextHints = { ...hints, [q.id]: nextTier };
              setHints(nextHints);
              await persist('in_progress', results, stepIdx);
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
              <Button variant="primary" size="md" onClick={handleCheckProblem}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Check Problem</span>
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
                <span>Next Question</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button variant="primary" size="md" onClick={handleFinishChallenge}>
                Submit Challenge ({checkedCount}/{questions.length} checked)
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
