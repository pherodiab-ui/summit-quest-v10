import React from 'react';

export interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  valueLabel?: string;
  accentColor?: string;
  size?: 'sm' | 'md';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  value,
  max,
  valueLabel,
  accentColor,
  size = 'md',
}) => {
  const safeMax = Math.max(1, max);
  const clampedValue = Math.max(0, Math.min(safeMax, value));
  const percent = Math.round((clampedValue / safeMax) * 100);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="font-medium text-[var(--text-primary)] truncate">{label}</span>
        <span className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)] whitespace-nowrap shrink-0">
          {valueLabel ?? `${clampedValue} / ${safeMax} (${percent}%)`}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clampedValue}
        className={`${size === 'sm' ? 'h-2' : 'h-2.5'} w-full overflow-hidden rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)]`}
      >
        <div
          className="h-full rounded-full transition-[width] duration-200 ease-out"
          style={{
            width: `${percent}%`,
            backgroundColor: accentColor ?? 'var(--accent-primary)',
          }}
        />
      </div>
    </div>
  );
};
