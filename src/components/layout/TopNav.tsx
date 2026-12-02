import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Home,
  Map,
  Menu,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { PRIMARY_NAV_ITEMS } from '../../constants/designTokens';
import { AppRoute, WorldId } from '../../types';
import { Button } from '../ui/Button';
import { SummitLogo } from '../ui/SummitLogo';

export interface TopNavProps {
  currentRoute: AppRoute;
  studentName: string;
  studentLevel?: number;
  isFullAdventure?: boolean;
  isActiveLearning?: boolean;
  onExitLearning?: () => void;
  onNavigate: (route: AppRoute, worldId?: WorldId) => void;
}

const NAV_ICONS: Partial<Record<AppRoute, React.ComponentType<{ className?: string }>>> = {
  home: Home,
  worlds: Map,
  'learning-path': Compass,
  adventure: Sparkles,
  settings: SlidersHorizontal,
};

function isNavItemActive(itemRoute: AppRoute, currentRoute: AppRoute): boolean {
  if (currentRoute === itemRoute) return true;
  if (
    itemRoute === 'worlds' &&
    (currentRoute === 'world-detail' || currentRoute === 'level-detail')
  ) {
    return true;
  }
  if (itemRoute === 'learning-path' && currentRoute === 'revision-camp') {
    return true;
  }
  if (
    itemRoute === 'adventure' &&
    (currentRoute === 'quests' ||
      currentRoute === 'shop' ||
      currentRoute === 'achievements' ||
      currentRoute === 'profile')
  ) {
    return true;
  }
  return false;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentRoute,
  studentName,
  studentLevel,
  isFullAdventure = false,
  isActiveLearning = false,
  onExitLearning,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleSelect = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  if (isActiveLearning) {
    return (
      <header className="no-print sticky top-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-xs border-b border-[var(--border-subtle)] shadow-2xs">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[var(--accent-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>

        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer rounded-lg py-1 pr-2 text-left transition-colors"
          >
            <SummitLogo size="md" />
            <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
              SummitQuest
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {onExitLearning ? (
              <Button variant="secondary" size="sm" onClick={onExitLearning}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </Button>
            ) : null}
            <Button variant="ghost" size="sm" onClick={() => handleSelect('settings')}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Settings</span>
            </Button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="no-print sticky top-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-xs border-b border-[var(--border-subtle)] shadow-2xs">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[var(--accent-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 sm:gap-6 px-4 sm:px-6 lg:px-8 h-16">
        {/* Zone 1: SummitQuest brand crest & wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          aria-current={currentRoute === 'home' ? 'page' : undefined}
          className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer rounded-lg py-1 pr-2 text-left transition-colors"
        >
          <SummitLogo size="md" />
          <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
            SummitQuest
          </span>
        </button>

        {/* Zone 2: 5 concise single-line navigation destinations with icons + short labels */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-3 lg:gap-5">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive = isNavItemActive(item.route, currentRoute);
            const Icon = NAV_ICONS[item.route];
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'text-[var(--accent-primary)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                <span>{item.label}</span>
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-[var(--accent-primary)]"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Profile) + mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant={currentRoute === 'profile' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleSelect('profile')}
            aria-label={`Open explorer profile for ${studentName}`}
            className="hidden md:inline-flex max-w-[180px]"
          >
            <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{studentName}</span>
            {isFullAdventure && typeof studentLevel === 'number' ? (
              <span className="font-mono-tabular text-[11px] opacity-85 shrink-0">
                Lv.{studentLevel}
              </span>
            ) : null}
          </Button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer hover:bg-[var(--bg-subtle)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 space-y-1 shadow-md"
        >
          {[
            ...PRIMARY_NAV_ITEMS,
            {
              route: 'profile' as AppRoute,
              label:
                isFullAdventure && typeof studentLevel === 'number'
                  ? `Profile (${studentName} · Lv.${studentLevel})`
                  : `Profile (${studentName})`,
            },
          ].map((item) => {
            const isActive = isNavItemActive(item.route, currentRoute);
            const Icon = NAV_ICONS[item.route] ?? User;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      ) : null}
    </header>
  );
};
