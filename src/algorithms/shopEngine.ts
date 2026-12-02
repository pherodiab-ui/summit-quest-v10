import { SHOP_ITEMS } from '../constants/shopItems';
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
  ShopItem,
  StudentProfile,
} from '../types';
import { resolveSafeAvatarAppearance, resolveSafeCompanionCustomization } from './customizationEngine';

export interface ShopPurchaseValidationResult {
  ok: boolean;
  message: string;
  item?: ShopItem;
  nextProfile?: StudentProfile;
}

export function isShopItemUnlockedByMilestone(
  item: ShopItem,
  profile: StudentProfile
): { eligible: boolean; reason?: string } {
  if (!item.milestoneRequirementId) return { eligible: true };
  const unlockedMilestones = profile.customization.unlockedMilestoneIds ?? [];
  if (unlockedMilestones.includes(item.milestoneRequirementId)) {
    return { eligible: true };
  }
  return {
    eligible: false,
    reason: item.unlockRequirement ?? 'Requires an educational milestone before unlocking.',
  };
}

/**
 * Pure deterministic shop purchase validator & profile transition.
 * Guarantees:
 * - Item exists and price is finite non-negative integer
 * - Profile identity check passes
 * - No duplicate purchase or coin deduction
 * - Milestone requirement is satisfied if applicable
 * - Sufficient coins (never produces negative balance)
 */
export function validateAndExecuteShopPurchase(
  profile: StudentProfile,
  itemId: string,
  expectedProfileId?: string,
  timestampIso: string = new Date().toISOString()
): ShopPurchaseValidationResult {
  if (expectedProfileId && profile.id !== expectedProfileId) {
    return { ok: false, message: 'Cross-profile purchase blocked.' };
  }

  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) {
    return { ok: false, message: 'Item not found in shop catalog.' };
  }

  if (!Number.isFinite(item.costCoins) || item.costCoins < 0) {
    return { ok: false, message: 'Invalid item price configuration.' };
  }

  const owned = profile.customization.ownedItemIds ?? [];
  if (owned.includes(item.id)) {
    return { ok: false, message: 'You already own this item.' };
  }

  const eligibility = isShopItemUnlockedByMilestone(item, profile);
  if (!eligibility.eligible) {
    return {
      ok: false,
      message: eligibility.reason ?? 'Unlock requirement not yet met.',
    };
  }

  if (profile.coins < item.costCoins) {
    return {
      ok: false,
      message: `Need ${item.costCoins - profile.coins} more coins to unlock.`,
    };
  }

  const nextBalance = profile.coins - item.costCoins;
  if (nextBalance < 0) {
    return { ok: false, message: 'Insufficient coins for purchase.' };
  }

  const ownedItemIds = [...owned, item.id];
  const inventory = [
    ...(profile.customization.inventory ?? []),
    { itemId: item.id, acquiredAt: timestampIso, quantity: 1 },
  ];

  let unlockedCompanionIds = [...(profile.unlockedCompanionIds ?? [])];
  let activeCompanionId = profile.activeCompanionId;
  let avatarFrame = profile.customization.avatarFrame;
  let equippedTitle = profile.customization.equippedTitle;
  let nextAvatar = resolveSafeAvatarAppearance(profile.customization.avatarAppearance, ownedItemIds);
  const currentCompConfig = resolveSafeCompanionCustomization(
    profile.customization.companionCustomization?.[activeCompanionId],
    ownedItemIds
  );
  let nextCompConfig = { ...currentCompConfig };

  if (item.category === 'companions') {
    const companionId = item.rewardValue as CompanionId;
    if (!unlockedCompanionIds.includes(companionId)) {
      unlockedCompanionIds = [...unlockedCompanionIds, companionId];
    }
    activeCompanionId = companionId;
  } else if (item.category === 'avatar-frames' || item.slot === 'avatar-frame') {
    avatarFrame = item.rewardValue as AvatarFrameId;
  } else if (item.category === 'titles' || item.slot === 'title') {
    equippedTitle = item.rewardValue;
  } else if (item.slot === 'avatar-outfit') {
    nextAvatar = { ...nextAvatar, outfit: item.rewardValue as AvatarOutfitId };
  } else if (item.slot === 'avatar-hat') {
    nextAvatar = { ...nextAvatar, hat: item.rewardValue as AvatarHatId };
  } else if (item.slot === 'avatar-backpack') {
    nextAvatar = { ...nextAvatar, backpack: item.rewardValue as AvatarBackpackId };
  } else if (item.slot === 'avatar-accessory') {
    nextAvatar = { ...nextAvatar, accessory: item.rewardValue as AvatarAccessoryId };
  } else if (item.slot === 'avatar-badge') {
    nextAvatar = { ...nextAvatar, badge: item.rewardValue as AvatarBadgeId };
  } else if (item.slot === 'avatar-background') {
    nextAvatar = { ...nextAvatar, background: item.rewardValue as AvatarBackgroundId };
  } else if (item.slot === 'companion-hat') {
    nextCompConfig = { ...nextCompConfig, hat: item.rewardValue as CompanionHatId };
  } else if (item.slot === 'companion-scarf') {
    nextCompConfig = { ...nextCompConfig, scarf: item.rewardValue as CompanionScarfId };
  } else if (item.slot === 'companion-gear') {
    nextCompConfig = { ...nextCompConfig, gear: item.rewardValue as CompanionGearId };
  } else if (item.slot === 'companion-badge') {
    nextCompConfig = { ...nextCompConfig, badge: item.rewardValue as CompanionBadgeId };
  } else if (item.slot === 'companion-environment') {
    nextCompConfig = {
      ...nextCompConfig,
      environment: item.rewardValue as CompanionEnvironmentId,
    };
  }

  const nextProfile: StudentProfile = {
    ...profile,
    coins: nextBalance,
    activeCompanionId,
    unlockedCompanionIds,
    customization: {
      ...profile.customization,
      ownedItemIds,
      inventory,
      avatarFrame,
      equippedTitle,
      avatarAppearance: nextAvatar,
      companionCustomization: {
        ...(profile.customization.companionCustomization ?? {}),
        [activeCompanionId]: nextCompConfig,
      },
    },
    updatedAt: timestampIso,
  };

  return {
    ok: true,
    item,
    message:
      item.slot === 'collectible'
        ? `${item.name} added to your Adventure Collection.`
        : `${item.name} unlocked and equipped.`,
    nextProfile,
  };
}
