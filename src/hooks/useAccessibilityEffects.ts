import { useEffect } from 'react';
import { AccessibilitySettings } from '../types';

export function useAccessibilityEffects(settings: AccessibilitySettings): void {
  useEffect(() => {
    const root = document.documentElement;

    root.classList.remove('dark', 'theme-warm-paper');
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'warm-paper') {
      root.classList.add('theme-warm-paper');
    }

    root.classList.toggle('dyslexia-font', settings.dyslexiaFont);
    root.classList.toggle('reduce-motion', settings.reducedMotion);
    root.classList.toggle('calm-focus', settings.calmFocusMode);
    const isFull = settings.presentationStyle === 'full-adventure' && !settings.calmFocusMode;
    root.classList.toggle('calm-adventure', !isFull);
    root.classList.toggle('full-adventure', isFull);

    const fontSize = Math.max(14, Math.min(22, settings.fontSizePx || (settings.largeText ? 17.5 : 16)));
    const letterSpacing = Math.max(0, Math.min(0.1, settings.letterSpacingEm ?? 0));
    const wordSpacing = Math.max(0, Math.min(0.25, settings.wordSpacingEm ?? 0));
    const lineHeight = Math.max(1.35, Math.min(2.1, settings.lineHeight ?? 1.6));

    root.style.setProperty('--base-font-size', `${fontSize}px`);
    root.style.setProperty('--body-letter-spacing', `${letterSpacing}em`);
    root.style.setProperty('--body-word-spacing', `${wordSpacing}em`);
    root.style.setProperty('--body-line-height', `${lineHeight}`);
  }, [
    settings.theme,
    settings.presentationStyle,
    settings.dyslexiaFont,
    settings.largeText,
    settings.fontSizePx,
    settings.letterSpacingEm,
    settings.wordSpacingEm,
    settings.lineHeight,
    settings.reducedMotion,
    settings.calmFocusMode,
  ]);
}
