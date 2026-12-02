import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Sparkles } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { SUMMIT_CHAPTERS } from '../../constants/bossContent';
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

export interface SummitDiscoverPlayerProps {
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

const ACTIVITY_ID = 'mm-12-discover';

export const SummitDiscoverPlayer: React.FC<SummitDiscoverPlayerProps> = ({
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
  const [reviewedChapters, setReviewedChapters] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const [activeIdx, setActiveIdx] = useState<number>(existingSession?.currentStepIndex ?? 0);
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [eventId] = useState<string>(
    existingSession?.completionEventId ?? `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}`
  );
  const [isDone, setIsDone] = useState<boolean>(existingSession?.status === 'completed');

  const chapter = SUMMIT_CHAPTERS[Math.min(activeIdx, SUMMIT_CHAPTERS.length - 1)];

  const handleMarkReviewed = async (chapterId: string) => {
    const next = reviewedChapters.includes(chapterId)
      ? reviewedChapters
      : [...reviewedChapters, chapterId];
    setReviewedChapters(next);
    const allReviewed = SUMMIT_CHAPTERS.every((c) => next.includes(c.id));

    await onRecordConceptAttempt('summit-synthesis', worldId, levelId, 'intermediate', true);
    await onSaveSession({
      compositeId: `${profileId}::${ACTIVITY_ID}`,
      profileId,
      activityId: ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'discover',
      currentStepIndex: activeIdx,
      difficulty: 'intermediate',
      questionIds: SUMMIT_CHAPTERS.map((c) => c.id),
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: next,
      completionEventId: eventId,
      activityType: 'lesson',
      status: allReviewed ? 'completed' : 'in_progress',
      startedAt,
      updatedAt: new Date().toISOString(),
    });

    if (allReviewed && !isDone) {
      setIsDone(true);
      await onCompleteActivity(
        {
          completionEventId: eventId,
          profileId,
          worldId,
          levelId,
          activityId: ACTIVITY_ID,
          conceptId: 'summit-synthesis',
          activityType: 'lesson',
          difficulty: 2,
          correctAnswers: SUMMIT_CHAPTERS.length,
          incorrectAnswers: 0,
          attempts: 1,
          status: 'completed',
          completedAt: new Date().toISOString(),
        },
        { completesLevel: false }
      );
    }
  };

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Stage 12 Summit Discover · 6-Chapter Synthesis Guide</span>
          </p>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">{chapter.title}</h2>
        </div>
        <ReadAloudButton
          text={`${chapter.title}. ${chapter.subtitle}. ${chapter.description}`}
          enabled={ttsEnabled}
          rate={ttsRate}
          label="Read Chapter Briefing"
        />
      </div>

      <ProgressBar
        value={Math.round((reviewedChapters.length / SUMMIT_CHAPTERS.length) * 100)}
        max={100}
        label={`Chapters Reviewed (${reviewedChapters.length} / ${SUMMIT_CHAPTERS.length})`}
      />

      <ExpandableSection
        title={`Jump to Chapter (${SUMMIT_CHAPTERS.length} chapters)`}
        summary={`Chapter ${chapter.chapterNumber}: ${chapter.title}`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {SUMMIT_CHAPTERS.map((ch, idx) => {
            const reviewed = reviewedChapters.includes(ch.id);
            const active = idx === activeIdx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : reviewed
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {reviewed ? '✓ ' : ''}Chapter {ch.chapterNumber}
              </button>
            );
          })}
        </div>
      </ExpandableSection>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          {chapter.subtitle}
        </p>
        <p className="text-base font-medium text-[var(--text-primary)]">{chapter.description}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              void handleMarkReviewed(chapter.id);
              if (activeIdx < SUMMIT_CHAPTERS.length - 1) {
                setActiveIdx(activeIdx + 1);
              }
            }}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {reviewedChapters.includes(chapter.id)
                ? 'Chapter Verified'
                : 'Mark Chapter Ready & Continue'}
            </span>
          </Button>
        </div>
      </div>

      {isDone ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>All 6 Summit Chapters Reviewed! Open Summit Synthesis Explorer.</span>
          </div>
          <Button variant="primary" size="sm" onClick={onGoToExplore}>
            <span>Go to Summit Explore</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </Card>
  );
};
