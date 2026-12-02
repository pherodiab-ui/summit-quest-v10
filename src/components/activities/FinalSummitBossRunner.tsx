import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, PauseCircle, RotateCcw, Trophy } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  STAGE_BOSS_ENCOUNTERS,
  SUMMIT_CHAPTERS,
  getSummitChapterRounds,
  validateUnifiedBossRound,
} from '../../constants/bossContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  DifficultyTier,
  GeometryConceptId,
  SkillMasteryRecord,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { BossGuardianCrest } from './BossGuardianCrest';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { SummitCompletionCertificate } from './SummitCompletionCertificate';
import { UnifiedBossRoundBody } from './UnifiedBossRoundBody';

export interface FinalSummitBossRunnerProps {
  profileId: string;
  studentNickname?: string;
  skillMastery?: SkillMasteryRecord[];
  worldId: WorldId;
  levelId: string;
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

const ACTIVITY_ID = 'mm-12-boss';
const PASS_THRESHOLD = 75;

export const FinalSummitBossRunner: React.FC<FinalSummitBossRunnerProps> = ({
  profileId,
  studentNickname = 'Explorer',
  skillMastery = [],
  worldId,
  levelId,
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
  const boss = STAGE_BOSS_ENCOUNTERS['mm-12-summit-boss'];
  const rounds = useMemo(() => getSummitChapterRounds(), []);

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
    completedAt: string;
  } | null>(
    isLevelAlreadyCompleted && existingSession?.status === 'completed'
      ? {
          passed: true,
          scorePercent: Math.round(
            (rounds.filter((r) => existingSession.resultsByStep[r.id] === true).length /
              rounds.length) *
              100
          ) || 100,
          xp: 0,
          coins: 0,
          completedAt: existingSession.updatedAt,
        }
      : null
  );

  const round = rounds[Math.min(stepIdx, rounds.length - 1)];
  const activeChapter =
    SUMMIT_CHAPTERS.find((c) => c.id === round.chapterId) ?? SUMMIT_CHAPTERS[0];
  const currentAnswer = answers[round.id] ?? '';
  const correctCount = rounds.filter((r) => results[r.id] === true).length;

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
      stageType: 'boss-battle',
      currentStepIndex: nextIdx,
      difficulty: 'advanced',
      questionIds: rounds.map((r) => r.id),
      selectedAnswers: nextAns,
      resultsByStep: nextRes,
      hintTiersUsed: hints,
      attemptsByStep: attempts,
      customState: { activeChapterId: activeChapter.id },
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

  const handleFinishSummit = async () => {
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
    const nowIso = new Date().toISOString();
    setResults(finalRes);

    await persist(passed ? 'completed' : 'in_progress', finalRes, answers, stepIdx);
    const outcome = await onCompleteActivity(
      {
        completionEventId: eventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'summit-synthesis',
        activityType: 'boss-battle',
        difficulty: 5,
        correctAnswers: finalCorrect,
        incorrectAnswers: rounds.length - finalCorrect,
        attempts: 1,
        status: passed ? 'completed' : 'attempted',
        completedAt: nowIso,
      },
      { completesLevel: passed }
    );

    setSummary({
      passed,
      scorePercent,
      xp: outcome.rewards.xpEarned,
      coins: outcome.rewards.coinsEarned,
      completedAt: nowIso,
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
    <div className="space-y-6">
      <Card padding="lg" variant="learning" className="space-y-6">
        <div
          className={`flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[var(--border-subtle)] p-4 sm:p-5 ${
            calmFocusMode || !isFullAdventure ? 'bg-[var(--bg-surface)]' : 'sq-adventure-surface'
          }`}
        >
          <div className="flex items-start gap-4">
            <BossGuardianCrest crestKind="summit" bossName={boss.bossName} />
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-primary)]">
                <Trophy className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
                <span>Stage 12 Final Capstone · 6 Cumulative Chapters · Untimed</span>
              </p>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {boss.bossName} — {boss.guardianTitle}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {isFullAdventure && !calmFocusMode ? boss.introNarrative : boss.subtitle}
              </p>
            </div>
          </div>

          <ReadAloudButton
            text={`${activeChapter.title}. Checkpoint ${stepIdx + 1} of ${rounds.length}. ${round.question.prompt}`}
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Summit Checkpoint"
          />
        </div>

        {/* Save/Pause Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
            {activeChapter.title} · Checkpoint {stepIdx + 1} of {rounds.length} · {correctCount}/{rounds.length} Solved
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
                setPauseMessage('Summit progress saved cleanly—resume anytime!');
              }}
            >
              <PauseCircle className="h-4 w-4" aria-hidden="true" />
              <span>Pause &amp; Save</span>
            </Button>
          </div>
        </div>

        {/* 6-Chapter Navigator */}
        <ExpandableSection
          title="Summit Chapters (6 Chapters)"
          summary={activeChapter.title}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {SUMMIT_CHAPTERS.map((ch, cIdx) => {
              const chapterRounds = rounds.filter((r) => r.chapterId === ch.id);
              const chCleared = chapterRounds.every((r) => results[r.id] === true);
              const isCurrent = ch.id === activeChapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => {
                    const firstRoundIdx = rounds.findIndex((r) => r.chapterId === ch.id);
                    if (firstRoundIdx >= 0) {
                      setStepIdx(firstRoundIdx);
                      setFeedback(null);
                    }
                  }}
                  className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-2xs ring-1 ring-[var(--accent-primary)]/30'
                      : chCleared
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="block font-mono-tabular text-[11px] font-bold">
                    {chCleared ? '✓ ' : isCurrent ? '▶ ' : '○ '}Ch. {cIdx + 1}
                  </span>
                  <span className="block text-[11px] truncate opacity-85">
                    {ch.title.replace(/^Chapter \d+:\s*/i, '')}
                  </span>
                </button>
              );
            })}
          </div>
        </ExpandableSection>

        <ProgressBar
          value={Math.round((correctCount / rounds.length) * 100)}
          max={100}
          label={`Math Mountain Summit Capstone (${PASS_THRESHOLD}% Pass Threshold)`}
        />

        {summary ? (
          <div
            className={`rounded-xl border p-5 space-y-3 ${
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
                  : `Scored ${summary.scorePercent}% (${PASS_THRESHOLD}% unlocks your Summit Certificate)`}
              </span>
            </div>
            {summary.xp > 0 ? (
              <p className="font-mono-tabular text-sm font-semibold text-[var(--accent-primary)]">
                +{summary.xp} XP · +{summary.coins} Coins Summit Reward Earned!
              </p>
            ) : null}
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" size="sm" onClick={handleRestart}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Replay Summit Assessment</span>
              </Button>
              {!summary.passed ? (
                <Button variant="primary" size="sm" onClick={onReturnToWorldMap}>
                  Return to Math Mountain Map
                </Button>
              ) : null}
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
                  Check Checkpoint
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
                  <span>Next Checkpoint</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button variant="primary" size="sm" onClick={() => void handleFinishSummit()}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Complete Math Mountain Summit</span>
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

      {summary?.passed ? (
        <SummitCompletionCertificate
          studentNickname={studentNickname}
          completionDateIso={summary.completedAt}
          scorePercent={summary.scorePercent}
          skillMastery={skillMastery}
          onReturnToWorldMap={onReturnToWorldMap}
        />
      ) : null}
    </div>
  );
};
