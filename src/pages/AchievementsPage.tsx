import React, { useState } from 'react';
import { Award, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import {
  evaluateAdventureMilestones,
} from '../algorithms/milestoneEngine';
import { ACHIEVEMENTS } from '../constants/achievements';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import { AchievementCategory } from '../types';
import { CollectionBookPanel } from '../components/adventure/CollectionBookPanel';
import { MilestoneBadgeSvg } from '../components/adventure/MilestoneBadgeSvg';
import { Card } from '../components/ui/Card';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SectionHeader } from '../components/ui/SectionHeader';
import { EmptyState, SegmentedControl } from '../components/ui/SegmentedControl';
import { isFullAdventureActive } from '../utils/presentation';

export interface AchievementsPageProps {
  workspace: StudentWorkspaceSnapshot;
}

type AchievementsViewTab = 'achievements' | 'milestones' | 'collection';
type AchievementCategoryFilter = 'all' | AchievementCategory;
type AchievementStatusFilter = 'all' | 'earned' | 'locked';

const VIEW_TABS: { value: AchievementsViewTab; label: string }[] = [
  { value: 'achievements', label: 'Achievements' },
  { value: 'milestones', label: 'Adventure Milestones' },
  { value: 'collection', label: 'Collection Book' },
];

const CATEGORY_OPTIONS: { value: AchievementCategoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'mastery', label: 'Mastery' },
  { value: 'consistency', label: 'Consistency' },
  { value: 'exploration', label: 'Exploration' },
  { value: 'focus', label: 'Focus' },
];

const STATUS_OPTIONS: { value: AchievementStatusFilter; label: string }[] = [
  { value: 'all', label: 'All Status' },
  { value: 'earned', label: 'Earned' },
  { value: 'locked', label: 'Locked' },
];

export const AchievementsPage: React.FC<AchievementsPageProps> = ({ workspace }) => {
  const [activeTab, setActiveTab] = useState<AchievementsViewTab>('achievements');
  const [categoryFilter, setCategoryFilter] = useState<AchievementCategoryFilter>('all');
  const [statusFilter, setStatusFilter] = useState<AchievementStatusFilter>('all');

  const isFullAdventure = isFullAdventureActive(workspace.profile.settings);
  const reducedMotion = workspace.profile.settings.reducedMotion;

  const unlockedCount = ACHIEVEMENTS.filter((ach) =>
    Boolean(workspace.achievements[ach.id]?.unlockedAt)
  ).length;

  const milestoneEval = evaluateAdventureMilestones({
    profile: workspace.profile,
    nodeProgress: workspace.nodeProgress,
    learningHistory: workspace.learningHistory,
    processedCompletions: [],
    skillMastery: workspace.skillMastery,
    conceptMastery: workspace.conceptMastery,
    timestampIso: workspace.profile.updatedAt,
  });
  const unlockedMilestonesCount = milestoneEval.statuses.filter((s) => s.unlocked).length;

  const visible = ACHIEVEMENTS.filter((item) => {
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const isEarned = Boolean(workspace.achievements[item.id]?.unlockedAt);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'earned' && isEarned) ||
      (statusFilter === 'locked' && !isEarned);
    return matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Expedition Honors"
        title="Achievements & Collection"
        subtitle={`Track verified milestones (${unlockedMilestonesCount}/${milestoneEval.statuses.length}), achievements (${unlockedCount}/${ACHIEVEMENTS.length}), and your Adventure Collection Book.`}
        action={
          <SegmentedControl
            ariaLabel="Switch achievements and collection view"
            options={VIEW_TABS}
            value={activeTab}
            onChange={setActiveTab}
          />
        }
      />

      {activeTab === 'achievements' ? (
        <div className="space-y-6">
          <ExpandableSection
            title="Filter achievements"
            summary={`${visible.length} of ${ACHIEVEMENTS.length} shown`}
            defaultOpen={isFullAdventure}
            reducedMotion={reducedMotion}
          >
            <div className="flex flex-wrap items-center gap-2">
              <SegmentedControl
                ariaLabel="Filter achievements by unlock status"
                options={STATUS_OPTIONS}
                value={statusFilter}
                onChange={setStatusFilter}
              />
              <SegmentedControl
                ariaLabel="Filter achievements by category"
                options={CATEGORY_OPTIONS}
                value={categoryFilter}
                onChange={setCategoryFilter}
              />
            </div>
          </ExpandableSection>

          {visible.length === 0 ? (
            <EmptyState
              icon={<Award className="h-6 w-6" aria-hidden="true" />}
              title="No matching achievements"
              description="No achievements match the selected status and category filters yet."
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {visible.map((ach) => {
                const progress = workspace.achievements[ach.id];
                const current = progress?.currentCount ?? 0;
                const unlockedAt = progress?.unlockedAt ?? null;
                const isUnlocked = Boolean(unlockedAt);
                const unlockedDateLabel = unlockedAt
                  ? new Date(unlockedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : null;

                return (
                  <Card
                    key={ach.id}
                    variant={isUnlocked ? 'adventure' : 'default'}
                    padding="md"
                    className={`space-y-4 ${
                      isUnlocked ? 'border-emerald-500/45' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-[var(--text-muted)] capitalize">
                          {ach.category} ·{' '}
                          <span className="font-mono-tabular font-semibold text-[var(--accent-gold)]">
                            +{ach.xpBonus} XP · +{ach.coinBonus} Coins
                          </span>
                        </p>
                        <h3 className="text-lg font-semibold text-[var(--text-primary)]">{ach.title}</h3>
                        <p className="text-sm text-[var(--text-secondary)]">{ach.description}</p>
                      </div>

                      <div className="shrink-0 text-right">
                        {isUnlocked ? (
                          <div className="space-y-0.5 rounded-lg border border-emerald-400/50 bg-emerald-50/70 dark:bg-emerald-950/35 px-2.5 py-1.5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              <span>Earned</span>
                            </span>
                            {unlockedDateLabel ? (
                              <p className="text-[11px] text-[var(--text-muted)]">{unlockedDateLabel}</p>
                            ) : null}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]">
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Locked</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <ProgressBar
                      size="sm"
                      label="Milestone Progress"
                      value={current}
                      max={ach.targetCount}
                      valueLabel={`${Math.min(current, ach.targetCount)} / ${ach.targetCount}`}
                    />
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {activeTab === 'milestones' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {milestoneEval.statuses.map((st) => {
            const def = st.definition;
            return (
              <Card
                key={def.id}
                variant={st.unlocked ? 'adventure' : 'default'}
                padding="md"
                className={`space-y-4 ${st.unlocked ? 'border-emerald-500/45' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <MilestoneBadgeSvg iconKey={def.iconKey} unlocked={st.unlocked} size="md" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                        {def.accomplishmentTag}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          st.unlocked
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {st.unlocked ? 'Unlocked' : 'In Progress'}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">{def.name}</h3>
                    <p className="text-sm text-[var(--text-secondary)]">{def.description}</p>
                    {def.optionalCosmeticName ? (
                      <p className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                        <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                        <span>Reward Cosmetic: {def.optionalCosmeticName}</span>
                      </p>
                    ) : null}
                  </div>
                </div>
                <ProgressBar
                  size="sm"
                  label={def.requirementLabel}
                  value={st.currentCount}
                  max={def.targetCount}
                  valueLabel={`${st.currentCount} / ${def.targetCount}`}
                />
              </Card>
            );
          })}
        </div>
      ) : null}

      {activeTab === 'collection' ? <CollectionBookPanel workspace={workspace} /> : null}
    </div>
  );
};
