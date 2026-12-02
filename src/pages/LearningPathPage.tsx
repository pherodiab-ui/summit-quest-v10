import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Info,
  Lock,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  buildManageableRevisionQueue,
  recommendConceptDifficulty,
} from '../algorithms/adaptiveDifficulty';
import { resolveConceptStatusBand } from '../algorithms/conceptMasteryEngine';
import { isNodeUnlocked } from '../algorithms/curriculum';
import { getActiveMisconceptions } from '../algorithms/misconceptionEngine';
import {
  buildPersonalizedRecommendations,
  getMasteredAndWeakSummary,
} from '../algorithms/recommendationEngine';
import { computeLearningJourneySummary } from '../algorithms/worldMapHelpers';
import { MASTERY_BAND_LABELS } from '../constants/adaptiveConfig';
import {
  getConceptDefinition,
  getConceptsGroupedByStage,
  MISCONCEPTION_DEFINITIONS,
} from '../constants/conceptRegistry';
import { WORLDS } from '../constants/worlds';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import type {
  AppRoute,
  EducationalConceptId,
  LearningRecommendation,
  LearningStageType,
  MasteryClassificationBand,
  RevisionSessionMode,
  RevisionSessionState,
  WorldId,
} from '../types';
import { LearningUniverseMap } from '../components/adventure/LearningUniverseMap';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ReadAloudButton } from '../components/ui/ReadAloudButton';
import { SectionHeader } from '../components/ui/SectionHeader';
import { isFullAdventureActive } from '../utils/presentation';

export interface LearningPathPageProps {
  workspace: StudentWorkspaceSnapshot;
  activeRevisionSession: RevisionSessionState | null;
  onNavigate: (
    route: AppRoute,
    worldId?: WorldId,
    levelId?: string,
    stageType?: LearningStageType,
    extra?: { conceptId?: string; revisionMode?: RevisionSessionMode }
  ) => void;
}

