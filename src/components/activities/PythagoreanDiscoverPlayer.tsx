import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { validatePythagoreanQuestionAnswer } from '../../algorithms/pythagoreanMath';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { PYTHAGOREAN_DISCOVER_LESSONS } from '../../constants/pythagoreanContent';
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
import { PythagoreanQuestionBody } from './PythagoreanQuestionBody';

export interface PythagoreanDiscoverPlayerProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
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
  onGoToExplore: () => void;
  isFullAdventure?: boolean;
}

const ACTIVITY_ID = 'mm-09-discover';

function makeEventId(profileId: string): string {
  return `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const PythagoreanDiscoverPlayer: React.FC<PythagoreanDiscoverPlayerProps> = ({
  profileId,
  worldId,
  levelId,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onGoToExplore,
  isFullAdventure = false,
}) => {
  const lessons = PYTHAGOREAN_DISCOVER_LESSONS;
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
  const [showWorkedSolution, setShowWorkedSolution] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(null);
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
    setFeedback(null);
    setShowWorkedSolution(false);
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
    const evalRes = validatePythagoreanQuestionAnswer(activeQuestion, activeAnswer);
    if (!evalRes.validInput) {
      setFeedback({
        isCorrect: false,
        title: evalRes.feedbackTitle,
        body: evalRes.feedbackBody,
      });
      return;
    }

    const nextAttempts = { ...attemptsByStep, [stepKey]: (attemptsByStep[stepKey] ?? 0) + 1 };
    const nextResults = { ...resultsByStep, [stepKey]: evalRes.correct };
    setAttemptsByStep(nextAttempts);
    setResultsByStep(nextResults);

    await onRecordConceptAttempt(
      activeLesson.conceptId,
      worldId,
      levelId,
      'beginner',
      evalRes.correct
    );

    if (evalRes.correct) {
      setFeedback({
        isCorrect: true,
        title: evalRes.feedbackTitle,
        body: evalRes.feedbackBody,
        workedSolution: activeQuestion.workedSolution,
      });
      const nowAllDone = lessons.every((l) => nextResults[l.id]);
      const nextStatus: ActivitySessionRecord['status'] = nowAllDone ? 'completed' : 'in_progress';
      setStatus(nextStatus);
      await persist(currentIndex, selectedAnswers, nextResults, hintTiersUsed, nextAttempts, nextStatus);

      if (nowAllDone) {
        const totalAtt = Object.values(nextAttempts).reduce((s, v) => s + v, 0);
        const outcome = await onCompleteActivity({
          completionEventId,
          profileId,
          worldId,
          levelId,
          activityId: ACTIVITY_ID,
          conceptId: 'pythagorean-theorem',
          activityType: 'lesson',
          difficulty: 1,
          correctAnswers: lessons.length,
          incorrectAnswers: Math.max(0, totalAtt - lessons.length),
          attempts: Math.max(lessons.length, totalAtt),
          status: 'completed',
          completedAt: new Date().toISOString(),
        });
        if (outcome.ok && !outcome.duplicateEvent) {
          setCompletionBanner(
            `All 8 Pythagorean Theorem lessons completed! Earned +${outcome.rewards.xpEarned} XP and +${outcome.rewards.coinsEarned} Coins.`
          );
        }
      }
    } else {
      setFeedback({
        isCorrect: false,
        title: evalRes.feedbackTitle,
        body: evalRes.feedbackBody,
        workedSolution: activeQuestion.workedSolution,
      });
      await persist(currentIndex, selectedAnswers, nextResults, hintTiersUsed, nextAttempts, 'in_progress');
    }
  };

  return (
    <div className="space-y-6">
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Discover: Pythagorean Theorem &amp; Reasoning
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Lesson {currentIndex + 1} of {lessons.length} · {passedCount}/{lessons.length} checks complete
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ReadAloudButton
              text={`${activeLesson.title}. ${activeLesson.readAloudText}`}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Lesson"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                setStatus('paused');
                await persist(currentIndex, selectedAnswers, resultsByStep, hintTiersUsed, attemptsByStep, 'paused');
                setPausedNotice('Lesson progress saved locally. Resume anytime!');
              }}
            >
              Pause &amp; Save
            </Button>
          </div>
        </div>

        <ProgressBar
          value={passedCount}
          max={lessons.length}
          label="Stage 09 Discover Progress"
        />

        {pausedNotice ? (
          <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)]">
            {pausedNotice}
          </p>
        ) : null}
        {completionBanner ? (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
            {completionBanner}
          </div>
        ) : null}

        <ExpandableSection
          title="Jump to Concept"
          summary={`Lesson ${currentIndex + 1} of ${lessons.length}: ${activeLesson.title}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pythagorean lessons">
            {lessons.map((l, idx) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setPausedNotice(null);
                }}
                className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-semibold cursor-pointer ${
                  idx === currentIndex
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : resultsByStep[l.id]
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {resultsByStep[l.id] ? '✓ ' : ''}
                {idx + 1}. {l.title.split(':')[0].split('&')[0].trim()}
              </button>
            ))}
          </div>
        </ExpandableSection>
      </Card>

      <Card padding="lg" className="space-y-4">
        <div className="space-y-2">
          <span className="inline-block rounded-md bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-primary)]">
            Concept {activeLesson.order}
          </span>
          <h3 className="text-xl font-bold text-[var(--text-primary)]">{activeLesson.title}</h3>
          <p className="text-sm leading-relaxed text-[var(--text-primary)]">{activeLesson.definition}</p>
          <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-xs font-semibold text-[var(--accent-primary)]">
            {activeLesson.formulaRule}
          </p>
        </div>

        <ExpandableSection
          title="Key Notes & Worked Example"
          summary={`${activeLesson.keyConditions.length} rules & 1 worked example`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="space-y-3">
            <ul className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-sm text-[var(--text-secondary)]">
              {activeLesson.keyConditions.map((cond) => (
                <li key={cond} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>{cond}</span>
                </li>
              ))}
            </ul>

            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
              <strong>Worked Example:</strong> {activeLesson.workedExample}
            </p>
          </div>
        </ExpandableSection>

        <div className="border-t border-[var(--border-subtle)] pt-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-semibold text-[var(--text-primary)]">
              Quick Check: {activeQuestion.prompt}
            </h4>
            <ReadAloudButton text={activeQuestion.prompt} enabled={ttsEnabled} rate={ttsRate} label="Read Check" />
          </div>

          <PythagoreanQuestionBody
            question={activeQuestion}
            value={activeAnswer}
            reducedMotion={reducedMotion}
            onChange={(val) => {
              setSelectedAnswers((prev) => ({ ...prev, [stepKey]: val }));
              setFeedback(null);
            }}
          />

          <HintFeedbackPanel
            hints={activeQuestion.hints}
            hintsRevealed={hintTiersUsed[stepKey] ?? 0}
            onRevealNextHint={async () => {
              const nextTier = Math.min(3, (hintTiersUsed[stepKey] ?? 0) + 1);
              const nextHints = { ...hintTiersUsed, [stepKey]: nextTier };
              setHintTiersUsed(nextHints);
              await persist(currentIndex, selectedAnswers, resultsByStep, nextHints, attemptsByStep, status);
            }}
            feedback={feedback}
            showWorkedSolution={showWorkedSolution}
            onToggleWorkedSolution={() => setShowWorkedSolution((prev) => !prev)}
            ttsEnabled={ttsEnabled}
            ttsRate={ttsRate}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="md"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </Button>
              <Button variant="primary" size="md" onClick={handleCheck}>
                Check Answer
              </Button>
            </div>

            {currentIndex < lessons.length - 1 ? (
              <Button
                variant="secondary"
                size="md"
                onClick={() => setCurrentIndex((prev) => Math.min(lessons.length - 1, prev + 1))}
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button variant={allComplete ? 'primary' : 'secondary'} size="md" onClick={onGoToExplore}>
                <span>{allComplete ? 'Continue to Explore Lab' : 'Preview Explore Lab'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
