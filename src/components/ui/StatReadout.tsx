import React from 'react';

export interface StatReadoutProps {
  label: string;
  value: string | number;
  detail?: string;
}

export const StatReadout: React.FC<StatReadoutProps> = ({ label, value, detail }) => {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
      <p className="font-mono-tabular text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
        {value}
      </p>
      {detail ? <p className="text-xs text-[var(--text-secondary)]">{detail}</p> : null}
    </div>
  );
};
