import {
  AvatarAccessoryId,
  AvatarAppearance,
  AvatarBackgroundId,
  AvatarBackpackId,
  AvatarBadgeId,
  AvatarHairColorId,
  AvatarHairStyleId,
  AvatarHatId,
  AvatarOutfitId,
  AvatarSkinToneId,
} from '../types';

export interface AvatarOptionMeta<T extends string> {
  id: T;
  label: string;
  swatchHex?: string;
  secondaryHex?: string;
  isStarterFree: boolean;
  shopItemId?: string;
}

export const AVATAR_SKIN_TONES: AvatarOptionMeta<AvatarSkinToneId>[] = [
  { id: 'tone-1', label: 'Porcelain', swatchHex: '#f7d7c4', secondaryHex: '#e6b89c', isStarterFree: true },
  { id: 'tone-2', label: 'Sandstone', swatchHex: '#eec2a2', secondaryHex: '#d5a17d', isStarterFree: true },
  { id: 'tone-3', label: 'Warm Honey', swatchHex: '#d99e73', secondaryHex: '#bc7f54', isStarterFree: true },
  { id: 'tone-4', label: 'Amber Bronze', swatchHex: '#b97b52', secondaryHex: '#965d38', isStarterFree: true },
  { id: 'tone-5', label: 'Deep Chestnut', swatchHex: '#8b573b', secondaryHex: '#6b3e26', isStarterFree: true },
  { id: 'tone-6', label: 'Rich Espresso', swatchHex: '#5c3828', secondaryHex: '#422518', isStarterFree: true },
];

export const AVATAR_HAIR_STYLES: AvatarOptionMeta<AvatarHairStyleId>[] = [
  { id: 'short-crop', label: 'Short Crop', isStarterFree: true },
  { id: 'curly-puff', label: 'Curly Crown', isStarterFree: true },
  { id: 'wavy-bob', label: 'Wavy Bob', isStarterFree: true },
  { id: 'braids', label: 'Trail Braids', isStarterFree: true },
  { id: 'side-part', label: 'Classic Part', isStarterFree: true },
  { id: 'ponytail', label: 'High Ponytail', isStarterFree: true },
];

export const AVATAR_HAIR_COLORS: AvatarOptionMeta<AvatarHairColorId>[] = [
  { id: 'chestnut', label: 'Chestnut', swatchHex: '#6b3e26', isStarterFree: true },
  { id: 'ebony', label: 'Ebony', swatchHex: '#1f2937', isStarterFree: true },
  { id: 'auburn', label: 'Auburn', swatchHex: '#9a3412', isStarterFree: true },
  { id: 'golden', label: 'Golden Blonde', swatchHex: '#d97706', isStarterFree: true },
  { id: 'silver-slate', label: 'Silver Slate', swatchHex: '#64748b', isStarterFree: true },
];

export const AVATAR_OUTFITS: AvatarOptionMeta<AvatarOutfitId>[] = [
  { id: 'trail-tunic', label: 'Trailblazer Tunic', swatchHex: '#2563eb', secondaryHex: '#93c5fd', isStarterFree: true },
  { id: 'surveyor-vest', label: 'Surveyor Vest', swatchHex: '#047857', secondaryHex: '#a7f3d0', isStarterFree: true },
  { id: 'ranger-jacket', label: 'Alpine Ranger Jacket', swatchHex: '#0f766e', secondaryHex: '#99f6e4', isStarterFree: false, shopItemId: 'outfit-ranger-jacket' },
  { id: 'scholar-cloak', label: 'Theorem Scholar Cloak', swatchHex: '#4338ca', secondaryHex: '#c7d2fe', isStarterFree: false, shopItemId: 'outfit-scholar-cloak' },
  { id: 'summit-parka', label: 'Summit Expedition Parka', swatchHex: '#b45309', secondaryHex: '#fde68a', isStarterFree: false, shopItemId: 'outfit-summit-parka' },
  { id: 'starlight-cape', label: 'Guardian Starlight Cape', swatchHex: '#312e81', secondaryHex: '#fbbf24', isStarterFree: false, shopItemId: 'milestone-cosmetic-starlight-cape' },
];

