import React, { useMemo, useState } from 'react';
import { Check, Coins, Eye, Lock } from 'lucide-react';
import {
  resolveSafeAvatarAppearance,
  resolveSafeCompanionCustomization,
} from '../algorithms/customizationEngine';
import { isShopItemUnlockedByMilestone } from '../algorithms/shopEngine';
import { COMPANIONS, getCompanionById } from '../constants/companions';
import { SHOP_CATEGORY_LABELS, SHOP_ITEMS } from '../constants/shopItems';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import {
  AvatarAccessoryId,
  AvatarBackgroundId,
  AvatarBackpackId,
  AvatarBadgeId,
  AvatarFrameId,
  AvatarHatId,
  AvatarOutfitId,
  CompanionBadgeId,
  CompanionEnvironmentId,
  CompanionGearId,
  CompanionHatId,
  CompanionId,
  CompanionScarfId,
  ShopCategory,
  ShopItem,
} from '../types';
import { ShopItemPreviewSvg } from '../components/adventure/ShopItemPreviewSvg';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CompanionAvatar } from '../components/ui/CompanionAvatar';
import { ExplorerAvatar } from '../components/ui/ExplorerAvatar';
import { SectionHeader } from '../components/ui/SectionHeader';
import { isFullAdventureActive } from '../utils/presentation';

export interface ShopPageProps {
  workspace: StudentWorkspaceSnapshot;
  onPurchaseItem: (itemId: string) => Promise<{ ok: boolean; message: string }>;
}

type ShopFilter = 'all' | ShopCategory;

const SHOP_FILTERS: { value: ShopFilter; label: string }[] = [
  { value: 'all', label: 'All Items' },
  { value: 'companions', label: 'Companions' },
  { value: 'avatar-outfits', label: 'Avatar Outfits' },
  { value: 'avatar-accessories', label: 'Avatar Gear & Hats' },
  { value: 'avatar-frames', label: 'Frames' },
  { value: 'companion-gear', label: 'Companion Gear' },
  { value: 'adventure-backgrounds', label: 'Backgrounds' },
  { value: 'titles', label: 'Titles' },
  { value: 'collectibles', label: 'Collectibles' },
  { value: 'milestone-cosmetics', label: 'Milestone Rewards' },
];

