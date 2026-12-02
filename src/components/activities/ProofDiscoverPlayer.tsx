import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Sparkles } from 'lucide-react';
import { validateProofQuestionAnswer } from '../../algorithms/proofEngine';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { PROOF_DISCOVER_LESSONS } from '../../constants/proofContent';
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
import { ProofQuestionBody } from './ProofQuestionBody';
import { SvgProofDiagram } from './SvgProofDiagram';

export interface ProofDiscoverPlayerProps {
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

const ACTIVITY_ID = 'mm-11-discover';

export const ProofDiscoverPlayer: React.FC<ProofDiscoverPlayerProps> = ({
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
  const lessons = PROOF_DISCOVER_LESSONS;
  const [stepIdx, setStepIdx] = useState<number>(existingSession?.currentStepIndex ?? 0);
  const [answers, setAnswers] = useState<Record<string, string>>(
    existingSession?.selectedAnswers ?? {}
  );
  const [results, setResults] = useState<Record<string, boolean>>(
    existingSession?.resultsByStep ?? {}
  );
  const [hints, setHints] = useState<Record<string, number>>(
    existingSession?.hintTiersUsed ?? {}
  );
  const [attempts, setAttempts] = useState<Record<string, number>>(
    existingSession?.attemptsByStep ?? {}
  );
  const [showWorkedSolution, setShowWorkedSolution] = useState<boolean>(false);
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(null);
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [eventId] = useState<string>(
    existingSession?.completionEventId ?? `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}`
  );
  const [isDone, setIsDone] = useState<boolean>(existingSession?.status === 'completed');

  const lesson = lessons[Math.min(stepIdx, lessons.length - 1)];
  const checkQ = lesson.checkQuestion;
  const currentAnswer = answers[checkQ.id] ?? '';
  const passedCount = lessons.filter((l) => results[l.checkQuestion.id] === true).length;

  const persist = async (
    nextStatus: ActivitySessionRecord['status'] = 'in_progress',
    nextResults = results,
    nextIdx = stepIdx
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
      questionIds: lessons.map((l) => l.checkQuestion.id),
      selectedAnswers: answers,
      resultsByStep: nextResults,
      hintTiersUsed: hints,
      attemptsByStep: attempts,
      completionEventId: eventId,
      activityType: 'lesson',
      status: nextStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCheck = async () => {
    const res = validateProofQuestionAnswer(checkQ, currentAnswer);
    const nextAttempts = { ...attempts, [checkQ.id]: (attempts[checkQ.id] ?? 0) + 1 };
    const nextResults = {
      ...results,
      [checkQ.id]: results[checkQ.id] === true || res.isCorrect,
    };
    setAttempts(nextAttempts);
    setResults(nextResults);
    setFeedback({
      isCorrect: res.isCorrect,
      title: res.feedbackTitle,
      body: res.feedbackBody,
      workedSolution: checkQ.workedSolution,
    });
    await onRecordConceptAttempt(lesson.conceptId, worldId, levelId, 'beginner', res.isCorrect);

    const allChecked = lessons.every((l) => nextResults[l.checkQuestion.id] === true);
    if (allChecked && !isDone) {
      setIsDone(true);
      await persist('completed', nextResults, stepIdx);
      await onCompleteActivity({
        completionEventId: eventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'proof-structure',
        activityType: 'lesson',
        difficulty: 1,
        correctAnswers: lessons.length,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
    } else {
      await persist('in_progress', nextResults, stepIdx);
    }
  };

  const handleSelectLesson = (idx: number) => {
    setStepIdx(idx);
    setFeedback(null);
    setShowWorkedSolution(false);
    setPauseMessage(null);
  };

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Stage 11 Discover · Mathematical Proof Foundations</span>
          </p>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">{lesson.title}</h2>
        </div>

        <ReadAloudButton
          text={`${lesson.title}. ${lesson.definition}. Key rules: ${lesson.keyRules.join('. ')}. ${lesson.workedExample}`}
          enabled={ttsEnabled}
          rate={ttsRate}
          label="Read Proof Lesson"
        />
      </div>

      <DifficultySelectorBar
        difficulty="beginner"
        stepLabel={`Lesson ${stepIdx + 1} of ${lessons.length} · ${passedCount}/${lessons.length} Verified`}
        onPauseAndSave={async () => {
          await persist('paused');
          setPauseMessage('Lesson progress saved cleanly.');
        }}
        pauseStatusMessage={pauseMessage}
      />

      <ProgressBar
        value={Math.round((passedCount / lessons.length) * 100)}
        max={100}
        label="Proof Foundations Mastery"
      />

      {/* Lesson Pill Navigation */}
      <ExpandableSection
        title="Jump to Concept"
        summary={`Lesson ${stepIdx + 1} of ${lessons.length}`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <div className="flex flex-wrap gap-2">
          {lessons.map((l, idx) => {
            const passed = results[l.checkQuestion.id] === true;
            const active = idx === stepIdx;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => handleSelectLesson(idx)}
                className={`min-h-[38px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : passed
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {passed ? '✓ ' : ''}Lesson {idx + 1}
              </button>
            );
          })}
        </div>
      </ExpandableSection>

      {/* Lesson Concept Panel */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SvgProofDiagram spec={lesson.diagram} title={`Lesson ${lesson.order} Visual`} />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <p className="text-sm font-medium text-[var(--text-primary)]">{lesson.definition}</p>
          </div>

          <ExpandableSection
            title="Key Rules, Worked Insight & Sample Table"
            defaultOpen={isFullAdventure}
            reducedMotion={reducedMotion}
          >
            <div className="space-y-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
                <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--text-secondary)]">
                  {lesson.keyRules.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
                <p className="text-xs font-medium text-[var(--accent-primary)] pt-1">
                  Worked Insight: {lesson.workedExample}
                </p>
              </div>

              {lesson.sampleRows ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Sample Two-Column Proof Table
                  </p>
                  {lesson.sampleRows.map((row) => (
                    <div
                      key={row.stepNumber}
                      className="grid grid-cols-2 gap-2 rounded border border-[var(--border-subtle)] px-2.5 py-1 text-xs"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        {row.stepNumber}. {row.statement}
                      </span>
                      <span className="text-[var(--text-secondary)]">{row.reason}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </ExpandableSection>
        </div>
      </div>

      {/* Quick Check */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Concept Check: {checkQ.prompt}
          </h3>
          {results[checkQ.id] ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Verified</span>
            </span>
          ) : null}
        </div>

        <ProofQuestionBody
          question={checkQ}
          currentAnswer={currentAnswer}
          isFullAdventure={isFullAdventure}
          onChangeAnswer={(val) => {
            setAnswers((prev) => ({ ...prev, [checkQ.id]: val }));
            setFeedback(null);
          }}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="sm" onClick={handleCheck}>
            Check Understanding
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={stepIdx === 0}
            onClick={() => handleSelectLesson(Math.max(0, stepIdx - 1))}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous Lesson</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={stepIdx === lessons.length - 1}
            onClick={() => handleSelectLesson(Math.min(lessons.length - 1, stepIdx + 1))}
          >
            <span>Next Lesson</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <HintFeedbackPanel
          hints={checkQ.hints}
          hintsRevealed={hints[checkQ.id] ?? 0}
          onRevealNextHint={() =>
            setHints((prev) => ({
              ...prev,
              [checkQ.id]: Math.min(3, (prev[checkQ.id] ?? 0) + 1),
            }))
          }
          feedback={feedback}
          showWorkedSolution={showWorkedSolution}
          onToggleWorkedSolution={() => setShowWorkedSolution((v) => !v)}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
        />
      </div>

      {isDone ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>All 7 Proof Discover Lessons Verified! Continue to Explore Proof Labs.</span>
          </div>
          <Button variant="primary" size="sm" onClick={onGoToExplore}>
            <span>Go to Explore Labs</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </Card>
  );
};
