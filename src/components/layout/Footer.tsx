import React from 'react';
import { AppRoute, WorldId } from '../../types';
import { SummitLogo } from '../ui/SummitLogo';

export interface FooterProps {
  onNavigate: (route: AppRoute, worldId?: WorldId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="no-print mt-12 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 text-sm text-[var(--text-muted)]">
        <div className="flex items-center gap-2.5">
          <SummitLogo size="sm" />
          <p className="text-xs text-[var(--text-secondary)]">
            SummitQuest · Saved locally on this device
          </p>
        </div>
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-4 text-xs font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigate('worlds')}
            className="min-h-[36px] px-1 hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            Worlds
          </button>
          <button
            type="button"
            onClick={() => onNavigate('learning-path')}
            className="min-h-[36px] px-1 hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            My Journey
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="min-h-[36px] px-1 hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            Settings
          </button>
          <button
            type="button"
            onClick={() => onNavigate('educator')}
            className="min-h-[36px] rounded-md border border-[var(--border-subtle)] px-2.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            Parent &amp; Educator View
          </button>
        </nav>
      </div>
    </footer>
  );
};
