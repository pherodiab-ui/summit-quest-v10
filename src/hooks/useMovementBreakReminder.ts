import { useCallback, useEffect, useState } from 'react';

export interface MovementBreakState {
  isDue: boolean;
  dismissBreak: () => void;
  snoozeBreak: (minutes?: number) => void;
  triggerPreview: () => void;
}

export function useMovementBreakReminder(
  enabled: boolean,
  intervalMinutes: number
): MovementBreakState {
  const [isDue, setIsDue] = useState(false);
  const [nextDelayMs, setNextDelayMs] = useState(() => Math.max(1, intervalMinutes) * 60 * 1000);

  useEffect(() => {
    setNextDelayMs(Math.max(1, intervalMinutes) * 60 * 1000);
  }, [intervalMinutes]);

  useEffect(() => {
    if (!enabled) {
      setIsDue(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setIsDue(true);
    }, nextDelayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [enabled, nextDelayMs, isDue]);

  const dismissBreak = useCallback(() => {
    setIsDue(false);
    setNextDelayMs(Math.max(1, intervalMinutes) * 60 * 1000);
  }, [intervalMinutes]);

  const snoozeBreak = useCallback((minutes = 5) => {
    setIsDue(false);
    setNextDelayMs(Math.max(1, minutes) * 60 * 1000);
  }, []);

  const triggerPreview = useCallback(() => {
    setIsDue(true);
  }, []);

  return { isDue, dismissBreak, snoozeBreak, triggerPreview };
}
