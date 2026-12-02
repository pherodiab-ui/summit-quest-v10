import {
  AccessibilitySettings,
  AvatarEmblemId,
  LearningPreferencePreset,
  NavItem,
} from '../types';

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  theme: 'light',
  presentationStyle: 'calm-adventure',
  dyslexiaFont: false,
  largeText: false,
  fontSizePx: 16,
  letterSpacingEm: 0,
  wordSpacingEm: 0,
  lineHeight: 1.6,
  reducedMotion: false,
  calmFocusMode: false,
  soundEffectsEnabled: true,
  ttsEnabled: true,
  ttsRate: 1.0,
  sessionGoalMinutes: 15,
  movementBreakEnabled: false,
  movementBreakMinutes: 15,
};

export interface LearningPresetDefinition {
  id: LearningPreferencePreset;
  label: string;
  shortTag: string;
  description: string;
  recommendedSettings: Partial<AccessibilitySettings>;
}

export const LEARNING_PREFERENCE_PRESETS: LearningPresetDefinition[] = [
  {
    id: 'standard',
    label: 'Balanced Standard',
    shortTag: 'Standard pacing & spacing',
    description:
      'Clean Lexend typography, gentle micro-transitions, and 15-minute study sprints. Every control remains customizable.',
    recommendedSettings: {
      dyslexiaFont: false,
      largeText: false,
      fontSizePx: 16,
      letterSpacingEm: 0,
      wordSpacingEm: 0,
      lineHeight: 1.6,
      reducedMotion: false,
      calmFocusMode: false,
      sessionGoalMinutes: 15,
      movementBreakEnabled: false,
    },
  },
  {
    id: 'adhd-friendly',
    label: 'Focus-First (ADHD-Friendly)',
    shortTag: 'Low clutter · Break reminders',
    description:
      'Enables Calm Focus Mode, reduces motion distractions, sets 15-minute sprints, and turns on gentle movement-break reminders.',
    recommendedSettings: {
      dyslexiaFont: false,
      fontSizePx: 16.5,
      letterSpacingEm: 0.01,
      wordSpacingEm: 0.02,
      lineHeight: 1.65,
      reducedMotion: true,
      calmFocusMode: true,
      sessionGoalMinutes: 15,
      movementBreakEnabled: true,
      movementBreakMinutes: 15,
    },
  },
  {
    id: 'dyslexia-friendly',
    label: 'Clear-Read (Dyslexia-Friendly)',
    shortTag: 'High-legibility type · Warm contrast',
    description:
      'Activates Atkinson Hyperlegible typography, Warm Paper low-glare background, wider letter/word spacing, and speech playback support.',
    recommendedSettings: {
      theme: 'warm-paper',
      dyslexiaFont: true,
      largeText: true,
      fontSizePx: 17.5,
      letterSpacingEm: 0.03,
      wordSpacingEm: 0.08,
      lineHeight: 1.75,
      ttsEnabled: true,
      ttsRate: 0.95,
    },
  },
  {
    id: 'combined',
    label: 'Combined Focus + Clear-Read',
    shortTag: 'Full reading & focus support',
    description:
      'Pairs Atkinson Hyperlegible spacing and Warm Paper contrast with Calm Focus Mode, reduced motion, and movement-break reminders.',
    recommendedSettings: {
      theme: 'warm-paper',
      dyslexiaFont: true,
      largeText: true,
      fontSizePx: 17.5,
      letterSpacingEm: 0.03,
      wordSpacingEm: 0.08,
      lineHeight: 1.75,
      reducedMotion: true,
      calmFocusMode: true,
      ttsEnabled: true,
      ttsRate: 0.95,
      sessionGoalMinutes: 15,
      movementBreakEnabled: true,
      movementBreakMinutes: 15,
    },
  },
];

export function buildSettingsForPreset(
  preset: LearningPreferencePreset,
  currentTheme?: AccessibilitySettings['theme'],
  currentPresentationStyle?: AccessibilitySettings['presentationStyle']
): AccessibilitySettings {
  const found =
    LEARNING_PREFERENCE_PRESETS.find((item) => item.id === preset) ??
    LEARNING_PREFERENCE_PRESETS[0];
  return {
    ...DEFAULT_ACCESSIBILITY_SETTINGS,
    ...(currentTheme ? { theme: currentTheme } : {}),
    ...(currentPresentationStyle ? { presentationStyle: currentPresentationStyle } : {}),
    ...found.recommendedSettings,
  };
}

export const AVATAR_EMBLEMS: { id: AvatarEmblemId; label: string }[] = [
  { id: 'compass', label: 'Compass Rose' },
  { id: 'mountain', label: 'Summit Peak' },
  { id: 'prism', label: 'Triangle Prism' },
  { id: 'owl-crest', label: 'Navigator Owl' },
  { id: 'fox-trail', label: 'Pathfinder Fox' },
  { id: 'geometric-star', label: 'North Star' },
];

export const BANNER_TONES: {
  id: 'cobalt' | 'emerald' | 'amber' | 'indigo';
  label: string;
  hex: string;
}[] = [
  { id: 'cobalt', label: 'Cobalt', hex: '#1d4ed8' },
  { id: 'emerald', label: 'Emerald', hex: '#047857' },
  { id: 'amber', label: 'Amber', hex: '#b45309' },
  { id: 'indigo', label: 'Indigo', hex: '#4338ca' },
];

export const GRADE_LEVEL_OPTIONS = [6, 7, 8, 9] as const;

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { route: 'home', label: 'Home' },
  { route: 'worlds', label: 'Worlds' },
  { route: 'learning-path', label: 'My Journey' },
  { route: 'adventure', label: 'My Adventure' },
  { route: 'settings', label: 'Settings' },
];
