import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, PauseCircle, RotateCcw, Shield } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  STAGE_BOSS_ENCOUNTERS,
  getBossRoundsForStage,
  validateUnifiedBossRound,
} from '../../constants/bossContent';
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
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { BossGuardianCrest } from './BossGuardianCrest';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { UnifiedBossRoundBody } from './UnifiedBossRoundBody';

export interface BossBattleRunnerProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  prefix: string;
  isLevelAlreadyCompleted: boolean;
  existingSession?: ActivitySessionRecord;
  ttsEnabled: boolean;
  ttsRate: number;
  reducedMotion?: boolean;
  calmFocusMode?: boolean;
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

const PASS_THRESHOLD = 75;

export const BossBattleRunner: React.FC<BossBattleRunnerProps> = ({
  profileId,
  worldId,
  levelId,
  prefix,
  isLevelAlreadyCompleted,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion = false,
  calmFocusMode = false,
  isFullAdventure = false,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onReturnToWorldMap,
}) => {
  const activityId = `${prefix}-boss`;
  const boss = STAGE_BOSS_ENCOUNTERS[levelId] ?? STAGE_BOSS_ENCOUNTERS['mm-01-angles'];
  const rounds = useMemo(() => getBossRoundsForStage(levelId), [levelId]);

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
    existingSession?.completionEventId ?? `evt-${profileId}-${activityId}-${Date.now()}`
  );
  const [summary, setSummary] = useState<{
    passed: boolean;
    scorePercent: number;
    xp: number;
    coins: number;
  } | null>(null);

  const round = rounds[Math.min(stepIdx, rounds.length - 1)];
  const currentAnswer = answers[round.id] ?? '';
  const correctCount = rounds.filter((r) => results[r.id] === true).length;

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
      stageType: 'boss-battle',
      currentStepIndex: nextIdx,
      difficulty: 'advanced',
      questionIds: rounds.map((r) => r.id),
      selectedAnswers: nextAns,
      resultsByStep: nextRes,
      hintTiersUsed: hints,
      attemptsByStep: attempts,
      completionEventId: eventId,
      activityType: 'boss-battle',
      status: nextStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCheckRound = async (overrideAnswer?: string) => {
    const submitted = overrideAnswer ?? currentAnswer;
    const nextAns = overrideAnswer !== undefined ? { ...answers, [round.id]: submitted } : answers;
    if (overrideAnswer !== undefined) setAnswers(nextAns);

    const res = validateUnifiedBossRound(round, submitted);
    const nextRes = { ...results, [round.id]: res.isCorrect };
    setAttempts((prev) => ({ ...prev, [round.id]: (prev[round.id] ?? 0) + 1 }));
    setResults(nextRes);
    setFeedback({
      isCorrect: res.isCorrect,
      title: res.feedbackTitle,
      body: res.feedbackBody,
      workedSolution: res.workedSolution,
    });
    await onRecordConceptAttempt(round.conceptId, worldId, levelId, 'advanced', res.isCorrect);
    await persist('in_progress', nextRes, nextAns, stepIdx);
  };

  const handleFinishBoss = async () => {
    const finalRes = { ...results };
    for (const r of rounds) {
      if (typeof finalRes[r.id] !== 'boolean') {
        const res = validateUnifiedBossRound(r, answers[r.id] ?? '');
        finalRes[r.id] = res.isCorrect;
      }
    }
    const finalCorrect = rounds.filter((r) => finalRes[r.id] === true).length;
    const scorePercent = Math.round((finalCorrect / rounds.length) * 100);
    const passed = scorePercent >= PASS_THRESHOLD;
    setResults(finalRes);

    await persist(passed ? 'completed' : 'in_progress', finalRes, answers, stepIdx);
    // Stage 01-11 Boss Battles pass completesLevel: false so Challenges remain the stage gatekeeper
    const outcome = await onCompleteActivity(
      {
        completionEventId: eventId,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: round.conceptId,
        activityType: 'boss-battle',
        difficulty: 4,
        correctAnswers: finalCorrect,
        incorrectAnswers: rounds.length - finalCorrect,
        attempts: 1,
        status: passed ? 'completed' : 'attempted',
        completedAt: new Date().toISOString(),
      },
      { completesLevel: false }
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
    setEventId(`evt-${profileId}-${activityId}-${Date.now()}`);
  };

  return (
    <Card padding="lg" variant="learning" className="space-y-6">
      {/* Calm Guardian Encounter Header */}
      <div
        className={`flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[var(--border-subtle)] p-4 sm:p-5 ${
          calmFocusMode || !isFullAdventure ? 'bg-[var(--bg-surface)]' : 'sq-adventure-surface'
        }`}
      >
        <div className="flex items-start gap-4">
          <BossGuardianCrest crestKind={boss.crestKind} bossName={boss.bossName} />
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-primary)]">
              <Shield className="h-4 w-4" aria-hidden="true" />
              <span>
                Stage {String(boss.stageNumber).padStart(2, '0')} Guardian Encounter · Untimed &amp; Calm
              </span>
            </p>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {boss.bossName} — {boss.guardianTitle}
            </h2>
            {isFullAdventure && !calmFocusMode ? (
              <p className="text-sm text-[var(--text-secondary)]">{boss.introNarrative}</p>
            ) : (
              <p className="text-sm text-[var(--text-secondary)]">{boss.subtitle}</p>
            )}
          </div>
        </div>

        <ReadAloudButton
          text={`${boss.bossName}. ${boss.subtitle}. Round ${stepIdx + 1} of ${rounds.length}. ${round.question.prompt}`}
          enabled={ttsEnabled}
          rate={ttsRate}
          label="Read Boss Round"
        />
      </div>

      {/* Round Navigation Bar + Expandable Round Jumper */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 px-4 py-3">
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
            Round {stepIdx + 1} / {rounds.length} · {correctCount}/{rounds.length} Cleared
          </span>
          <div className="flex items-center gap-2">
            {pauseMessage ? (
              <span role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                {pauseMessage}
              </span>
            ) : null}
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                await persist('paused');
                setPauseMessage('Boss progress saved cleanly.');
              }}
            >
              <PauseCircle className="h-4 w-4" aria-hidden="true" />
              <span>Pause &amp; Save</span>
            </Button>
          </div>
        </div>

        <ExpandableSection
          title="Jump to Round"
          summary={`Round ${stepIdx + 1} of ${rounds.length}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Boss encounter rounds">
            {rounds.map((r, rIdx) => {
              const cleared = results[r.id] === true;
              const active = rIdx === stepIdx;
              return (
                <button
                  key={r.id}
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  aria-label={`Round ${rIdx + 1}${cleared ? ', cleared' : ''}`}
                  onClick={() => {
                    setStepIdx(rIdx);
                    setFeedback(null);
                    setShowWorkedSolution(false);
                  }}
                  className={`min-h-[36px] min-w-[40px] rounded-lg border px-2 text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]/30'
                      : cleared
                      ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {cleared ? `✓${rIdx + 1}` : rIdx + 1}
                </button>
              );
            })}
          </div>
        </ExpandableSection>
      </div>

      {isFullAdventure && !isLevelAlreadyCompleted ? (
        <p className="text-xs text-[var(--text-muted)] -mt-2">
          Optional Guardian Challenge — completing the main Stage Challenge advances the trail.
        </p>
      ) : null}

      <ProgressBar
        value={Math.round((correctCount / rounds.length) * 100)}
        max={100}
        label={`${boss.bossName} Victory Progress (Pass >= ${PASS_THRESHOLD}%)`}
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
                ? `${boss.victoryMessage} (${summary.scorePercent}%)`
                : `Scored ${summary.scorePercent}% (${PASS_THRESHOLD}% clears ${boss.bossName})`}
            </span>
          </div>
          {summary.xp > 0 ? (
            <p className="font-mono-tabular text-sm font-semibold text-[var(--accent-primary)]">
              +{summary.xp} XP · +{summary.coins} Coins Boss Bonus Earned!
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" size="sm" onClick={onReturnToWorldMap}>
              Return to Math Mountain Map
            </Button>
            <Button variant="secondary" size="sm" onClick={handleRestart}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Replay Boss Encounter</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
          <p className="text-base font-semibold text-[var(--text-primary)]">
            {round.question.prompt}
          </p>

          <UnifiedBossRoundBody
            round={round}
            currentAnswer={currentAnswer}
            onChangeAnswer={(val) => {
              setAnswers((prev) => ({ ...prev, [round.id]: val }));
              setFeedback(null);
            }}
            onSubmitAnswer={(override) => void handleCheckRound(override)}
            reducedMotion={reducedMotion}
          />

          <div className="flex flex-wrap items-center gap-3">
            {!(round.kind === 'stage-11' && round.question.inputMode === 'two-column-builder') ? (
              <Button variant="primary" size="sm" onClick={() => void handleCheckRound()}>
                Verify Round Answer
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
              <span>Previous Round</span>
            </Button>
            {stepIdx < rounds.length - 1 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setStepIdx((i) => Math.min(rounds.length - 1, i + 1));
                  setFeedback(null);
                  setShowWorkedSolution(false);
                }}
              >
                <span>Next Round</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={() => void handleFinishBoss()}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Complete Boss Battle</span>
              </Button>
            )}
          </div>

          <HintFeedbackPanel
            hints={round.question.hints}
            hintsRevealed={hints[round.id] ?? 0}
            onRevealNextHint={() =>
              setHints((prev) => ({ ...prev, [round.id]: Math.min(3, (prev[round.id] ?? 0) + 1) }))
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