export const AVATAR_HATS: AvatarOptionMeta<AvatarHatId>[] = [
  { id: 'none', label: 'No Hat', isStarterFree: true },
  { id: 'explorer-cap', label: 'Canvas Trail Cap', swatchHex: '#2563eb', isStarterFree: true },
  { id: 'alpine-beanie', label: 'Warm Alpine Beanie', swatchHex: '#047857', isStarterFree: false, shopItemId: 'acc-alpine-beanie' },
  { id: 'surveyor-brim', label: 'Surveyor Wide Brim', swatchHex: '#92400e', isStarterFree: false, shopItemId: 'acc-surveyor-brim' },
  { id: 'summit-crown', label: 'Summit Compass Circlet', swatchHex: '#d97706', isStarterFree: false, shopItemId: 'milestone-cosmetic-summit-crown' },
];

export const AVATAR_BACKPACKS: AvatarOptionMeta<AvatarBackpackId>[] = [
  { id: 'none', label: 'No Backpack', isStarterFree: true },
  { id: 'canvas-pack', label: 'Starter Canvas Pack', swatchHex: '#475569', isStarterFree: true },
  { id: 'drafting-satchel', label: 'Drafting Satchel', swatchHex: '#b45309', isStarterFree: false, shopItemId: 'acc-drafting-satchel' },
  { id: 'expedition-pack', label: 'Alpine Supply Pack', swatchHex: '#0f766e', isStarterFree: false, shopItemId: 'acc-expedition-pack' },
  { id: 'prism-pack', label: 'Prism Map Case', swatchHex: '#4338ca', isStarterFree: false, shopItemId: 'acc-prism-pack' },
];

export const AVATAR_ACCESSORIES: AvatarOptionMeta<AvatarAccessoryId>[] = [
  { id: 'none', label: 'None', isStarterFree: true },
  { id: 'compass-pin', label: 'Starter Compass Pin', swatchHex: '#1d4ed8', isStarterFree: true },
  { id: 'field-glasses', label: 'Surveyor Spectacles', swatchHex: '#334155', isStarterFree: false, shopItemId: 'acc-field-glasses' },
  { id: 'prism-pendant', label: 'Triangle Prism Charm', swatchHex: '#4338ca', isStarterFree: false, shopItemId: 'acc-prism-pendant' },
  { id: 'scarf-knot', label: 'Alpine Trail Scarf', swatchHex: '#047857', isStarterFree: false, shopItemId: 'acc-scarf-knot' },
];

export const AVATAR_BADGES: AvatarOptionMeta<AvatarBadgeId>[] = [
  { id: 'none', label: 'No Badge', isStarterFree: true },
  { id: 'first-trail', label: 'First Trail Pin', swatchHex: '#1d4ed8', isStarterFree: false, shopItemId: 'badge-first-trail' },
  { id: 'proof-seal', label: 'Deductive Proof Seal', swatchHex: '#047857', isStarterFree: false, shopItemId: 'badge-proof-seal' },
  { id: 'summit-crest', label: 'Summit Crest Pin', swatchHex: '#b45309', isStarterFree: false, shopItemId: 'milestone-cosmetic-summit-crest' },
];

export const AVATAR_BACKGROUNDS: AvatarOptionMeta<AvatarBackgroundId>[] = [
  { id: 'alpine-sky', label: 'Alpine Morning Sky', swatchHex: '#dbeafe', secondaryHex: '#93c5fd', isStarterFree: true },
  { id: 'pine-ridge', label: 'Evergreen Ridge', swatchHex: '#d1fae5', secondaryHex: '#34d399', isStarterFree: false, shopItemId: 'bg-pine-ridge' },
  { id: 'twilight-peak', label: 'Twilight Horizon', swatchHex: '#e0e7ff', secondaryHex: '#818cf8', isStarterFree: false, shopItemId: 'bg-twilight-peak' },
  { id: 'starlight-pass', label: 'Starlight Observatory', swatchHex: '#fef3c7', secondaryHex: '#f59e0b', isStarterFree: false, shopItemId: 'bg-starlight-pass' },
];

export const DEFAULT_AVATAR_APPEARANCE: AvatarAppearance = {
  skinTone: 'tone-2',
  hairStyle: 'short-crop',
  hairColor: 'chestnut',
  outfit: 'trail-tunic',
  hat: 'none',
  backpack: 'canvas-pack',
  accessory: 'compass-pin',
  badge: 'none',
  background: 'alpine-sky',
};
