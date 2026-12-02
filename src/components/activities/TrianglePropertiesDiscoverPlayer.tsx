import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, RotateCcw } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { validateTrianglePropertyAnswer } from '../../algorithms/trianglePropertiesMath';
import { TRIANGLE_PROPERTIES_DISCOVER_LESSONS } from '../../constants/trianglePropertiesContent';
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
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { HintFeedbackPanel } from './HintFeedbackPanel';
import { SvgTrianglePropertyDiagram } from './SvgTrianglePropertyDiagram';

export interface TrianglePropertiesDiscoverPlayerProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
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
  onGoToExplore: () => void;
}

const DISCOVER_ACTIVITY_ID = 'mm-03-discover';

function makeEventId(profileId: string): string {
  return `evt-${profileId}-${DISCOVER_ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const TrianglePropertiesDiscoverPlayer: React.FC<TrianglePropertiesDiscoverPlayerProps> = ({
  profileId,
  worldId,
  levelId,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion = false,
  isFullAdventure = false,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onGoToExplore,
}) => {
  const [stepIndex, setStepIndex] = useState<number>(existingSession?.currentStepIndex ?? 0);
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
  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeEventId(profileId)
  );
  const [sessionStatus, setSessionStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());

  const [draftInput, setDraftInput] = useState<string>('');
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(null);
  const [showWorkedSolution, setShowWorkedSolution] = useState(false);
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const safeIndex = Math.max(
    0,
    Math.min(TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length - 1, stepIndex)
  );
  const lesson = TRIANGLE_PROPERTIES_DISCOVER_LESSONS[safeIndex];
  const question = lesson.checkQuestion;

  useEffect(() => {
    const saved = selectedAnswers[lesson.id] ?? '';
    setDraftInput(saved);
    setShowWorkedSolution(false);
    if (resultsByStep[lesson.id] === true) {
      setFeedback({
        isCorrect: true,
        title: 'Concept Check Completed!',
        body: question.conceptExplanation,
        workedSolution: question.workedSolution,
      });
    } else {
      setFeedback(null);
    }
  }, [lesson.id]);

  const persistSnapshot = async (
    overrides?: Partial<
      Pick<
        ActivitySessionRecord,
        | 'currentStepIndex'
        | 'selectedAnswers'
        | 'resultsByStep'
        | 'hintTiersUsed'
        | 'attemptsByStep'
        | 'status'
      >
    >
  ) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${DISCOVER_ACTIVITY_ID}`,
      profileId,
      activityId: DISCOVER_ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'discover',
      currentStepIndex: overrides?.currentStepIndex ?? safeIndex,
      difficulty: 'beginner',
      questionIds: TRIANGLE_PROPERTIES_DISCOVER_LESSONS.map((l) => l.id),
      selectedAnswers: overrides?.selectedAnswers ?? selectedAnswers,
      resultsByStep: overrides?.resultsByStep ?? resultsByStep,
      hintTiersUsed: overrides?.hintTiersUsed ?? hintTiersUsed,
      attemptsByStep: overrides?.attemptsByStep ?? attemptsByStep,
      completionEventId,
      activityType: 'lesson',
      status: overrides?.status ?? sessionStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    };
    await onSaveSession(record);
  };

  const completedCount = TRIANGLE_PROPERTIES_DISCOVER_LESSONS.filter(
    (l) => resultsByStep[l.id] === true
  ).length;
  const allChecksPassed = completedCount === TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length;

  const handleCheckAnswer = async () => {
    const validation = validateTrianglePropertyAnswer(question, draftInput);
    if (!validation.validInput) {
      setFeedback({
        isCorrect: false,
        title: validation.feedbackTitle,
        body: validation.feedbackBody,
      });
      return;
    }

    const nextAnswers = { ...selectedAnswers, [lesson.id]: draftInput.trim() };
    const nextAttempts = { ...attemptsByStep, [lesson.id]: (attemptsByStep[lesson.id] ?? 0) + 1 };
    const nextResults = {
      ...resultsByStep,
      [lesson.id]: resultsByStep[lesson.id] === true || validation.isCorrect,
    };

    setSelectedAnswers(nextAnswers);
    setAttemptsByStep(nextAttempts);
    setResultsByStep(nextResults);
    setFeedback({
      isCorrect: validation.isCorrect,
      title: validation.feedbackTitle,
      body: validation.feedbackBody,
      workedSolution: validation.workedSolution,
    });

    await onRecordConceptAttempt(
      lesson.conceptId,
      worldId,
      levelId,
      question.difficulty,
      validation.isCorrect
    );
    await persistSnapshot({
      selectedAnswers: nextAnswers,
      attemptsByStep: nextAttempts,
      resultsByStep: nextResults,
      status: sessionStatus === 'completed' ? 'completed' : 'in_progress',
    });
  };

  const handleRevealHint = async () => {
    const currentTier = hintTiersUsed[lesson.id] ?? 0;
    const nextTier = Math.min(3, currentTier + 1);
    const nextHints = { ...hintTiersUsed, [lesson.id]: nextTier };
    setHintTiersUsed(nextHints);
    await persistSnapshot({ hintTiersUsed: nextHints });
  };

  const handleMoveStep = async (nextIdx: number) => {
    const bounded = Math.max(
      0,
      Math.min(TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length - 1, nextIdx)
    );
    setStepIndex(bounded);
    setPauseMessage(null);
    await persistSnapshot({ currentStepIndex: bounded });
  };

  const handlePauseAndSave = async () => {
    const nextStatus = sessionStatus === 'completed' ? 'completed' : 'paused';
    setSessionStatus(nextStatus);
    await persistSnapshot({ status: nextStatus });
    setPauseMessage(
      'Progress saved locally. You can resume right from Concept ' + (safeIndex + 1) + '.'
    );
  };

  const handleFinishStage = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const totalAttempts = Object.values(attemptsByStep).reduce((acc, v) => acc + v, 0);
      const wrongCount = Math.max(0, totalAttempts - completedCount);
      await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId: DISCOVER_ACTIVITY_ID,
        conceptId: 'triangle-properties-lessons',
        activityType: 'lesson',
        difficulty: 1,
        correctAnswers: completedCount,
        incorrectAnswers: wrongCount,
        attempts: Math.max(1, totalAttempts),
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setSessionStatus('completed');
      await persistSnapshot({ status: 'completed' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewRestart = async () => {
    setStepIndex(0);
    setPauseMessage(null);
    await persistSnapshot({ currentStepIndex: 0 });
  };

  return (
    <div className="space-y-6">
      <DifficultySelectorBar
        difficulty="beginner"
        stepLabel={`Concept ${safeIndex + 1} of ${TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length}`}
        onPauseAndSave={handlePauseAndSave}
        pauseStatusMessage={pauseMessage}
      />

      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              Discover Progress ({completedCount} / {TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length}{' '}
              Concept Checks)
            </span>
          </div>
          {sessionStatus === 'completed' ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Discover Stage Completed</span>
            </span>
          ) : null}
        </div>

        <ProgressBar
          label="Lesson Mastery"
          value={completedCount}
          max={TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length}
          valueLabel={`${completedCount} / ${TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length}`}
        />

        <ExpandableSection
          title="Jump to Concept"
          summary={`Concept ${safeIndex + 1} of ${TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div
            className="grid grid-cols-4 sm:grid-cols-7 gap-1.5"
            role="navigation"
            aria-label="Triangle Properties Discover concepts"
          >
            {TRIANGLE_PROPERTIES_DISCOVER_LESSONS.map((item, idx) => {
              const isCurrent = idx === safeIndex;
              const isDone = resultsByStep[item.id] === true;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleMoveStep(idx)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Concept ${item.order}: ${item.title}${isDone ? ' (completed)' : ''}`}
                  className={`min-h-[40px] rounded-lg border font-mono-tabular text-xs font-semibold transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : isDone
                      ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {item.order}
                </button>
              );
            })}
          </div>
        </ExpandableSection>
      </Card>

      <Card padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
              Concept {String(lesson.order).padStart(2, '0')}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
              {lesson.title}
            </h2>
          </div>
          <ReadAloudButton
            text={`${lesson.title}. ${lesson.readAloudText}. Rule: ${lesson.formulaRule}. Example: ${lesson.workedExample}`}
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Lesson"
          />
        </div>

        <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)] mb-0.5">
            Core Theorem / Property Rule
          </p>
          <p className="font-mono-tabular text-sm sm:text-base font-bold text-[var(--text-primary)]">
            {lesson.formulaRule}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
          <div className="md:col-span-6 space-y-4">
            <p className="text-base leading-relaxed text-[var(--text-primary)]">
              {lesson.definition}
            </p>

            <ExpandableSection
              title="Vocabulary & Worked Example"
              summary={`${lesson.keywords.length} terms`}
              defaultOpen={isFullAdventure}
              reducedMotion={reducedMotion}
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Key Geometry Vocabulary
                  </p>
                  <dl className="space-y-2">
                    {lesson.keywords.map((kw) => (
                      <div
                        key={kw.term}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm"
                      >
                        <dt className="font-semibold text-[var(--accent-primary)]">{kw.term}</dt>
                        <dd className="text-[var(--text-secondary)]">{kw.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
                    Worked Example
                  </p>
                  <p className="text-[var(--text-primary)]">{lesson.workedExample}</p>
                </div>
              </div>
            </ExpandableSection>
          </div>

          <div className="md:col-span-6 space-y-3">
            <SvgTrianglePropertyDiagram spec={lesson.diagram} />
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Quick Comprehension Check
            </h3>
            <ReadAloudButton
              text={question.prompt}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Question"
            />
          </div>

          <p className="text-sm sm:text-base text-[var(--text-primary)]">{question.prompt}</p>

          <div className="max-w-md">
            <SvgTrianglePropertyDiagram spec={question.diagram} />
          </div>

          {question.inputMode === 'multiple-choice' && question.choices ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
              role="radiogroup"
              aria-label={question.prompt}
            >
              {question.choices.map((choice) => {
                const selected = draftInput === choice.value;
                return (
                  <button
                    key={choice.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setDraftInput(choice.value)}
                    className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor={`prop-discover-input-${lesson.id}`}
                className="text-sm font-medium text-[var(--text-secondary)]"
              >
                Your Answer{question.unitSuffix ? ` (${question.unitSuffix.trim()})` : ''}:
              </label>
              <input
                id={`prop-discover-input-${lesson.id}`}
                type="text"
                inputMode="decimal"
                value={draftInput}
                onChange={(e) => setDraftInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleCheckAnswer();
                }}
                placeholder={`e.g. ${question.correctValue}`}
                className="min-h-[44px] w-40 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-base text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={handleCheckAnswer}>
              <span>Check Understanding</span>
            </Button>
          </div>

          <HintFeedbackPanel
            hints={question.hints}
            hintsRevealed={hintTiersUsed[lesson.id] ?? 0}
            onRevealNextHint={handleRevealHint}
            feedback={feedback}
            showWorkedSolution={showWorkedSolution}
            onToggleWorkedSolution={() => setShowWorkedSolution((v) => !v)}
            ttsEnabled={ttsEnabled}
            ttsRate={ttsRate}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
          <Button
            variant="secondary"
            onClick={() => handleMoveStep(safeIndex - 1)}
            disabled={safeIndex === 0}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous Concept</span>
          </Button>

          <div className="flex flex-wrap items-center gap-3">
            {safeIndex < TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length - 1 ? (
              <Button variant="primary" onClick={() => handleMoveStep(safeIndex + 1)}>
                <span>Next Concept</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : allChecksPassed && sessionStatus !== 'completed' ? (
              <Button variant="primary" onClick={handleFinishStage} disabled={isSubmitting}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Saving...' : 'Complete Discover Stage & Claim XP'}</span>
              </Button>
            ) : sessionStatus === 'completed' ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="secondary" onClick={handleReviewRestart}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Review from Concept 1</span>
                </Button>
                <Button variant="primary" onClick={onGoToExplore}>
                  <span>Continue to Properties Lab</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ) : (
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Complete all {TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length} concept checks above to
                finish the Discover stage.
              </p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
