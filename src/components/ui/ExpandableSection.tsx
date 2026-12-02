import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface ExpandableSectionProps {
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (nextOpen: boolean) => void;
  reducedMotion?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const ExpandableSection: React.FC<ExpandableSectionProps> = ({
  title,
  summary,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  reducedMotion = false,
  className = '',
  children,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = typeof controlledOpen === 'boolean';
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
  const contentId = useId();

  const toggle = () => {
    const next = !isOpen;
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] ${className}`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={toggle}
        className="flex w-full min-h-[44px] items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer rounded-xl hover:bg-[var(--bg-subtle)]/60 transition-colors"
      >
        <div className="min-w-0 flex-1">
          <span className="text-sm font-semibold text-[var(--text-primary)]">{title}</span>
          {summary ? (
            <span className="ml-2 text-xs text-[var(--text-muted)]">{summary}</span>
          ) : null}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] ${
            reducedMotion ? '' : 'transition-transform duration-150'
          } ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {isOpen ? (
        <div id={contentId} className="border-t border-[var(--border-subtle)] px-4 py-4">
          {children}
        </div>
      ) : null}
    </div>
  );
};