function getBandVisual(band: MasteryClassificationBand): {
  icon: React.ReactNode;
  textClass: string;
} {
  switch (band) {
    case 'mastered':
      return {
        icon: <Award className="h-4 w-4 text-emerald-700 dark:text-emerald-300 shrink-0" aria-hidden="true" />,
        textClass: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'proficient':
      return {
        icon: <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />,
        textClass: 'text-emerald-700 dark:text-emerald-300',
      };
    case 'developing':
      return {
        icon: <Sparkles className="h-4 w-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />,
        textClass: 'text-[var(--accent-primary)]',
      };
    case 'needs-practice':
      return {
        icon: <Target className="h-4 w-4 text-amber-700 dark:text-amber-300 shrink-0" aria-hidden="true" />,
        textClass: 'text-amber-700 dark:text-amber-300',
      };
    default:
      return {
        icon: <Circle className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />,
        textClass: 'text-[var(--text-muted)]',
      };
  }
}

const ALL_WORLD_NODES = WORLDS.flatMap((w) => w.nodes);

export const LearningPathPage: React.FC<LearningPathPageProps> = ({
  workspace,
  activeRevisionSession,
  onNavigate,
}) => {
  const { profile, nodeProgress, conceptMastery, revisionQueue } = workspace;
  const isFullAdventure = isFullAdventureActive(profile.settings);
  const reducedMotion = profile.settings.reducedMotion;
  const [worldFilter, setWorldFilter] = useState<WorldId | 'all'>('all');
  const [stageFilter, setStageFilter] = useState<number | 'all'>('all');
  const [whyOpen, setWhyOpen] = useState(false);

  const recommendations = useMemo(
    () =>
      buildPersonalizedRecommendations({
        workspace,
        unfinishedRevisionSession: activeRevisionSession,
      }),
    [workspace, activeRevisionSession]
  );

  const topRec = recommendations[0] ?? null;
  const secondaryRecs = recommendations.slice(1, 5);
  const summary = useMemo(
    () => getMasteredAndWeakSummary(conceptMastery, worldFilter),
    [conceptMastery, worldFilter]
  );
  const groupedStages = useMemo(() => getConceptsGroupedByStage(worldFilter), [worldFilter]);
  const queuedItems = useMemo(
    () => buildManageableRevisionQueue(revisionQueue, conceptMastery, nodeProgress),
    [revisionQueue, conceptMastery, nodeProgress]
  );

  const journeySummary = useMemo(
    () => computeLearningJourneySummary(nodeProgress),
    [nodeProgress]
  );

  const [selectedConceptId, setSelectedConceptId] = useState<EducationalConceptId>(
    topRec?.conceptId ?? 'angle-types'
  );

  const launchRecommendation = (rec: LearningRecommendation) => {
    if (rec.stageType === 'revision-camp') {
      onNavigate('revision-camp', rec.worldId, rec.levelId, undefined, {
        conceptId: rec.conceptId,
        revisionMode: rec.revisionMode ?? 'recommended',
      });
      return;
    }
    onNavigate('level-detail', rec.worldId, rec.levelId, rec.stageType);
  };

  const selectedDef = getConceptDefinition(selectedConceptId);
  const selectedRec = conceptMastery?.[selectedConceptId];
  const selectedBand = resolveConceptStatusBand(selectedRec);
  const selectedBandVisual = getBandVisual(selectedBand);
  const selectedNode = ALL_WORLD_NODES.find((n) => n.id === selectedDef.levelId);
  const selectedWorldName =
    WORLDS.find((w) => w.id === selectedDef.worldId)?.name ?? selectedDef.worldId;
  const selectedUnlocked = selectedNode ? isNodeUnlocked(selectedNode, nodeProgress) : false;
  const selectedDiff = recommendConceptDifficulty({
    conceptRecord: selectedRec,
    preferences: profile.adaptivePreferences,
  });
  const selectedMiscs = selectedRec
    ? getActiveMisconceptions(selectedRec.activeMisconceptions)
    : [];
  const selectedQueueItem = revisionQueue.find(
    (q) => q.conceptId === selectedConceptId || (!q.conceptId && q.nodeId === selectedDef.levelId)
  );

  const visibleGroups =
    stageFilter === 'all'
      ? groupedStages
      : groupedStages.filter((g) => g.stageNumber === stageFilter);

  const distinctStageNumbers = Array.from(
    new Set(groupedStages.map((g) => g.stageNumber))
  ).sort((a, b) => a - b);

  const recommendedWorldName = topRec
    ? WORLDS.find((w) => w.id === topRec.worldId)?.name ?? topRec.worldId
    : 'Math Mountain';

  const pathSpeechText = topRec
    ? `Your Learning Path. Overall universe completion: ${journeySummary.weightedPercentLabel}, with ${journeySummary.completedStages} of ${journeySummary.totalStages} stages completed and ${journeySummary.starsEarned} of ${journeySummary.maxStars} stars earned across ${journeySummary.completedWorldsCount} completed worlds. Top recommendation: ${topRec.title} in ${recommendedWorldName}. ${topRec.reason}`
    : `Your Learning Path across all six SummitQuest educational worlds. Overall completion: ${journeySummary.weightedPercentLabel}.`;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Adventure Progress & Guidance"
        title="My Learning Path"
        subtitle="Track your progress across all six educational worlds and launch your next recommended adventure."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              onClick={() =>
                onNavigate(
                  'revision-camp',
                  worldFilter === 'all' ? 'math-mountain' : worldFilter,
                  undefined,
                  undefined,
                  {
                    revisionMode: 'recommended',
                  }
                )
              }
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Enter Revision Camp</span>
            </Button>
            <ReadAloudButton
              text={pathSpeechText}
              enabled={profile.settings.ttsEnabled}
              rate={profile.settings.ttsRate}
              label="Read Path Brief"
            />
          </div>
        }
      />

      {/* Top Recommendation & Why Drawer */}
      {topRec ? (
        <Card variant="adventure" padding="lg" className="space-y-4 border-[var(--accent-primary)] sq-topo-backdrop">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                Top Recommended Next Step · Est. {topRec.estimatedMinutes} min
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                {topRec.title}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">{topRec.reason}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button variant="primary" size="lg" onClick={() => launchRecommendation(topRec)}>
                <span>Start Now</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-expanded={whyOpen}
                onClick={() => setWhyOpen((v) => !v)}
              >
                <Info className="h-4 w-4" aria-hidden="true" />
                <span>Why this is recommended</span>
                {whyOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>
            </div>
          </div>

          {whyOpen ? (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-sm text-[var(--text-secondary)] space-y-1.5">
              <p className="font-semibold text-[var(--text-primary)]">
                Adaptive Recommendation Rationale
              </p>
              <p>{topRec.details}</p>
              <p className="text-xs font-mono-tabular text-[var(--text-muted)]">
                Suggested difficulty: {topRec.suggestedDifficulty} · Target stage:{' '}
                {topRec.levelId}
              </p>
            </div>
          ) : null}
        </Card>
      ) : null}

      {/* Compact Overall Learning Journey Summary */}
      <section aria-label="Overall learning journey summary" className="space-y-4">
        <Card variant="adventure" padding="md" className="space-y-3">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:items-center">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-muted)]">Overall Curriculum</p>
              <p className="font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
                {journeySummary.weightedPercentLabel}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-muted)]">Stages Completed</p>
              <p className="font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
                {journeySummary.completedStages}
                <span className="text-sm font-medium text-[var(--text-muted)]">
                  {' '}
                  / {journeySummary.totalStages}
                </span>
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-muted)]">Stars Earned</p>
              <p className="font-mono-tabular text-2xl font-bold text-amber-600 dark:text-amber-300">
                {journeySummary.starsEarned}
                <span className="text-sm font-medium text-[var(--text-muted)]">
                  {' '}
                  / {journeySummary.maxStars} ★
                </span>
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-muted)]">Worlds Completed</p>
              <p className="font-mono-tabular text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {journeySummary.completedWorldsCount}
                <span className="text-sm font-medium text-[var(--text-muted)]">
                  {' '}
                  / {journeySummary.totalWorldsCount}
                </span>
              </p>
            </div>
            <div className="col-span-2 sm:col-span-3 lg:col-span-1 flex items-center justify-between gap-2 lg:flex-col lg:items-start lg:justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                  Recommended Next
                </p>
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {topRec ? `${recommendedWorldName}` : 'Math Mountain'}
                </p>
              </div>
              {topRec ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => launchRecommendation(topRec)}
                  className="shrink-0"
                >
                  <span>Go</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          </div>

          <ProgressBar
            label="Stage-Weighted Universe Completion"
            value={journeySummary.completedStages}
            max={Math.max(1, journeySummary.totalStages)}
            valueLabel={`${journeySummary.completedStages} / ${journeySummary.totalStages} stages (${journeySummary.weightedPercentLabel})`}
          />
        </Card>

        {/* Interactive World Progress Map */}
        <LearningUniverseMap
          nodeProgress={nodeProgress}
          recentWorldId={profile.lastAccessed?.worldId}
          recommendedWorldId={topRec?.worldId}
          overallCompleted={journeySummary.completedStages}
          overallTotal={journeySummary.totalStages}
          overallStars={journeySummary.starsEarned}
          overallMaxStars={journeySummary.maxStars}
          calmFocusMode={profile.settings.calmFocusMode}
          reducedMotion={profile.settings.reducedMotion}
          variant="progress"
          onEnterWorld={(worldId) => onNavigate('world-detail', worldId)}
        />
      </section>

      {/* Detailed Mastery Summary, Secondary Recommendations & Revision Queue */}
      <ExpandableSection
        title="Detailed Progress, Recommendations & Revision Queue"
        summary={`${summary.strengths.length} understood · ${queuedItems.length} in revision queue`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <div className="space-y-6">
          <section aria-label="Concept mastery summary">
            <Card padding="md">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Demonstrated / Understood
              </p>
              <p className="font-mono-tabular text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {summary.strengths.length}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-muted)]">Currently Learning</p>
              <p className="font-mono-tabular text-2xl font-bold text-[var(--accent-primary)]">
                {summary.developing.length}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Ready for More Practice
              </p>
              <p className="font-mono-tabular text-2xl font-bold text-amber-700 dark:text-amber-300">
                {summary.needsPractice.length}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-muted)]">Not Explored Yet</p>
              <p className="font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
                {summary.unassessedCount}
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* Secondary Recommendations + Spaced Revision Queue */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card padding="md" className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <Compass className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold">Recommended Activities</h2>
          </div>

          {secondaryRecs.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              Explore Stage 01 Discover lessons or try a Revision Camp mix to build personalized
              suggestions here.
            </p>
          ) : (
            <div className="space-y-3">
              {secondaryRecs.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5"
                >
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <p className="text-sm font-bold text-[var(--text-primary)]">{rec.title}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{rec.reason}</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => launchRecommendation(rec)}>
                    <span>Open</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card padding="md" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <CalendarClock className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="text-lg font-semibold">Spaced Revision Queue</h2>
            </div>
            <span className="font-mono-tabular text-xs font-medium text-[var(--text-muted)]">
              Up to 5 items shown
            </span>
          </div>

          {queuedItems.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              No overdue concepts right now. Practicing any Math Mountain concept automatically
              schedules gentle recall reviews here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {queuedItems.map((entry) => (
                <div
                  key={entry.item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {entry.item.topicTitle}
                    </p>
                    <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                      {entry.isDue ? 'Due now' : `Next: ${entry.item.dueDate.slice(0, 10)}`} ·{' '}
                      {entry.item.intervalDays}d ladder
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      onNavigate('revision-camp', entry.item.worldId, entry.item.nodeId, undefined, {
                        conceptId: entry.item.conceptId,
                        revisionMode: entry.item.conceptId ? 'concept' : 'recommended',
                      })
                    }
                  >
                    <span>Review</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
          </section>
        </div>
      </ExpandableSection>

      {/* Concept Mastery Map + Inspector */}
      <ExpandableSection
        title="Concept Mastery Map Across Worlds"
        summary="Inspect individual concepts and prerequisites"
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <section className="space-y-4" aria-label="Cross-world concept mastery map">
          <p className="text-sm text-[var(--text-secondary)]">
            Filter by world or stage, then select any concept to inspect evidence, prerequisites, and Revision Camp options.
          </p>

        {/* World filter bar */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter concepts by world">
          {(
            [
              { id: 'all' as const, name: 'All Worlds' },
              ...WORLDS.map((w) => ({ id: w.id as WorldId, name: w.name })),
            ] as const
          ).map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => {
                setWorldFilter(entry.id);
                setStageFilter('all');
                if (entry.id !== 'all') {
                  const firstGroup = getConceptsGroupedByStage(entry.id)[0];
                  if (firstGroup?.concepts[0]) {
                    setSelectedConceptId(firstGroup.concepts[0].conceptId);
                  }
                }
              }}
              className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                worldFilter === entry.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {entry.name}
            </button>
          ))}
        </div>

        {/* Stage filter bar */}
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter concepts by stage">
          <button
            type="button"
            onClick={() => setStageFilter('all')}
            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              stageFilter === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            All Stages
          </button>
          {distinctStageNumbers.map((stageNum) => (
            <button
              key={stageNum}
              type="button"
              onClick={() => setStageFilter(stageNum)}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-mono-tabular text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                stageFilter === stageNum
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              S{String(stageNum).padStart(2, '0')}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Concept Grid */}
          <div className="lg:col-span-7 space-y-5">
            {visibleGroups.map((group) => {
              const stageNode = ALL_WORLD_NODES.find((n) => n.id === group.levelId);
              const worldTitle = WORLDS.find((w) => w.id === group.worldId)?.name ?? group.worldId;
              const unlocked = stageNode ? isNodeUnlocked(stageNode, nodeProgress) : false;
              return (
                <Card key={`${group.worldId}-${group.levelId}`} padding="md" className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {unlocked ? (
                        <BookOpen
                          className="h-4 w-4 text-[var(--accent-primary)] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Lock
                          className="h-4 w-4 text-[var(--text-muted)] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <h3 className="text-base font-bold text-[var(--text-primary)]">
                        {worldTitle} · Stage {String(group.stageNumber).padStart(2, '0')} ·{' '}
                        {stageNode?.title ?? group.levelId}
                      </h3>
                    </div>
                    <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                      {unlocked ? `${group.concepts.length} concepts` : 'Locked'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {group.concepts.map((c) => {
                      const rec = conceptMastery?.[c.conceptId];
                      const band = resolveConceptStatusBand(rec);
                      const vis = getBandVisual(band);
                      const isSel = c.conceptId === selectedConceptId;
                      return (
                        <button
                          key={c.conceptId}
                          type="button"
                          onClick={() => setSelectedConceptId(c.conceptId)}
                          className={`rounded-xl border p-3 text-left transition-colors cursor-pointer space-y-1 ${
                            isSel
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {c.displayName}
                            </span>
                            {rec ? (
                              <span className="font-mono-tabular text-xs font-bold text-[var(--text-primary)] shrink-0">
                                {rec.masteryPercent}%
                              </span>
                            ) : null}
                          </div>
                          <div className={`inline-flex items-center gap-1.5 text-xs ${vis.textClass}`}>
                            {vis.icon}
                            <span>{MASTERY_BAND_LABELS[band].shortTag}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Concept Inspector */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <Card padding="lg" className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                  {selectedWorldName} · Stage {String(selectedDef.stageNumber).padStart(2, '0')} Inspector
                </p>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">
                  {selectedDef.displayName}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {selectedDef.shortDescription}
                </p>
              </div>

              <div className={`inline-flex items-center gap-2 text-sm font-semibold ${selectedBandVisual.textClass}`}>
                {selectedBandVisual.icon}
                <span>{MASTERY_BAND_LABELS[selectedBand].studentLabel}</span>
              </div>

              <ProgressBar
                label="Concept Mastery & Evidence Confidence"
                value={selectedRec?.masteryPercent ?? 0}
                max={100}
                valueLabel={
                  selectedRec
                    ? `${selectedRec.masteryPercent}% mastery · ${selectedRec.confidencePercent ?? 0}% confidence`
                    : 'Not yet practiced'
                }
              />

              <dl className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-xs">
                <div>
                  <dt className="text-[var(--text-muted)]">Attempts / Independent</dt>
                  <dd className="font-mono-tabular font-semibold text-[var(--text-primary)] mt-0.5">
                    {selectedRec ? selectedRec.correctCount + selectedRec.incorrectCount : 0} /{' '}
                    {selectedRec?.independentSuccessCount ?? 0}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Suggested Difficulty</dt>
                  <dd className="font-semibold text-[var(--text-primary)] capitalize mt-0.5">
                    {selectedDiff.difficulty}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Next Scheduled Review</dt>
                  <dd className="font-mono-tabular font-semibold text-[var(--text-primary)] mt-0.5">
                    {selectedQueueItem ? selectedQueueItem.dueDate.slice(0, 10) : 'On next practice'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Stage Access</dt>
                  <dd className="font-semibold text-[var(--text-primary)] mt-0.5">
                    {selectedUnlocked ? 'Unlocked' : 'Locked'}
                  </dd>
                </div>
              </dl>

              {selectedMiscs.length > 0 ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-1">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Supportive Focus Note
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {MISCONCEPTION_DEFINITIONS[selectedMiscs[0].misconceptionId]?.supportiveGuidance}
                  </p>
                </div>
              ) : null}

              {selectedDef.prerequisiteConceptIds.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Builds On Prerequisites
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDef.prerequisiteConceptIds.map((preId) => {
                      const preDef = getConceptDefinition(preId);
                      return (
                        <button
                          key={preId}
                          type="button"
                          onClick={() => setSelectedConceptId(preId)}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                        >
                          {preDef.displayName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                {selectedUnlocked ? (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        onNavigate('level-detail', selectedDef.worldId, selectedDef.levelId, 'discover')
                      }
                    >
                      <span>Open Stage {String(selectedDef.stageNumber).padStart(2, '0')}</span>
                    </Button>
                    {selectedDef.generatorSupport ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          onNavigate('revision-camp', selectedDef.worldId, selectedDef.levelId, undefined, {
                            conceptId: selectedDef.conceptId,
                            revisionMode: 'concept',
                          })
                        }
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Practice in Revision Camp</span>
                      </Button>
                    ) : (
                      <p className="text-xs text-[var(--text-secondary)] w-full">
                        Capstone synthesis is practiced directly in the Stage Boss Battle.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Complete earlier {selectedWorldName} stages to unlock Stage{' '}
                    {String(selectedDef.stageNumber).padStart(2, '0')}.
                  </p>
                )}
              </div>
            </Card>
          </div>
          </div>
        </section>
      </ExpandableSection>
    </div>
  );
};
