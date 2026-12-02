import React from 'react';
import { Timer } from 'lucide-react';
import { Button } from './Button';

export interface MovementBreakBannerProps {
  intervalMinutes: number;
  onDismiss: () => void;
  onSnooze: () => void;
}

export const MovementBreakBanner: React.FC<MovementBreakBannerProps> = ({
  intervalMinutes,
  onDismiss,
  onSnooze,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print rounded-xl border border-[var(--border-strong)] bg-[var(--accent-soft)] px-4 py-3.5 text-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Timer className="h-5 w-5 shrink-0 text-[var(--accent-primary)] mt-0.5" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold text-[var(--text-primary)]">
              Movement Break Reminder ({intervalMinutes} min sprint)
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Take 1–2 minutes to stretch, relax your eyes, or grab water before continuing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={onSnooze}>
            <span>Snooze 5 min</span>
          </Button>
          <Button variant="primary" size="sm" onClick={onDismiss}>
            <span>Done</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
