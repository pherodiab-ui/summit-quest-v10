import { AccessibilitySettings, PresentationStyle, WorldId } from '../types';

export function resolvePresentationStyle(
  settings?: Partial<AccessibilitySettings> | null
): PresentationStyle {
  return settings?.presentationStyle === 'full-adventure' ? 'full-adventure' : 'calm-adventure';
}

export function isCalmAdventure(settings?: Partial<AccessibilitySettings> | null): boolean {
  return resolvePresentationStyle(settings) === 'calm-adventure' || Boolean(settings?.calmFocusMode);
}

export function isFullAdventureActive(settings?: Partial<AccessibilitySettings> | null): boolean {
  return resolvePresentationStyle(settings) === 'full-adventure' && !settings?.calmFocusMode;
}

export function shouldAnimateDecorative(settings?: Partial<AccessibilitySettings> | null): boolean {
  return isFullAdventureActive(settings) && !settings?.reducedMotion;
}

export const WORLD_SHORT_DOMAINS: Record<WorldId, string> = {
  'math-mountain': 'Geometry',
  'sound-island': 'Sounds & phonics',
  'word-forest': 'Spelling & vocabulary',
  'memory-valley': 'Memory',
  'story-kingdom': 'Reading',
  'focus-city': 'Planning & focus',
};
