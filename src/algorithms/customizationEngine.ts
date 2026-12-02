import {
  AVATAR_ACCESSORIES,
  AVATAR_BACKGROUNDS,
  AVATAR_BACKPACKS,
  AVATAR_BADGES,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIR_STYLES,
  AVATAR_HATS,
  AVATAR_OUTFITS,
  AVATAR_SKIN_TONES,
  AvatarOptionMeta,
  DEFAULT_AVATAR_APPEARANCE,
} from '../constants/avatarCustomization';
import {
  COMPANION_BADGES,
  COMPANION_ENVIRONMENTS,
  COMPANION_GEAR,
  COMPANION_HATS,
  COMPANION_SCARVES,
  CompanionCosmeticOption,
  DEFAULT_COMPANION_CUSTOMIZATION,
} from '../constants/companions';
import {
  AvatarAppearance,
  CompanionCustomization,
  CompanionId,
  StudentCustomization,
} from '../types';

function resolveValidOption<T extends string>(
  requestedId: T | undefined,
  options: { id: T; isStarterFree: boolean; shopItemId?: string }[],
  ownedItemIds: string[],
  fallbackId: T
): T {
  if (!requestedId) return fallbackId;
  const found = options.find((opt) => opt.id === requestedId);
  if (!found) return fallbackId;
  if (found.isStarterFree) return found.id;
  if (found.shopItemId && ownedItemIds.includes(found.shopItemId)) return found.id;
  return fallbackId;
}

export function isAvatarOptionOwned<T extends string>(
  option: AvatarOptionMeta<T>,
  ownedItemIds: string[]
): boolean {
  if (option.isStarterFree) return true;
  return Boolean(option.shopItemId && ownedItemIds.includes(option.shopItemId));
}

export function isCompanionOptionOwned<T extends string>(
  option: CompanionCosmeticOption<T>,
  ownedItemIds: string[]
): boolean {
  if (option.isStarterFree) return true;
  return Boolean(option.shopItemId && ownedItemIds.includes(option.shopItemId));
}

export function resolveSafeAvatarAppearance(
  raw: Partial<AvatarAppearance> | undefined,
  ownedItemIds: string[]
): AvatarAppearance {
  return {
    skinTone: resolveValidOption(
      raw?.skinTone,
      AVATAR_SKIN_TONES,
      ownedItemIds,
      DEFAULT_AVATAR_APPEARANCE.skinTone
    ),
    hairStyle: resolveValidOption(
      raw?.hairStyle,
      AVATAR_HAIR_STYLES,
      ownedItemIds,
      DEFAULT_AVATAR_APPEARANCE.hairStyle
    ),
    hairColor: resolveValidOption(
      raw?.hairColor,
      AVATAR_HAIR_COLORS,
      ownedItemIds,
      DEFAULT_AVATAR_APPEARANCE.hairColor
    ),
    outfit: resolveValidOption(
      raw?.outfit,
      AVATAR_OUTFITS,
      ownedItemIds,
      DEFAULT_AVATAR_APPEARANCE.outfit
    ),
    hat: resolveValidOption(
      raw?.hat,
      AVATAR_HATS,
      ownedItemIds,
      DEFAULT_AVATAR_APPEARANCE.hat
    ),
    backpack: resolveValidOption(
      raw?.backpack,
      AVATAR_BACKPACKS,
      ownedItemIds,
      DEFAULT_AVATAR_APPEARANCE.backpack
    ),
    accessory: resolveValidOption(
      raw?.accessory,
      AVATAR_ACCESSORIES,
      ownedItemIds,
      DEFAULT_AVATAR_APPEARANCE.accessory
    ),
    badge: resolveValidOption(
      raw?.badge,
      AVATAR_BADGES,
      ownedItemIds,
      DEFAULT_AVATAR_APPEARANCE.badge
    ),
    background: resolveValidOption(
      raw?.background,
      AVATAR_BACKGROUNDS,
      ownedItemIds,
      DEFAULT_AVATAR_APPEARANCE.background
    ),
  };
}

