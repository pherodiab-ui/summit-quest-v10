import React from 'react';

export interface ToggleSwitchProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  id,
  label,
  description,
  checked,
  onChange,
}) => {
  return (
    <div className="flex items-start justify-between gap-4 py-4 border-b border-[var(--border-subtle)] last:border-b-0">
      <div className="space-y-1 max-w-xl">
        <label
          htmlFor={id}
          className="block text-base font-medium text-[var(--text-primary)] cursor-pointer"
        >
          {label}
        </label>
        <p className="text-sm text-[var(--text-secondary)]">{description}</p>
      </div>

      <div className="flex items-center gap-3 shrink-0 pt-0.5">
        <span className="font-mono-tabular text-xs font-medium text-[var(--text-muted)] w-8 text-right">
          {checked ? 'On' : 'Off'}
        </span>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-150 cursor-pointer ${
            checked
              ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]'
              : 'bg-[var(--bg-subtle)] border-[var(--border-strong)]'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform duration-150 ${
              checked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );
};
