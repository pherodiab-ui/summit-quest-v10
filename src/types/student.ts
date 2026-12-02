import type { AdaptivePreferences } from './adaptive';
import type { LearningStageType, WorldId } from './world';

export type ThemePreference = 'light' | 'warm-paper' | 'dark';

export type PresentationStyle = 'calm-adventure' | 'full-adventure';

export type LearningPreferencePreset =
  | 'standard'
  | 'adhd-friendly'
  | 'dyslexia-friendly'
  | 'combined';

export interface AccessibilitySettings {
  theme: ThemePreference;
  presentationStyle?: PresentationStyle;
  dyslexiaFont: boolean;
  largeText: boolean;
  fontSizePx: number;
  letterSpacingEm: number;
  wordSpacingEm: number;
  lineHeight: number;
  reducedMotion: boolean;
  calmFocusMode: boolean;
  soundEffectsEnabled: boolean;
  ttsEnabled: boolean;
  ttsRate: number;
  sessionGoalMinutes: number;
  movementBreakEnabled: boolean;
  movementBreakMinutes: number;
}

export type CompanionId = 'compass-owl' | 'vector-fox' | 'tempo-otter' | 'prism-lynx';

export type CompanionEvolutionForm = 1 | 2 | 3;

export interface CompanionDefinition {
  id: CompanionId;
  name: string;
  role: string;
  specialty: string;
  description: string;
  accentHex: string;
}

export interface CompanionEvolutionProgress {
  unlockedForm: CompanionEvolutionForm;
  unlockedForms: CompanionEvolutionForm[];
  unlockedAtByForm: Partial<Record<CompanionEvolutionForm, string>>;
}

export type CompanionHatId = 'none' | 'scout-cap' | 'scholar-beret' | 'summit-circlet';
export type CompanionScarfId = 'none' | 'cobalt-scarf' | 'amber-scarf' | 'emerald-scarf';
export type CompanionGearId = 'none' | 'brass-compass' | 'caliper-kit' | 'theorem-satchel';
export type CompanionBadgeId = 'none' | 'navigator-star' | 'proof-emblem' | 'guardian-seal';
export type CompanionEnvironmentId = 'basecamp' | 'lookout-ridge' | 'observatory';

export interface CompanionCustomization {
  hat: CompanionHatId;
  scarf: CompanionScarfId;
  gear: CompanionGearId;
  badge: CompanionBadgeId;
  environment: CompanionEnvironmentId;
}

export type AvatarFrameId = 'slate-compass' | 'cobalt-crest' | 'alpine-peak' | 'amber-arch';

export type AvatarEmblemId =
  | 'compass'
  | 'mountain'
  | 'prism'
  | 'owl-crest'
  | 'fox-trail'
  | 'geometric-star';

export type AvatarSkinToneId =
  | 'tone-1'
  | 'tone-2'
  | 'tone-3'
  | 'tone-4'
  | 'tone-5'
  | 'tone-6';

export type AvatarHairStyleId =
  | 'short-crop'
  | 'curly-puff'
  | 'wavy-bob'
  | 'braids'
  | 'side-part'
  | 'ponytail';

export type AvatarHairColorId = 'chestnut' | 'ebony' | 'auburn' | 'golden' | 'silver-slate';

export type AvatarOutfitId =
  | 'trail-tunic'
  | 'surveyor-vest'
  | 'ranger-jacket'
  | 'scholar-cloak'
  | 'summit-parka'
  | 'starlight-cape';

export type AvatarHatId =
  | 'none'
  | 'explorer-cap'
  | 'alpine-beanie'
  | 'surveyor-brim'
  | 'summit-crown';

export type AvatarBackpackId =
  | 'none'
  | 'canvas-pack'
  | 'drafting-satchel'
  | 'expedition-pack'
  | 'prism-pack';

export type AvatarAccessoryId =
  | 'none'
  | 'field-glasses'
  | 'compass-pin'
  | 'prism-pendant'
  | 'scarf-knot';

export type AvatarBadgeId = 'none' | 'first-trail' | 'proof-seal' | 'summit-crest';

export type AvatarBackgroundId =
  | 'alpine-sky'
  | 'pine-ridge'
  | 'twilight-peak'
  | 'starlight-pass';

export interface AvatarAppearance {
  skinTone: AvatarSkinToneId;
  hairStyle: AvatarHairStyleId;
  hairColor: AvatarHairColorId;
  outfit: AvatarOutfitId;
  hat: AvatarHatId;
  backpack: AvatarBackpackId;
  accessory: AvatarAccessoryId;
  badge: AvatarBadgeId;
  background: AvatarBackgroundId;
}

export interface InventoryItemRecord {
  itemId: string;
  acquiredAt: string;
  quantity: number;
}

export interface StudentCustomization {
  avatarEmblem: AvatarEmblemId;
  avatarFrame: AvatarFrameId;
  bannerTone: 'cobalt' | 'emerald' | 'amber' | 'indigo';
  equippedTitle: string;
  ownedItemIds: string[];
  inventory: InventoryItemRecord[];
  avatarAppearance?: AvatarAppearance;
  companionCustomization?: Partial<Record<CompanionId, CompanionCustomization>>;
  companionEvolution?: Partial<Record<CompanionId, CompanionEvolutionProgress>>;
  unlockedMilestoneIds?: string[];
  milestoneUnlockedAt?: Record<string, string>;
}

export interface LastAccessedLocation {
  worldId: WorldId;
  levelId: string;
  stageType?: LearningStageType;
  accessedAt: string;
}

export interface StudentProfile {
  id: string;
  displayName: string;
  gradeLevel: number;
  learningPreference: LearningPreferencePreset;
  xp: number;
  coins: number;
  stars: number;
  streakDays: number;
  totalMinutesPracticed: number;
  activeCompanionId: CompanionId;
  unlockedCompanionIds: CompanionId[];
  customization: StudentCustomization;
  settings: AccessibilitySettings;
  adaptivePreferences?: AdaptivePreferences;
  lastAccessed?: LastAccessedLocation | null;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}
