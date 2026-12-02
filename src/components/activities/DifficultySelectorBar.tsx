import React from 'react';
import { PauseCircle } from 'lucide-react';
import { DifficultyTier } from '../../types';
import { Button } from '../ui/Button';

export interface DifficultySelectorBarProps {
  difficulty: DifficultyTier;
  onChangeDifficulty?: (tier: DifficultyTier) => void;
  disableDifficultyChange?: boolean;
  stepLabel: string;
  onPauseAndSave?: () => void;
  pauseStatusMessage?: string | null;
}

const TIERS: { id: DifficultyTier; label: string }[] = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

export const DifficultySelectorBar: React.FC<DifficultySelectorBarProps> = ({
  difficulty,
  onChangeDifficulty,
  disableDifficultyChange = false,
  stepLabel,
  onPauseAndSave,
  pauseStatusMessage,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
          {stepLabel}
        </span>

        {onChangeDifficulty ? (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Difficulty tier">
            {TIERS.map((tier) => {
              const selected = tier.id === difficulty;
              return (
                <button
                  key={tier.id}
                  type="button"
                  aria-pressed={selected}
                  disabled={disableDifficultyChange}
                  onClick={() => onChangeDifficulty(tier.id)}
                  className={`min-h-[40px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                    disableDifficultyChange ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                  } ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-2xs ring-1 ring-[var(--accent-primary)]/25'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tier.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {pauseStatusMessage ? (
          <span role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {pauseStatusMessage}
          </span>
        ) : null}
        {onPauseAndSave ? (
          <Button variant="ghost" size="sm" onClick={onPauseAndSave}>
            <PauseCircle className="h-4 w-4" aria-hidden="true" />
            <span>Pause &amp; Save</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
};
