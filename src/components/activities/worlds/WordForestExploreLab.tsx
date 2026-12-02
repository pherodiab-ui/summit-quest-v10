import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Trees } from 'lucide-react';
import { MORPHOLOGY_LAB_PRESETS } from '../../../constants/wordForestContent';
import { WORD_FOREST_ENTRIES } from '../../../constants/wordForestDataset';
import type { ActivitySessionRecord } from '../../../types';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { ExpandableSection } from '../../ui/ExpandableSection';
import { StageRouterProps } from '../stageRegistry';
import { SupportiveAudioControl } from './shared/SupportiveAudioControl';

export interface WordForestExploreLabProps {
  routerProps: StageRouterProps;
  prefix: string;
  onContinueToPractice: () => void;
}

const VARIANT_EXAMPLES = WORD_FOREST_ENTRIES.filter(
  (e) => (e.spellingVariants?.length ?? 0) > 0
).slice(0, 6);

export const WordForestExploreLab: React.FC<WordForestExploreLabProps> = ({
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

  const [selectedId, setSelectedId] = useState<string>(MORPHOLOGY_LAB_PRESETS[0].id);
  const [regionMode, setRegionMode] = useState<'us' | 'uk'>('us');
  const [inspectedIds, setInspectedIds] = useState<string[]>(
    () => existing?.completedMissionIds ?? [MORPHOLOGY_LAB_PRESETS[0].id]
  );
  const [labDone, setLabDone] = useState<boolean>(() => existing?.status === 'completed');

  const activePreset =
    MORPHOLOGY_LAB_PRESETS.find((p) => p.id === selectedId) ?? MORPHOLOGY_LAB_PRESETS[0];

  const handleSelectPreset = async (presetId: string) => {
    setSelectedId(presetId);
    const nextInspected = inspectedIds.includes(presetId)
      ? inspectedIds
      : [...inspectedIds, presetId];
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
        conceptId: 'greek-latin-roots',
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
        className="space-y-5 border-t-[3px] border-t-[var(--world-word)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--world-word)]">
              <Trees className="h-4 w-4" aria-hidden="true" />
              <span>Morphology &amp; Variant Canopy Lab</span>
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Explore Prefix + Root + Suffix Building Blocks
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {fullAdventure
                ? 'Inspect at least 3 word assemblies to see how Greek and Latin roots combine cleanly, then compare US and UK regional spellings.'
                : 'Select 3+ word assemblies to inspect prefixes, roots, and suffixes.'}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
            {inspectedIds.length} / {MORPHOLOGY_LAB_PRESETS.length} inspected
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {MORPHOLOGY_LAB_PRESETS.map((preset) => {
            const active = preset.id === activePreset.id;
            const visited = inspectedIds.includes(preset.id);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-sm font-medium cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : visited
                    ? 'border-emerald-300 dark:border-emerald-800 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {preset.combinedWord} {visited ? '✓' : ''}
              </button>
            );
          })}
        </div>

        <SupportiveAudioControl
          text={`${activePreset.combinedWord}. ${activePreset.combinedMeaning}`}
          defaultRate={ttsRate}
          label={`Listen to "${activePreset.combinedWord}"`}
          visualFallbackText={`Visual breakdown — ${activePreset.prefix} (${activePreset.prefixMeaning}) + ${activePreset.root} (${activePreset.rootMeaning})${
            activePreset.suffix ? ` + ${activePreset.suffix} (${activePreset.suffixRole})` : ''
          }`}
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Prefix
            </span>
            <p className="text-base font-bold text-[var(--accent-primary)]">{activePreset.prefix}</p>
            <p className="text-xs text-[var(--text-secondary)]">{activePreset.prefixMeaning}</p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Root
            </span>
            <p className="text-base font-bold text-[var(--text-primary)]">{activePreset.root}</p>
            <p className="text-xs text-[var(--text-secondary)]">{activePreset.rootMeaning}</p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Suffix / Role
            </span>
            <p className="text-base font-bold text-emerald-700 dark:text-emerald-300">
              {activePreset.suffix || '(base noun)'}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">{activePreset.suffixRole}</p>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-4">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Combined word: <span className="text-[var(--accent-primary)]">{activePreset.combinedWord}</span>
          </p>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{activePreset.combinedMeaning}</p>
        </div>

        {/* Regional spelling correspondence viewer */}
        <ExpandableSection
          title="Accepted US & UK Spelling Pairs"
          summary={`${VARIANT_EXAMPLES.length} regional pairs`}
          defaultOpen={fullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setRegionMode('us')}
                  className={`min-h-[34px] rounded-md px-3 text-xs font-semibold cursor-pointer ${
                    regionMode === 'us'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  US Convention
                </button>
                <button
                  type="button"
                  onClick={() => setRegionMode('uk')}
                  className={`min-h-[34px] rounded-md px-3 text-xs font-semibold cursor-pointer ${
                    regionMode === 'uk'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  UK Convention
                </button>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              {VARIANT_EXAMPLES.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                >
                  <p className="font-semibold text-[var(--text-primary)]">
                    {regionMode === 'us' ? entry.word : entry.spellingVariants?.[0] ?? entry.word}
                  </p>
                  <p className="text-[var(--text-muted)]">{entry.spellingPattern}</p>
                </div>
              ))}
            </div>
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
