import React, { useState } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { getCompanionEvolutionSummary } from '../../algorithms/companionEngine';
import { getWorldCompletionStats } from '../../algorithms/curriculum';
import { computeEducationalMetricsSnapshot, evaluateAdventureMilestones } from '../../algorithms/milestoneEngine';
import { COMPANIONS, COMPANION_EVOLUTION_CONFIG } from '../../constants/companions';
import { SHOP_CATEGORY_LABELS, SHOP_ITEMS } from '../../constants/shopItems';
import { WORLDS } from '../../constants/worlds';
import { StudentWorkspaceSnapshot } from '../../storage/studentRepository';
import { ShopCategory } from '../../types';
import { Card } from '../ui/Card';
import { CompanionAvatar } from '../ui/CompanionAvatar';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { SegmentedControl } from '../ui/SegmentedControl';
import { isFullAdventureActive } from '../../utils/presentation';
import { MilestoneBadgeSvg } from './MilestoneBadgeSvg';
import { ShopItemPreviewSvg } from './ShopItemPreviewSvg';

export interface CollectionBookPanelProps {
  workspace: StudentWorkspaceSnapshot;
}

type CollectionFilter = 'all' | 'owned' | 'locked';
type CollectionGroup = 'all' | 'avatar' | 'companion' | 'collectibles' | 'milestones';

const AVATAR_CATEGORIES: ShopCategory[] = [
  'avatar-outfits',
  'avatar-accessories',
  'avatar-frames',
  'adventure-backgrounds',
];

