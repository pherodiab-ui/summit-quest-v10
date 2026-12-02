import React from 'react';

export interface RangeSliderProps {
  id: string;
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  description?: string;
  onChange: (value: number) => void;
}

export const RangeSlider: React.FC<RangeSliderProps> = ({
  id,
  label,
  valueLabel,
  value,
  min,
  max,
  step,
  description,
  onChange,
}) => {
  return (
    <div className="space-y-2 py-3 border-b border-[var(--border-subtle)] last:border-b-0">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium text-[var(--text-primary)]">
          {label}
        </label>
        <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
          {valueLabel}
        </span>
      </div>
      {description ? <p className="text-xs text-[var(--text-secondary)]">{description}</p> : null}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2.5 accent-[var(--accent-primary)] cursor-pointer"
      />
    </div>
  );
};