export const ShopPage: React.FC<ShopPageProps> = ({ workspace, onPurchaseItem }) => {
  const [filter, setFilter] = useState<ShopFilter>('all');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [previewItem, setPreviewItem] = useState<ShopItem | null>(null);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  const { profile } = workspace;
  const isFullAdventure = isFullAdventureActive(profile.settings);
  const visibleItems =
    filter === 'all' ? SHOP_ITEMS : SHOP_ITEMS.filter((item) => item.category === filter);

  const handleBuy = async (itemId: string) => {
    if (purchasingId) return;
    setPurchasingId(itemId);
    try {
      const result = await onPurchaseItem(itemId);
      setFeedback(result);
    } finally {
      setPurchasingId(null);
    }
  };

  // Compute live preview Avatar + Companion state if user previews an item before buying
  const previewState = useMemo(() => {
    const baseAvatar = resolveSafeAvatarAppearance(
      profile.customization.avatarAppearance,
      profile.customization.ownedItemIds
    );
    let previewFrame: AvatarFrameId = profile.customization.avatarFrame;
    let previewCompanionId: CompanionId = profile.activeCompanionId;
    const baseCompCustom = resolveSafeCompanionCustomization(
      profile.customization.companionCustomization?.[previewCompanionId],
      profile.customization.ownedItemIds
    );
    const nextAvatar = { ...baseAvatar };
    const nextComp = { ...baseCompCustom };

    if (previewItem) {
      if (previewItem.slot === 'avatar-outfit') {
        nextAvatar.outfit = previewItem.rewardValue as AvatarOutfitId;
      } else if (previewItem.slot === 'avatar-hat') {
        nextAvatar.hat = previewItem.rewardValue as AvatarHatId;
      } else if (previewItem.slot === 'avatar-backpack') {
        nextAvatar.backpack = previewItem.rewardValue as AvatarBackpackId;
      } else if (previewItem.slot === 'avatar-accessory') {
        nextAvatar.accessory = previewItem.rewardValue as AvatarAccessoryId;
      } else if (previewItem.slot === 'avatar-badge') {
        nextAvatar.badge = previewItem.rewardValue as AvatarBadgeId;
      } else if (previewItem.slot === 'avatar-background') {
        nextAvatar.background = previewItem.rewardValue as AvatarBackgroundId;
      } else if (previewItem.slot === 'avatar-frame') {
        previewFrame = previewItem.rewardValue as AvatarFrameId;
      } else if (previewItem.slot === 'companion') {
        previewCompanionId = previewItem.rewardValue as CompanionId;
      } else if (previewItem.slot === 'companion-hat') {
        nextComp.hat = previewItem.rewardValue as CompanionHatId;
      } else if (previewItem.slot === 'companion-scarf') {
        nextComp.scarf = previewItem.rewardValue as CompanionScarfId;
      } else if (previewItem.slot === 'companion-gear') {
        nextComp.gear = previewItem.rewardValue as CompanionGearId;
      } else if (previewItem.slot === 'companion-badge') {
        nextComp.badge = previewItem.rewardValue as CompanionBadgeId;
      } else if (previewItem.slot === 'companion-environment') {
        nextComp.environment = previewItem.rewardValue as CompanionEnvironmentId;
      }
    }

    const previewForm =
      profile.customization.companionEvolution?.[previewCompanionId]?.unlockedForm ?? 1;
    const compDef =
      COMPANIONS.find((c) => c.id === previewCompanionId) ??
      getCompanionById(profile.activeCompanionId);

    return {
      nextAvatar,
      previewFrame,
      previewCompanionId,
      nextComp,
      previewForm,
      compDef,
    };
  }, [profile, previewItem]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Adventure Outfitter"
        title="Expedition Shop"
        subtitle="Spend virtual expedition coins on transparent cosmetic gear, companions, and collectibles. Zero random packs, zero urgency timers, zero paid currencies."
        action={
          <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-4 py-2.5 shadow-xs">
            <Coins className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
            <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
              {profile.coins} Coins
            </span>
          </div>
        }
      />

      {/* Interactive Live Try-On Preview Stage */}
      <Card variant="adventure" padding="md" className="sq-topo-backdrop">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <ExplorerAvatar
                emblem={profile.customization.avatarEmblem}
                frame={previewState.previewFrame}
                tone={profile.customization.bannerTone}
                appearance={previewState.nextAvatar}
                size="lg"
              />
              <CompanionAvatar
                companionId={previewState.previewCompanionId}
                frameId={previewState.previewFrame}
                form={previewState.previewForm}
                customization={previewState.nextComp}
                size="lg"
              />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                {previewItem ? `Previewing: ${previewItem.name}` : 'Live Explorer & Companion Fitting'}
              </p>
              <p className="text-base font-semibold text-[var(--text-primary)]">
                {profile.displayName} &amp; {previewState.compDef.name}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {previewItem
                  ? previewItem.description
                  : 'Select "Preview" or "Details" on any item below to see its full description and try it on.'}
              </p>
              {previewItem && previewItem.unlockRequirement ? (
                <p className="text-xs font-medium text-[var(--accent-primary)]">
                  Requirement: {previewItem.unlockRequirement}
                </p>
              ) : null}
            </div>
          </div>
          {previewItem ? (
            <Button variant="secondary" size="sm" onClick={() => setPreviewItem(null)} className="shrink-0">
              <span>Reset Preview</span>
            </Button>
          ) : null}
        </div>
      </Card>

      {/* Category Filter Buttons */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Showing <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">{visibleItems.length}</span>{' '}
            {visibleItems.length === 1 ? 'item' : 'items'}
          </p>
          <p className="text-xs text-[var(--text-muted)] font-mono-tabular">
            Owned: {profile.customization.ownedItemIds.length} / {SHOP_ITEMS.length}
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter shop items by category">
          {SHOP_FILTERS.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(opt.value)}
                className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white shadow-xs'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {feedback ? (
          <div
            role="status"
            className={`rounded-xl border px-4 py-2.5 text-sm font-medium ${
              feedback.ok
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                : 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'
            }`}
          >
            {feedback.message}
          </div>
        ) : null}
      </div>

      {/* Shop Catalog Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => {
          const isOwned = profile.customization.ownedItemIds.includes(item.id);
          const canAfford = profile.coins >= item.costCoins;
          const milestoneCheck = isShopItemUnlockedByMilestone(item, profile);
          const isPreviewing = previewItem?.id === item.id;
          const isBuying = purchasingId === item.id;
          const canPreview = item.slot !== 'title' && item.slot !== 'collectible';

          return (
            <Card key={item.id} padding="md" className="flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShopItemPreviewSvg item={item} size="sm" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    {SHOP_CATEGORY_LABELS[item.category]} ·{' '}
                    <span className="font-mono-tabular font-semibold text-[var(--text-secondary)]">
                      {item.costCoins === 0 ? 'Earned via Milestone' : `${item.costCoins} Coins`}
                    </span>
                  </p>
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">{item.name}</h3>
                  {isFullAdventure ? (
                    <>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {item.description}
                      </p>
                      {item.unlockRequirement && !milestoneCheck.eligible ? (
                        <p className="inline-flex items-start gap-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{item.unlockRequirement}</span>
                        </p>
                      ) : null}
                    </>
                  ) : null}
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-stretch gap-2 border-t border-[var(--border-subtle)] pt-3">
                <Button
                  variant={isPreviewing ? 'primary' : 'secondary'}
                  size="sm"
                  className="shrink-0 min-h-[40px]"
                  onClick={() => setPreviewItem(isPreviewing ? null : item)}
                >
                  <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{isPreviewing ? 'Showing' : canPreview ? 'Preview' : 'Details'}</span>
                </Button>

                {isOwned ? (
                  <div className="flex-1 min-w-[132px] inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-emerald-300/70 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/30 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Unlocked</span>
                  </div>
                ) : !milestoneCheck.eligible ? (
                  <div className="flex-1 min-w-[132px] inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-center text-xs font-medium text-[var(--text-muted)]">
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Milestone Locked</span>
                  </div>
                ) : (
                  <Button
                    variant={canAfford ? 'primary' : 'secondary'}
                    size="sm"
                    className="flex-1 min-w-[132px] min-h-[40px] whitespace-normal text-center leading-tight"
                    disabled={!canAfford || Boolean(purchasingId)}
                    onClick={() => handleBuy(item.id)}
                  >
                    <span className="font-mono-tabular">
                      {isBuying
                        ? 'Unlocking...'
                        : canAfford
                        ? item.costCoins === 0
                          ? 'Claim Free'
                          : `Unlock (${item.costCoins})`
                        : `Need ${item.costCoins - profile.coins} more`}
                    </span>
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