export function resolveSafeCompanionCustomization(
  raw: Partial<CompanionCustomization> | undefined,
  ownedItemIds: string[]
): CompanionCustomization {
  return {
    hat: resolveValidOption(
      raw?.hat,
      COMPANION_HATS,
      ownedItemIds,
      DEFAULT_COMPANION_CUSTOMIZATION.hat
    ),
    scarf: resolveValidOption(
      raw?.scarf,
      COMPANION_SCARVES,
      ownedItemIds,
      DEFAULT_COMPANION_CUSTOMIZATION.scarf
    ),
    gear: resolveValidOption(
      raw?.gear,
      COMPANION_GEAR,
      ownedItemIds,
      DEFAULT_COMPANION_CUSTOMIZATION.gear
    ),
    badge: resolveValidOption(
      raw?.badge,
      COMPANION_BADGES,
      ownedItemIds,
      DEFAULT_COMPANION_CUSTOMIZATION.badge
    ),
    environment: resolveValidOption(
      raw?.environment,
      COMPANION_ENVIRONMENTS,
      ownedItemIds,
      DEFAULT_COMPANION_CUSTOMIZATION.environment
    ),
  };
}

export function validateAndUpdateAvatarAppearance(
  customization: StudentCustomization,
  patch: Partial<AvatarAppearance>
): { ok: boolean; reason?: string; nextAppearance: AvatarAppearance } {
  const owned = customization.ownedItemIds ?? [];
  const current = resolveSafeAvatarAppearance(customization.avatarAppearance, owned);
  const checks: {
    key: keyof AvatarAppearance;
    options: { id: string; isStarterFree: boolean; shopItemId?: string }[];
  }[] = [
    { key: 'skinTone', options: AVATAR_SKIN_TONES },
    { key: 'hairStyle', options: AVATAR_HAIR_STYLES },
    { key: 'hairColor', options: AVATAR_HAIR_COLORS },
    { key: 'outfit', options: AVATAR_OUTFITS },
    { key: 'hat', options: AVATAR_HATS },
    { key: 'backpack', options: AVATAR_BACKPACKS },
    { key: 'accessory', options: AVATAR_ACCESSORIES },
    { key: 'badge', options: AVATAR_BADGES },
    { key: 'background', options: AVATAR_BACKGROUNDS },
  ];

  for (const { key, options } of checks) {
    const reqVal = patch[key];
    if (reqVal === undefined) continue;
    const opt = options.find((o) => o.id === reqVal);
    if (!opt) {
      return {
        ok: false,
        reason: `Unknown avatar cosmetic "${String(reqVal)}".`,
        nextAppearance: current,
      };
    }
    if (!opt.isStarterFree && (!opt.shopItemId || !owned.includes(opt.shopItemId))) {
      return {
        ok: false,
        reason: `Cannot equip locked item "${String(reqVal)}" before owning it.`,
        nextAppearance: current,
      };
    }
  }

  return {
    ok: true,
    nextAppearance: resolveSafeAvatarAppearance({ ...current, ...patch }, owned),
  };
}

export function validateAndUpdateCompanionCustomization(
  customization: StudentCustomization,
  companionId: CompanionId,
  patch: Partial<CompanionCustomization>
): { ok: boolean; reason?: string; nextCompanionConfig: CompanionCustomization } {
  const owned = customization.ownedItemIds ?? [];
  const current = resolveSafeCompanionCustomization(
    customization.companionCustomization?.[companionId],
    owned
  );
  const checks: {
    key: keyof CompanionCustomization;
    options: { id: string; isStarterFree: boolean; shopItemId?: string }[];
  }[] = [
    { key: 'hat', options: COMPANION_HATS },
    { key: 'scarf', options: COMPANION_SCARVES },
    { key: 'gear', options: COMPANION_GEAR },
    { key: 'badge', options: COMPANION_BADGES },
    { key: 'environment', options: COMPANION_ENVIRONMENTS },
  ];

  for (const { key, options } of checks) {
    const reqVal = patch[key];
    if (reqVal === undefined) continue;
    const opt = options.find((o) => o.id === reqVal);
    if (!opt) {
      return {
        ok: false,
        reason: `Unknown companion cosmetic "${String(reqVal)}".`,
        nextCompanionConfig: current,
      };
    }
    if (!opt.isStarterFree && (!opt.shopItemId || !owned.includes(opt.shopItemId))) {
      return {
        ok: false,
        reason: `Cannot equip locked companion item "${String(reqVal)}" before owning it.`,
        nextCompanionConfig: current,
      };
    }
  }

  return {
    ok: true,
    nextCompanionConfig: resolveSafeCompanionCustomization({ ...current, ...patch }, owned),
  };
}

/**
 * Resets avatar equipped appearance back to starter defaults WITHOUT deleting owned purchases.
 */
export function resetAvatarAppearancePreservingItems(
  customization: StudentCustomization
): StudentCustomization {
  return {
    ...customization,
    avatarEmblem: 'compass',
    avatarFrame: 'slate-compass',
    bannerTone: 'cobalt',
    avatarAppearance: { ...DEFAULT_AVATAR_APPEARANCE },
  };
}
