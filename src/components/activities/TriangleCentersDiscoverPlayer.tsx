import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Sparkles } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { validateCenterQuestionAnswer } from '../../algorithms/triangleCentersMath';
import { CENTERS_DISCOVER_LESSONS } from '../../constants/triangleCentersContent';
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
import { SvgTriangleCentersDiagram } from './SvgTriangleCentersDiagram';

export interface TriangleCentersDiscoverPlayerProps {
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

const ACTIVITY_ID = 'mm-06-discover';

function makeEventId(profileId: string): string {
  return `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function parseSavedMulti(raw?: string): string[] {
  if (!raw) return [];
  try {
    const arr = raw.startsWith('[') ? (JSON.parse(raw) as string[]) : raw.split(/[,|]/);
    return arr.map((v) => String(v).trim()).filter(Boolean);
  } catch {
    return [];
  }
}

export const TriangleCentersDiscoverPlayer: React.FC<TriangleCentersDiscoverPlayerProps> = ({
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
  const lessons = CENTERS_DISCOVER_LESSONS;
  const coreLessons = lessons.filter((l) => l.conceptId !== 'euler-line');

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
  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeEventId(profileId)
  );
  const [sessionStatus, setSessionStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());

  const [draftValue, setDraftValue] = useState<string>('');
  const [multiChoices, setMultiChoices] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(null);
  const [showWorkedSolution, setShowWorkedSolution] = useState(false);
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [completedBanner, setCompletedBanner] = useState<boolean>(
    existingSession?.status === 'completed'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const safeIndex = Math.max(0, Math.min(lessons.length - 1, currentIndex));
  const lesson = lessons[safeIndex];
  const q = lesson.checkQuestion;

  useEffect(() => {
    const saved = selectedAnswers[q.id] ?? '';
    setDraftValue(saved);
    setMultiChoices(q.inputMode === 'multi-select-centers' ? parseSavedMulti(saved) : []);
    setShowWorkedSolution(false);
    if (resultsByStep[q.id] !== undefined) {
      const ok = resultsByStep[q.id] === true;
      setFeedback({
        isCorrect: ok,
        title: ok ? 'Concept Check Passed!' : 'Keep Exploring — Retry Anytime',
        body: q.conceptExplanation,
        workedSolution: q.workedSolution,
      });
    } else {
      setFeedback(null);
    }
  }, [lesson.id]);

  const persistSession = async (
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
      compositeId: `${profileId}::${ACTIVITY_ID}`,
      profileId,
      activityId: ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'discover',
      currentStepIndex: overrides?.currentStepIndex ?? safeIndex,
      difficulty: 'beginner',
      questionIds: lessons.map((l) => l.checkQuestion.id),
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

  const handleRevealHint = async () => {
    const prev = hintTiersUsed[q.id] ?? 0;
    const next = Math.min(3, prev + 1);
    const updated = { ...hintTiersUsed, [q.id]: next };
    setHintTiersUsed(updated);
    await persistSession({ hintTiersUsed: updated });
  };

  const toggleMultiChoice = (val: string) => {
    const next = multiChoices.includes(val)
      ? multiChoices.filter((c) => c !== val)
      : [...multiChoices, val];
    setMultiChoices(next);
    setDraftValue(JSON.stringify(next));
  };

  const handleCheckAnswer = async () => {
    const submission =
      q.inputMode === 'multi-select-centers'
        ? multiChoices.length > 0
          ? JSON.stringify(multiChoices)
          : ''
        : draftValue;

    const validation = validateCenterQuestionAnswer(q, submission);
    setFeedback({
      isCorrect: validation.isCorrect,
      title: validation.feedbackTitle,
      body: validation.feedbackBody,
      workedSolution: validation.workedSolution,
    });
    if (!validation.validInput) return;

    const nextAnswers = { ...selectedAnswers, [q.id]: submission };
    const nextResults = {
      ...resultsByStep,
      [q.id]: resultsByStep[q.id] === true || validation.isCorrect,
    };
    const nextAttempts = { ...attemptsByStep, [q.id]: (attemptsByStep[q.id] ?? 0) + 1 };
    setSelectedAnswers(nextAnswers);
    setResultsByStep(nextResults);
    setAttemptsByStep(nextAttempts);

    await onRecordConceptAttempt(
      lesson.conceptId,
      worldId,
      levelId,
      'beginner',
      validation.isCorrect
    );
    await persistSession({
      selectedAnswers: nextAnswers,
      resultsByStep: nextResults,
      attemptsByStep: nextAttempts,
    });
  };

  const handleGoStep = async (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(lessons.length - 1, nextIdx));
    setCurrentIndex(clamped);
    setPauseMessage(null);
    await persistSession({ currentStepIndex: clamped });
  };

  const handlePause = async () => {
    setSessionStatus('paused');
    await persistSession({ status: 'paused' });
    setPauseMessage('Lesson progress saved. You can leave and resume anytime.');
  };

  const totalCheckedCount = lessons.filter((l) => resultsByStep[l.checkQuestion.id] === true).length;
  const coreCheckedCount = coreLessons.filter((l) => resultsByStep[l.checkQuestion.id] === true).length;
  const allCoreChecksPassed = coreCheckedCount === coreLessons.length;

  const handleFinishDiscover = async () => {
    if (!allCoreChecksPassed || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const totalAttempts = Object.values(attemptsByStep).reduce((acc, v) => acc + v, 0);
      await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'centroid',
        activityType: 'lesson',
        difficulty: 1,
        correctAnswers: Math.max(coreLessons.length, totalCheckedCount),
        incorrectAnswers: Math.max(0, totalAttempts - Math.max(coreLessons.length, totalCheckedCount)),
        attempts: Math.max(1, totalAttempts),
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setSessionStatus('completed');
      setCompletedBanner(true);
      await persistSession({ status: 'completed' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DifficultySelectorBar
        difficulty="beginner"
        stepLabel={`Lesson ${safeIndex + 1} of ${lessons.length} · ${coreCheckedCount}/${coreLessons.length} Core Checked`}
        onPauseAndSave={handlePause}
        pauseStatusMessage={pauseMessage}
      />

      <ProgressBar
        value={coreCheckedCount}
        max={coreLessons.length}
        label="Core Triangle Centers Checked (Lesson 8 is Optional Enrichment)"
        valueLabel={`${coreCheckedCount} / ${coreLessons.length}`}
      />

      {/* Lesson Selector Pills */}
      <ExpandableSection
        title="Jump to Concept"
        summary={`Lesson ${safeIndex + 1} of ${lessons.length}: ${lesson.title}`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Discover lesson navigation">
          {lessons.map((item, idx) => {
            const passed = resultsByStep[item.checkQuestion.id] === true;
            const active = idx === safeIndex;
            const isOptional = item.conceptId === 'euler-line';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleGoStep(idx)}
                className={`min-h-[40px] rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : passed
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {idx + 1}
                {isOptional ? ' (Opt)' : ''}
                {passed ? ' ✓' : ''}
              </button>
            );
          })}
        </div>
      </ExpandableSection>

      <Card padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lesson.conceptId === 'euler-line'
                  ? 'Optional Enrichment Lesson'
                  : 'Visual Concept Lesson'}
              </span>
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
              {lesson.title}
            </h2>
            <p className="text-base text-[var(--text-secondary)]">{lesson.definition}</p>
          </div>

          <ReadAloudButton
            text={`${lesson.title}. ${lesson.readAloudText}. Worked example: ${lesson.workedExample}`}
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Lesson"
          />
        </div>

        {/* Visual Diagrams */}
        <div
          className={`grid grid-cols-1 ${
            lesson.comparisonDiagram ? 'lg:grid-cols-2' : ''
          } gap-5 items-start`}
        >
          <SvgTriangleCentersDiagram spec={lesson.diagram} />
          {lesson.comparisonDiagram ? (
            <SvgTriangleCentersDiagram spec={lesson.comparisonDiagram} />
          ) : null}
        </div>

        {/* Key Conditions & Worked Example */}
        <ExpandableSection
          title="Key Notes & Worked Example"
          summary={`${lesson.keyConditions.length} properties & 1 worked example`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Key Geometric Properties
              </p>
              <ul className="space-y-1.5 text-sm text-[var(--text-primary)] list-disc pl-5">
                {lesson.keyConditions.map((cond) => (
                  <li key={cond}>{cond}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Worked Example
              </p>
              <p className="text-sm text-[var(--text-secondary)]">{lesson.workedExample}</p>
            </div>
          </div>
        </ExpandableSection>

        {/* Comprehension Question */}
        <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Concept Check: {q.prompt}
            </h3>
            <ReadAloudButton
              text={q.prompt}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Question"
            />
          </div>

          {q.inputMode === 'numeric' ? (
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor={`cdisc-num-${q.id}`} className="sr-only">
                Numeric answer
              </label>
              <input
                id={`cdisc-num-${q.id}`}
                type="text"
                inputMode="decimal"
                value={draftValue}
                onChange={(e) => setDraftValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleCheckAnswer();
                }}
                placeholder="Enter value"
                className="min-h-[44px] w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-mono-tabular text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              />
              {q.unitSuffix ? (
                <span className="text-sm font-semibold text-[var(--text-secondary)]">
                  {q.unitSuffix}
                </span>
              ) : null}
            </div>
          ) : q.inputMode === 'multi-select-centers' && q.choices ? (
            <div className="space-y-2">
              <p className="text-xs text-[var(--text-muted)]">
                Select every triangle center that satisfies this rule:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.choices.map((ch) => {
                  const checked = multiChoices.includes(ch.value);
                  return (
                    <button
                      key={ch.value}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleMultiChoice(ch.value)}
                      className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                        checked
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                      }`}
                    >
                      {checked ? '☑ ' : '☐ '}
                      {ch.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(q.choices ?? []).map((ch) => {
                const selected = draftValue === ch.value;
                return (
                  <button
                    key={ch.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setDraftValue(ch.value)}
                    className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {ch.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={handleCheckAnswer}>
              <span>Check Understanding</span>
            </Button>
          </div>

          <HintFeedbackPanel
            hints={q.hints}
            hintsRevealed={hintTiersUsed[q.id] ?? 0}
            onRevealNextHint={handleRevealHint}
            feedback={feedback}
            showWorkedSolution={showWorkedSolution}
            onToggleWorkedSolution={() => setShowWorkedSolution((v) => !v)}
            ttsEnabled={ttsEnabled}
            ttsRate={ttsRate}
          />
        </div>

        {/* Navigation & Completion */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <Button
            variant="secondary"
            onClick={() => handleGoStep(safeIndex - 1)}
            disabled={safeIndex === 0}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous Lesson</span>
          </Button>

          <div className="flex flex-wrap items-center gap-3">
            {allCoreChecksPassed && !completedBanner ? (
              <Button variant="primary" onClick={handleFinishDiscover} disabled={isSubmitting}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Saving...' : 'Complete Discover Stage'}</span>
              </Button>
            ) : null}

            {safeIndex < lessons.length - 1 ? (
              <Button variant="primary" onClick={() => handleGoStep(safeIndex + 1)}>
                <span>Next Lesson</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : null}

            {completedBanner ? (
              <Button variant="primary" onClick={onGoToExplore}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Continue to Explore Labs</span>
              </Button>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
};
