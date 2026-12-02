import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { ActivitySessionRecord, ConceptAttemptMeta } from '../../../../types';
import type { SupportiveDiscoverCard } from '../../../../types/supportive';
import { Button } from '../../../ui/Button';
import { Card } from '../../../ui/Card';
import { ExpandableSection } from '../../../ui/ExpandableSection';
import { ReadAloudButton } from '../../../ui/ReadAloudButton';
import { StageRouterProps } from '../../stageRegistry';
import { DifficultySelectorBar } from '../../DifficultySelectorBar';
import { SupportiveQuestionCard } from './SupportiveQuestionCard';

export interface SupportiveDiscoverViewProps {
  routerProps: StageRouterProps;
  prefix: string;
  cards: SupportiveDiscoverCard[];
  isBossStage?: boolean;
  onContinueToExplore: () => void;
}

export const SupportiveDiscoverView: React.FC<SupportiveDiscoverViewProps> = ({
  routerProps,
  prefix,
  cards,
  isBossStage,
  onContinueToExplore,
}) => {
  const {
    profileId,
    worldId,
    levelId,
    activitySessions,
    ttsEnabled,
    ttsRate,
    reducedMotion,
    isFullAdventure,
    onSaveSession,
    onRecordConceptAttempt,
    onCompleteActivity,
  } = routerProps;
  const fullAdventure = Boolean(isFullAdventure);

  const activityId = `${prefix}-discover`;
  const existing = activitySessions[activityId];

  const [stepIdx, setStepIdx] = useState<number>(() =>
    existing && existing.currentStepIndex < cards.length ? existing.currentStepIndex : 0
  );
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>(
    () => existing?.selectedAnswers ?? {}
  );
  const [resultsByStep, setResultsByStep] = useState<Record<string, boolean>>(
    () => existing?.resultsByStep ?? {}
  );
  const [hintsUsed, setHintsUsed] = useState<Record<string, number>>(
    () => existing?.hintTiersUsed ?? {}
  );
  const [attemptsByStep, setAttemptsByStep] = useState<Record<string, number>>(
    () => existing?.attemptsByStep ?? {}
  );
  const [pauseMsg, setPauseMsg] = useState<string | null>(null);
  const [isDone, setIsDone] = useState<boolean>(() => existing?.status === 'completed');

  const currentCard = cards[stepIdx] ?? cards[0];
  if (!currentCard) return null;

  const buildSessionRecord = (
    status: ActivitySessionRecord['status'],
    nextIndex: number,
    nextAnswers: Record<string, string>,
    nextResults: Record<string, boolean>,
    nextHints: Record<string, number>,
    nextAttempts: Record<string, number>
  ): ActivitySessionRecord => {
    const nowIso = new Date().toISOString();
    return {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'discover',
      currentStepIndex: nextIndex,
      totalSteps: cards.length,
      difficulty: 'beginner',
      questionIds: cards.map((c) => c.checkQuestion.id),
      selectedAnswers: nextAnswers,
      resultsByStep: nextResults,
      hintTiersUsed: nextHints,
      attemptsByStep: nextAttempts,
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType: 'lesson',
      status,
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
  };

  const handleSubmitCheck = async (
    answer: string,
    isCorrect: boolean,
    meta: ConceptAttemptMeta
  ) => {
    const qid = currentCard.checkQuestion.id;
    const nextAnswers = { ...selectedAnswers, [qid]: answer };
    const nextResults = { ...resultsByStep, [qid]: isCorrect };
    const nextHints = { ...hintsUsed, [qid]: meta.hintsUsed ?? 0 };
    const nextAttempts = { ...attemptsByStep, [qid]: meta.attempts ?? 1 };

    setSelectedAnswers(nextAnswers);
    setResultsByStep(nextResults);
    setHintsUsed(nextHints);
    setAttemptsByStep(nextAttempts);

    await onSaveSession(
      buildSessionRecord('in_progress', stepIdx, nextAnswers, nextResults, nextHints, nextAttempts)
    );
    await onRecordConceptAttempt(
      currentCard.conceptId,
      worldId,
      levelId,
      'beginner',
      isCorrect,
      {
        ...meta,
        eventId: `${activityId}::${qid}::${meta.attempts ?? 1}`,
        activityId,
        activityType: 'lesson',
      }
    );
  };

  const handleCompleteDiscover = async () => {
    const correctCount = Object.values(resultsByStep).filter(Boolean).length;
    const incorrectCount = Object.values(resultsByStep).filter((r) => !r).length;
    const session = buildSessionRecord(
      'completed',
      cards.length - 1,
      selectedAnswers,
      resultsByStep,
      hintsUsed,
      attemptsByStep
    );
    await onSaveSession(session);
    await onCompleteActivity(
      {
        completionEventId: session.completionEventId,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: currentCard.conceptId,
        activityType: 'lesson',
        difficulty: 1,
        correctAnswers: Math.max(1, correctCount),
        incorrectAnswers: incorrectCount,
        attempts: Object.values(attemptsByStep).reduce((acc, v) => acc + v, 0) || 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      },
      { completesLevel: false }
    );
    setIsDone(true);
  };

  const handlePause = async () => {
    await onSaveSession(
      buildSessionRecord('paused', stepIdx, selectedAnswers, resultsByStep, hintsUsed, attemptsByStep)
    );
    setPauseMsg('Progress saved — resume anytime from here or Continue Learning.');
  };

const WORLD_BORDER_CLASS: Record<string, string> = {
  'sound-island': 'border-t-[3px] border-t-[var(--world-sound)]',
  'word-forest': 'border-t-[3px] border-t-[var(--world-word)]',
  'memory-valley': 'border-t-[3px] border-t-[var(--world-memory)]',
  'story-kingdom': 'border-t-[3px] border-t-[var(--world-story)]',
  'focus-city': 'border-t-[3px] border-t-[var(--world-focus)]',
};

  return (
    <div className="space-y-6">
      <DifficultySelectorBar
        difficulty="beginner"
        stepLabel={`${isBossStage ? 'Capstone Review' : 'Discover Lesson'} · Card ${stepIdx + 1} of ${cards.length}`}
        onPauseAndSave={handlePause}
        pauseStatusMessage={pauseMsg}
      />

      <Card
        variant="learning"
        padding="lg"
        className={`space-y-5 ${WORLD_BORDER_CLASS[worldId] ?? ''}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
              Concept Introduction
            </p>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">{currentCard.title}</h2>
          </div>
          <ReadAloudButton
            text={`${currentCard.title}. ${currentCard.explanation}. Example: ${currentCard.workedExample}`}
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Lesson"
          />
        </div>

        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {currentCard.explanation}
        </p>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
          <p className="text-xs font-medium text-[var(--accent-primary)]">
            Worked Example: {currentCard.workedExample}
          </p>
        </div>

        <ExpandableSection
          title="Key Ideas & Notes"
          summary={`${currentCard.keyTakeaways.length} takeaways`}
          defaultOpen={fullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="space-y-2">
            <ul className="space-y-1.5 text-sm text-[var(--text-primary)] list-disc list-inside">
              {currentCard.keyTakeaways.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
            {currentCard.pronunciationNote ? (
              <p className="text-xs italic text-[var(--text-muted)] pt-1">
                Dialect &amp; Sound Note: {currentCard.pronunciationNote}
              </p>
            ) : null}
          </div>
        </ExpandableSection>

        <div className="border-t border-[var(--border-subtle)] pt-5">
          <SupportiveQuestionCard
            question={currentCard.checkQuestion}
            ttsEnabled={ttsEnabled}
            ttsRate={ttsRate}
            savedAnswer={selectedAnswers[currentCard.checkQuestion.id] ?? ''}
            savedCorrect={resultsByStep[currentCard.checkQuestion.id]}
            savedHints={hintsUsed[currentCard.checkQuestion.id] ?? 0}
            savedAttempts={attemptsByStep[currentCard.checkQuestion.id] ?? 0}
            onSubmitAnswer={handleSubmitCheck}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous Card</span>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {stepIdx < cards.length - 1 ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setStepIdx((i) => Math.min(cards.length - 1, i + 1))}
              >
                <span>Next Card</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <>
                <Button type="button" variant="primary" size="sm" onClick={handleCompleteDiscover}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isDone ? 'Lesson Completed · Review Again' : 'Complete Discover Stage'}</span>
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={onContinueToExplore}>
                  <span>Continue to Explore Lab</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
