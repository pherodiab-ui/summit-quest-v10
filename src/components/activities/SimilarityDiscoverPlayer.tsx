import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { validateSimilarityQuestionAnswer } from '../../algorithms/similarityMath';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { SIMILARITY_DISCOVER_LESSONS } from '../../constants/similarityContent';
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
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { SvgSimilarityDiagram } from './SvgSimilarityDiagram';

export interface SimilarityDiscoverPlayerProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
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
  onGoToExplore: () => void;
  reducedMotion?: boolean;
  isFullAdventure?: boolean;
}

const ACTIVITY_ID = 'mm-08-discover';

function makeEventId(profileId: string): string {
  return `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const SimilarityDiscoverPlayer: React.FC<SimilarityDiscoverPlayerProps> = ({
  profileId,
  worldId,
  levelId,
  existingSession,
  ttsEnabled,
  ttsRate,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onGoToExplore,
  reducedMotion = false,
  isFullAdventure = false,
}) => {
  const lessons = SIMILARITY_DISCOVER_LESSONS;
  const [currentIndex, setCurrentIndex] = useState<number>(existingSession?.currentStepIndex ?? 0);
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
  const [feedback, setFeedback] = useState<{
    status: 'idle' | 'correct' | 'try-again';
    title: string;
    body: string;
  }>({ status: 'idle', title: '', body: '' });
  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeEventId(profileId)
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [status, setStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [pausedNotice, setPausedNotice] = useState<string | null>(null);
  const [completionBanner, setCompletionBanner] = useState<string | null>(null);

  const activeLesson = lessons[Math.min(currentIndex, lessons.length - 1)];
  const activeQuestion = activeLesson.checkQuestion;
  const stepKey = activeLesson.id;
  const activeAnswer = selectedAnswers[stepKey] ?? '';
  const passedCount = lessons.filter((l) => resultsByStep[l.id]).length;
  const allComplete = passedCount === lessons.length;

  useEffect(() => {
    setFeedback({ status: 'idle', title: '', body: '' });
  }, [currentIndex]);

  const persist = async (
    nextIdx = currentIndex,
    nextAns = selectedAnswers,
    nextRes = resultsByStep,
    nextHints = hintTiersUsed,
    nextAtt = attemptsByStep,
    nextStatus: ActivitySessionRecord['status'] = status
  ) => {
    await onSaveSession({
      compositeId: `${profileId}::${ACTIVITY_ID}`,
      profileId,
      activityId: ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'discover',
      currentStepIndex: nextIdx,
      difficulty: 'beginner',
      questionIds: lessons.map((l) => l.id),
      selectedAnswers: nextAns,
      resultsByStep: nextRes,
      hintTiersUsed: nextHints,
      attemptsByStep: nextAtt,
      completionEventId,
      activityType: 'lesson',
      status: nextStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCheck = async () => {
    const evalRes = validateSimilarityQuestionAnswer(activeQuestion, activeAnswer);
    if (!evalRes.validInput) {
      setFeedback({ status: 'try-again', title: evalRes.feedbackTitle, body: evalRes.feedbackBody });
      return;
    }

    const nextAttempts = { ...attemptsByStep, [stepKey]: (attemptsByStep[stepKey] ?? 0) + 1 };
    const nextResults = { ...resultsByStep, [stepKey]: evalRes.isCorrect };
    setAttemptsByStep(nextAttempts);
    setResultsByStep(nextResults);

    await onRecordConceptAttempt(
      activeLesson.conceptId,
      worldId,
      levelId,
      'beginner',
      evalRes.isCorrect
    );

    setFeedback({
      status: evalRes.isCorrect ? 'correct' : 'try-again',
      title: evalRes.feedbackTitle,
      body: evalRes.feedbackBody,
    });

    const nowAllDone = lessons.every((l) => nextResults[l.id]);
    const nextStatus: ActivitySessionRecord['status'] = nowAllDone ? 'completed' : 'in_progress';
    setStatus(nextStatus);
    await persist(currentIndex, selectedAnswers, nextResults, hintTiersUsed, nextAttempts, nextStatus);

    if (nowAllDone) {
      const outcome = await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: activeLesson.conceptId,
        activityType: 'lesson',
        difficulty: 1,
        correctAnswers: lessons.length,
        incorrectAnswers: 0,
        attempts: Object.values(nextAttempts).reduce((s, n) => s + n, 0),
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setCompletionBanner(
        outcome.duplicateEvent
          ? 'All 10 Triangle Similarity lessons reviewed!'
          : `Stage 8 Discover Complete! Earned +${outcome.rewards.xpEarned} XP & +${outcome.rewards.coinsEarned} Coins.`
      );
    }
  };

  return (
    <div className="space-y-6">
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <BookOpen className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-bold">Stage 08 Discover — Triangle Similarity</h2>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-secondary)]">
            {passedCount} / {lessons.length} Lessons Checked
          </span>
        </div>

        <ProgressBar
          value={passedCount}
          max={lessons.length}
          label="Discover Progress"
          valueLabel={`${passedCount} of ${lessons.length}`}
        />

        <ExpandableSection
          title="Jump to Concept"
          summary={`Lesson ${currentIndex + 1} of ${lessons.length}: ${activeLesson.title}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="flex flex-wrap gap-1.5">
            {lessons.map((lesson, idx) => {
              const done = Boolean(resultsByStep[lesson.id]);
              const active = idx === currentIndex;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    void persist(idx);
                  }}
                  className={`min-h-[40px] min-w-[40px] rounded-lg border px-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : done
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {done ? '✓ ' : ''}
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </ExpandableSection>
      </Card>

      {completionBanner ? (
        <Card padding="md" className="border-emerald-500/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span>{completionBanner}</span>
          </div>
          <Button variant="primary" onClick={onGoToExplore}>
            Continue to Explore Labs
          </Button>
        </Card>
      ) : null}

      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 className="text-xl font-bold text-[var(--text-primary)]">{activeLesson.title}</h3>
          <ReadAloudButton
            text={`${activeLesson.title}. ${activeLesson.readAloudText} ${activeLesson.workedExample}`}
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Lesson"
          />
        </div>

        <p className="text-base leading-relaxed text-[var(--text-primary)]">{activeLesson.definition}</p>

        <SvgSimilarityDiagram spec={activeLesson.diagram} />

        <ExpandableSection
          title="Key Notes & Worked Example"
          summary={`${activeLesson.keyConditions.length} rules & 1 worked example`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Key Rules
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text-secondary)]">
                {activeLesson.keyConditions.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Worked Example
              </p>
              <p className="text-sm text-[var(--text-primary)]">{activeLesson.workedExample}</p>
            </div>
          </div>
        </ExpandableSection>

        <div className="border-t border-[var(--border-subtle)] pt-5 space-y-4">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Quick Concept Check: {activeQuestion.prompt}
          </p>

          {activeQuestion.inputMode === 'numeric' ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={activeAnswer}
                onChange={(e) => {
                  const next = { ...selectedAnswers, [stepKey]: e.target.value };
                  setSelectedAnswers(next);
                }}
                placeholder="Enter number or fraction..."
                className="w-full max-w-xs min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--text-primary)]"
                aria-label="Lesson concept check answer"
              />
              {activeQuestion.unitSuffix ? (
                <span className="text-sm font-semibold text-[var(--text-secondary)]">
                  {activeQuestion.unitSuffix}
                </span>
              ) : null}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(activeQuestion.choices ?? []).map((choice) => {
                const chosen = activeAnswer === choice.value;
                return (
                  <button
                    key={choice.value}
                    type="button"
                    onClick={() => {
                      const next = { ...selectedAnswers, [stepKey]: choice.value };
                      setSelectedAnswers(next);
                    }}
                    className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium cursor-pointer transition-colors ${
                      chosen
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={() => void handleCheck()}>
              Check Understanding
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                setStatus('paused');
                await persist(currentIndex, selectedAnswers, resultsByStep, hintTiersUsed, attemptsByStep, 'paused');
                setPausedNotice('Progress saved! You can resume anytime.');
              }}
            >
              Save &amp; Pause
            </Button>
          </div>

          {pausedNotice ? <p className="text-xs text-[var(--text-secondary)]">{pausedNotice}</p> : null}

          <HintFeedbackPanel
            hints={activeQuestion.hints}
            hintsRevealed={hintTiersUsed[stepKey] ?? 0}
            onRevealNextHint={() => {
              const next = { ...hintTiersUsed, [stepKey]: Math.min(3, (hintTiersUsed[stepKey] ?? 0) + 1) };
              setHintTiersUsed(next);
              void persist(currentIndex, selectedAnswers, resultsByStep, next);
            }}
            feedback={
              feedback.status === 'idle'
                ? null
                : {
                    isCorrect: feedback.status === 'correct',
                    title: feedback.title,
                    body: feedback.body,
                    workedSolution: activeQuestion.workedSolution,
                  }
            }
            showWorkedSolution={feedback.status === 'correct'}
            ttsEnabled={ttsEnabled}
            ttsRate={ttsRate}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <Button
            variant="ghost"
            disabled={currentIndex === 0}
            onClick={() => {
              const prev = Math.max(0, currentIndex - 1);
              setCurrentIndex(prev);
              void persist(prev);
            }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous Lesson</span>
          </Button>
          {currentIndex < lessons.length - 1 ? (
            <Button
              variant="secondary"
              onClick={() => {
                const next = Math.min(lessons.length - 1, currentIndex + 1);
                setCurrentIndex(next);
                void persist(next);
              }}
            >
              <span>Next Lesson</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button variant="primary" disabled={!allComplete} onClick={onGoToExplore}>
              <span>{allComplete ? 'Open Explore Labs' : 'Check All 10 Lessons First'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
