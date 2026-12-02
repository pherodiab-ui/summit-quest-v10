import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Waves } from 'lucide-react';
import { SOUND_ISLAND_WORDS } from '../../../constants/soundIslandContent';
import type { ActivitySessionRecord } from '../../../types';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { ExpandableSection } from '../../ui/ExpandableSection';
import { StageRouterProps } from '../stageRegistry';
import { SupportiveAudioControl } from './shared/SupportiveAudioControl';

export interface SoundIslandExploreLabProps {
  routerProps: StageRouterProps;
  prefix: string;
  onContinueToPractice: () => void;
}

const FEATURED_LAB_WORDS = SOUND_ISLAND_WORDS.filter((w) =>
  ['sw-ship', 'sw-blend', 'sw-knight', 'sw-dolphin', 'sw-thought', 'sw-evening', 'sw-architecture'].includes(
    w.id
  )
);

export const SoundIslandExploreLab: React.FC<SoundIslandExploreLabProps> = ({
  routerProps,
  prefix,
  onContinueToPractice,
}) => {
  const {
    profileId,
    worldId,
    levelId,
    activitySessions,
    ttsRate,
    reducedMotion,
    isFullAdventure,
    onSaveSession,
    onCompleteActivity,
  } = routerProps;
  const fullAdventure = Boolean(isFullAdventure);
  const activityId = `${prefix}-explore-missions`;
  const existing = activitySessions[activityId];

  const [selectedWordId, setSelectedWordId] = useState<string>(FEATURED_LAB_WORDS[0].id);
  const [viewMode, setViewMode] = useState<'phonemes' | 'syllables' | 'letters'>('phonemes');
  const [inspectedIds, setInspectedIds] = useState<string[]>(
    () => existing?.completedMissionIds ?? [FEATURED_LAB_WORDS[0].id]
  );
  const [labDone, setLabDone] = useState<boolean>(() => existing?.status === 'completed');

  const activeWord =
    FEATURED_LAB_WORDS.find((w) => w.id === selectedWordId) ?? FEATURED_LAB_WORDS[0];

  const handleSelectWord = async (wordId: string) => {
    setSelectedWordId(wordId);
    const nextInspected = inspectedIds.includes(wordId)
      ? inspectedIds
      : [...inspectedIds, wordId];
    setInspectedIds(nextInspected);

    const nowIso = new Date().toISOString();
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: nextInspected.length,
      totalSteps: 3,
      difficulty: 'beginner',
      questionIds: [],
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: nextInspected,
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType: 'supportive-lab',
      status: labDone ? 'completed' : 'in_progress',
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
    await onSaveSession(record);
  };

  const handleCompleteLab = async () => {
    const nowIso = new Date().toISOString();
    const session: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: 3,
      totalSteps: 3,
      difficulty: 'beginner',
      questionIds: [],
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: inspectedIds,
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType: 'supportive-lab',
      status: 'completed',
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
    await onSaveSession(session);
    await onCompleteActivity(
      {
        completionEventId: session.completionEventId,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: 'phoneme-segmentation',
        activityType: 'supportive-lab',
        difficulty: 1,
        correctAnswers: Math.max(1, inspectedIds.length),
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: nowIso,
      },
      { completesLevel: false }
    );
    setLabDone(true);
  };

  return (
    <div className="space-y-6">
      <Card
        variant="learning"
        padding="lg"
        className="space-y-5 border-t-[3px] border-t-[var(--world-sound)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--world-sound)]">
              <Waves className="h-4 w-4" aria-hidden="true" />
              <span>Acoustic &amp; Grapheme Inspector Lab</span>
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Compare Letters, Syllables, and Speech Sounds
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {fullAdventure
                ? 'Inspect at least 3 words below and switch between Phonemes, Syllables, and Alphabet Letters to see why English spelling is not strictly 1 letter = 1 sound.'
                : 'Select 3+ words and switch between Phonemes, Syllables, and Letters.'}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
            {inspectedIds.length} / {FEATURED_LAB_WORDS.length} inspected
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {FEATURED_LAB_WORDS.map((w) => {
            const active = w.id === activeWord.id;
            const visited = inspectedIds.includes(w.id);
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => handleSelectWord(w.id)}
                className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-sm font-medium cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : visited
                    ? 'border-emerald-300 dark:border-emerald-800 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {w.word} {visited ? '✓' : ''}
              </button>
            );
          })}
        </div>

        <SupportiveAudioControl
          text={`${activeWord.word}. Syllables: ${activeWord.syllables.join(', ')}.`}
          defaultRate={ttsRate}
          label={`Listen to "${activeWord.word}"`}
          visualFallbackText={`Visual metadata — Syllables: ${activeWord.syllables.join(
            ' · '
          )} | Phonemes: ${activeWord.phonemes.join(' ')}`}
        />

        {/* View switcher */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sound inspection lens">
          {[
            { id: 'phonemes' as const, label: `Phonemes (${activeWord.phonemeCount} speech sounds)` },
            { id: 'syllables' as const, label: `Syllables (${activeWord.syllableCount} vowel beats)` },
            { id: 'letters' as const, label: `Letters (${activeWord.word.length} alphabet chars)` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={viewMode === tab.id}
              onClick={() => setViewMode(tab.id)}
              className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                viewMode === tab.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {(viewMode === 'phonemes'
              ? activeWord.phonemes
              : viewMode === 'syllables'
              ? activeWord.syllables
              : activeWord.word.split('')
            ).map((unit, idx) => (
              <span
                key={`${unit}-${idx}`}
                className="rounded-xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-4 py-2 text-base font-semibold text-[var(--text-primary)]"
              >
                {unit}
              </span>
            ))}
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{activeWord.patternLabel}</p>
        </div>

        <ExpandableSection
          title="Meaning & Dialect Notes"
          defaultOpen={fullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            <p>{activeWord.meaningHint}</p>
            {activeWord.dialectNote ? (
              <p className="italic text-[var(--text-muted)]">
                Regional pronunciation note: {activeWord.dialectNote}
              </p>
            ) : null}
          </div>
        </ExpandableSection>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={inspectedIds.length < 3}
            onClick={handleCompleteLab}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{labDone ? 'Explore Lab Completed' : 'Complete Explore Lab (Inspect 3+ Words)'}</span>
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onContinueToPractice}>
            <span>Continue to Practice / Capstone</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
};