export const CollectionBookPanel: React.FC<CollectionBookPanelProps> = ({ workspace }) => {
  const [ownershipFilter, setOwnershipFilter] = useState<CollectionFilter>('all');
  const [groupFilter, setGroupFilter] = useState<CollectionGroup>('all');

  const { profile, nodeProgress, learningHistory, skillMastery, conceptMastery } = workspace;
  const isFullAdventure = isFullAdventureActive(profile.settings);
  const reducedMotion = profile.settings.reducedMotion;
  const ownedSet = new Set(profile.customization.ownedItemIds ?? []);

  const metrics = computeEducationalMetricsSnapshot({
    profile,
    nodeProgress,
    learningHistory,
    processedCompletions: [],
    skillMastery,
    conceptMastery,
  });

  const milestoneEval = evaluateAdventureMilestones({
    profile,
    nodeProgress,
    learningHistory,
    processedCompletions: [],
    skillMastery,
    conceptMastery,
    timestampIso: profile.updatedAt,
  });

  const mathStats = getWorldCompletionStats('math-mountain', nodeProgress);
  const summitCertified = mathStats.completed >= mathStats.total;

  const filteredItems = SHOP_ITEMS.filter((item) => {
    const owned = ownedSet.has(item.id);
    if (ownershipFilter === 'owned' && !owned) return false;
    if (ownershipFilter === 'locked' && owned) return false;

    if (groupFilter === 'avatar') return AVATAR_CATEGORIES.includes(item.category);
    if (groupFilter === 'companion') {
      return item.category === 'companions' || item.category === 'companion-gear';
    }
    if (groupFilter === 'collectibles') {
      return item.category === 'collectibles' || item.category === 'titles';
    }
    if (groupFilter === 'milestones') return item.category === 'milestone-cosmetics';
    return true;
  });

  const unlockedEvolutionTotal = COMPANIONS.reduce((sum, c) => {
    const forms = profile.customization.companionEvolution?.[c.id]?.unlockedForms ?? [1];
    return sum + forms.length;
  }, 0);

  return (
    <div className="space-y-8">
      {/* Collection Summary Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card variant="adventure" padding="md" className="space-y-1">
          <p className="text-xs font-medium text-[var(--text-muted)]">Collected Items</p>
          <p className="font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
            {ownedSet.size} / {SHOP_ITEMS.length}
          </p>
        </Card>
        <Card variant="adventure" padding="md" className="space-y-1">
          <p className="text-xs font-medium text-[var(--text-muted)]">Adventure Milestones</p>
          <p className="font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
            {milestoneEval.statuses.filter((m) => m.unlocked).length} / {milestoneEval.statuses.length}
          </p>
        </Card>
        <Card variant="adventure" padding="md" className="space-y-1">
          <p className="text-xs font-medium text-[var(--text-muted)]">Companion Forms</p>
          <p className="font-mono-tabular text-2xl font-bold text-[var(--text-primary)]">
            {unlockedEvolutionTotal} / {COMPANIONS.length * 3}
          </p>
        </Card>
        <Card variant="adventure" padding="md" className="space-y-1">
          <p className="text-xs font-medium text-[var(--text-muted)]">Summit Certificate</p>
          <p className="text-sm font-bold text-[var(--text-primary)] font-mono-tabular">
            {summitCertified ? 'Earned (12/12 Stages)' : `${mathStats.completed}/${mathStats.total} Stages`}
          </p>
        </Card>
      </div>

      {/* Companion Evolution Archive */}
      <ExpandableSection
        title="Companion Evolution Compendium"
        summary={`${unlockedEvolutionTotal}/${COMPANIONS.length * 3} forms`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {COMPANIONS.map((comp) => {
            const isCompanionOwned = profile.unlockedCompanionIds.includes(comp.id);
            const evo = profile.customization.companionEvolution?.[comp.id];
            const summary = getCompanionEvolutionSummary(comp.id, evo, metrics);
            const custom = profile.customization.companionCustomization?.[comp.id];

            return (
              <Card key={comp.id} padding="md" className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CompanionAvatar
                      companionId={comp.id}
                      form={summary.currentSpec.form}
                      customization={custom}
                      size="md"
                    />
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        {isCompanionOwned ? 'Recruited Companion' : 'Available in Shop'}
                      </p>
                      <h4 className="text-base font-semibold text-[var(--text-primary)]">
                        {comp.name} · {summary.currentSpec.title}
                      </h4>
                      <p className="text-xs text-[var(--accent-primary)] font-medium">
                        Form {summary.currentSpec.form} of 3 ({summary.currentSpec.tierLabel})
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {COMPANION_EVOLUTION_CONFIG[comp.id].map((spec) => {
                    const unlocked = evo?.unlockedForms?.includes(spec.form) ?? spec.form === 1;
                    return (
                      <div
                        key={spec.formId}
                        className={`rounded-lg border p-2 text-center space-y-1 ${
                          unlocked
                            ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/25'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] opacity-75'
                        }`}
                      >
                        <p className="text-[11px] font-semibold text-[var(--text-primary)]">
                          Form {spec.form}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)] truncate">
                          {spec.tierLabel}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {summary.nextSpec ? (
                  <ProgressBar
                    size="sm"
                    label={`Next: ${summary.nextSpec.title}`}
                    value={summary.progressPercentToNext}
                    max={100}
                    valueLabel={`${summary.progressPercentToNext}%`}
                  />
                ) : (
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    All 3 Summit Guardian forms unlocked for {comp.name}!
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      </ExpandableSection>

      {/* Worlds & Certificate Status */}
      <ExpandableSection
        title="Worlds & Summit Certificate"
        summary={summitCertified ? 'Summit Certified' : `${mathStats.completed}/${mathStats.total} Math Mountain`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {WORLDS.map((w) => {
            const st = getWorldCompletionStats(w.id, nodeProgress);
            const done = st.total > 0 && st.completed >= st.total;
            return (
              <Card key={w.id} padding="sm" className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{w.name}</span>
                  <span className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
                    {done ? 'Completed' : `${st.completed}/${st.total}`}
                  </span>
                </div>
                <ProgressBar
                  size="sm"
                  label="Stages"
                  value={st.completed}
                  max={Math.max(1, st.total)}
                  valueLabel={`${st.percent}%`}
                />
              </Card>
            );
          })}
        </div>
      </ExpandableSection>

      {/* Milestones Snapshot inside Collection */}
      <ExpandableSection
        title="Milestone Keepsake Badges"
        summary={`${milestoneEval.statuses.filter((m) => m.unlocked).length}/${milestoneEval.statuses.length} unlocked`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {milestoneEval.statuses.map((st) => (
            <Card key={st.definition.id} padding="sm" className="flex items-center gap-3">
              <MilestoneBadgeSvg
                iconKey={st.definition.iconKey}
                unlocked={st.unlocked}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  {st.definition.name}
                </p>
                <p className="text-xs text-[var(--text-secondary)] truncate">
                  {st.unlocked ? 'Unlocked' : st.definition.requirementLabel}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </ExpandableSection>

      {/* Cosmetic & Collectible Inventory Catalog */}
      <section aria-label="Collected adventure items" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            Cosmetics, Gear &amp; Collectibles
          </h3>
          <div className="flex flex-wrap gap-2">
            <SegmentedControl
              ariaLabel="Filter collection by ownership"
              options={[
                { value: 'all', label: 'All' },
                { value: 'owned', label: 'Collected' },
                { value: 'locked', label: 'Unowned' },
              ]}
              value={ownershipFilter}
              onChange={setOwnershipFilter}
            />
            <SegmentedControl
              ariaLabel="Filter collection by item group"
              options={[
                { value: 'all', label: 'All Groups' },
                { value: 'avatar', label: 'Avatar' },
                { value: 'companion', label: 'Companions' },
                { value: 'collectibles', label: 'Collectibles' },
                { value: 'milestones', label: 'Milestone Gear' },
              ]}
              value={groupFilter}
              onChange={setGroupFilter}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const owned = ownedSet.has(item.id);
            const invRecord = profile.customization.inventory.find((r) => r.itemId === item.id);
            return (
              <Card
                key={item.id}
                padding="md"
                className={`flex items-start gap-3 ${owned ? '' : 'opacity-85'}`}
              >
                <ShopItemPreviewSvg item={item} size="sm" />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      {SHOP_CATEGORY_LABELS[item.category]}
                    </span>
                    {owned ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Owned</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Locked</span>
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{item.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {owned
                      ? item.description
                      : item.unlockRequirement ?? `Available in Expedition Shop for ${item.costCoins} Coins`}
                  </p>
                  {owned && invRecord ? (
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Acquired {new Date(invRecord.acquiredAt).toLocaleDateString()}
                    </p>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
};
