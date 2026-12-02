import React, { useEffect } from 'react';
import { Compass } from 'lucide-react';
import { getWorldCompletionStats } from '../../algorithms/curriculum';
import {
  computeCircularRingDashGeometry,
  computeWorldProgressMetrics,
  UNIVERSE_DESKTOP_COORDINATES,
  UNIVERSE_DESKTOP_VIEWBOX,
  UNIVERSE_MOBILE_COORDINATES,
  UNIVERSE_MOBILE_VIEWBOX,
} from '../../algorithms/worldMapHelpers';
import { WORLDS } from '../../constants/worlds';
import { useMapZoomTransition } from '../../hooks/useMapZoomTransition';
import { PresentationStyle, WorldId, WorldNodeProgress } from '../../types';
import { WORLD_SHORT_DOMAINS } from '../../utils/presentation';
import { Card } from '../ui/Card';

export interface LearningUniverseMapProps {
  nodeProgress: Record<string, WorldNodeProgress>;
  recentWorldId?: WorldId | null;
  recommendedWorldId?: WorldId | null;
  overallCompleted: number;
  overallTotal: number;
  overallStars: number;
  overallMaxStars: number;
  calmFocusMode: boolean;
  reducedMotion: boolean;
  presentationStyle?: PresentationStyle;
  variant?: 'navigation' | 'progress';
  onEnterWorld: (worldId: WorldId) => void;
}

function renderWorldEmblemSvg(worldId: WorldId, accentColor: string) {
  switch (worldId) {
    case 'math-mountain':
      return (
        <g>
          <polygon
            points="-24,14 0,-22 24,14"
            fill={accentColor}
            fillOpacity="0.28"
            stroke={accentColor}
            strokeWidth="2.5"
          />
          <polygon points="-10,14 8,-10 24,14" fill={accentColor} fillOpacity="0.45" />
          <line x1="0" y1="-22" x2="0" y2="-32" stroke="var(--text-primary)" strokeWidth="2" />
          <polygon points="0,-32 13,-27 0,-22" fill="var(--accent-gold)" />
        </g>
      );
    case 'word-forest':
      return (
        <g>
          <polygon
            points="-14,10 -4,-16 6,10"
            fill={accentColor}
            fillOpacity="0.45"
            stroke={accentColor}
            strokeWidth="2"
          />
          <polygon
            points="-2,12 10,-20 22,12"
            fill={accentColor}
            fillOpacity="0.3"
            stroke={accentColor}
            strokeWidth="2"
          />
          <rect x="-6" y="10" width="4" height="7" fill="var(--text-secondary)" />
          <rect x="8" y="12" width="4" height="6" fill="var(--text-secondary)" />
        </g>
      );
    case 'sound-island':
      return (
        <g>
          <path
            d="M-24 12 Q0 2 24 12 L24 18 L-24 18 Z"
            fill={accentColor}
            fillOpacity="0.3"
          />
          <rect
            x="-5"
            y="-14"
            width="10"
            height="26"
            rx="2"
            fill="var(--bg-surface)"
            stroke={accentColor}
            strokeWidth="2"
          />
          <circle cx="0" cy="-16" r="5" fill={accentColor} />
          <path
            d="M10 -16 Q16 -12 10 -8"
            fill="none"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M-10 -16 Q-16 -12 -10 -8"
            fill="none"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      );
    case 'memory-valley':
      return (
        <g>
          <rect
            x="-22"
            y="-6"
            width="14"
            height="14"
            rx="3"
            fill={accentColor}
            fillOpacity="0.32"
            stroke={accentColor}
            strokeWidth="2"
          />
          <rect
            x="-4"
            y="-16"
            width="14"
            height="14"
            rx="3"
            fill={accentColor}
            fillOpacity="0.5"
            stroke={accentColor}
            strokeWidth="2"
          />
          <rect
            x="8"
            y="2"
            width="14"
            height="14"
            rx="3"
            fill="var(--bg-surface)"
            stroke={accentColor}
            strokeWidth="2"
          />
        </g>
      );
    case 'story-kingdom':
      return (
        <g>
          <rect
            x="-18"
            y="-4"
            width="36"
            height="20"
            rx="2"
            fill="var(--bg-surface)"
            stroke={accentColor}
            strokeWidth="2"
          />
          <polygon
            points="-20,-4 0,-20 20,-4"
            fill={accentColor}
            fillOpacity="0.4"
            stroke={accentColor}
            strokeWidth="2"
          />
          <rect
            x="-5"
            y="4"
            width="10"
            height="12"
            rx="4"
            fill={accentColor}
            fillOpacity="0.3"
          />
        </g>
      );
    case 'focus-city':
      return (
        <g>
          <rect
            x="-18"
            y="-4"
            width="12"
            height="20"
            rx="2"
            fill={accentColor}
            fillOpacity="0.25"
            stroke={accentColor}
            strokeWidth="2"
          />
          <rect
            x="-3"
            y="-16"
            width="14"
            height="32"
            rx="2"
            fill="var(--bg-surface)"
            stroke={accentColor}
            strokeWidth="2"
          />
          <circle cx="4" cy="-6" r="3.5" fill={accentColor} />
          <rect
            x="13"
            y="2"
            width="9"
            height="14"
            rx="2"
            fill={accentColor}
            fillOpacity="0.35"
            stroke={accentColor}
            strokeWidth="2"
          />
        </g>
      );
  }
}

export const LearningUniverseMap: React.FC<LearningUniverseMapProps> = ({
  nodeProgress,
  recentWorldId,
  recommendedWorldId,
  overallCompleted,
  overallTotal,
  overallStars,
  overallMaxStars,
  calmFocusMode,
  reducedMotion,
  presentationStyle = 'calm-adventure',
  variant = 'navigation',
  onEnterWorld,
}) => {
  const isProgressVariant = variant === 'progress';
  const isFullAdventure = presentationStyle === 'full-adventure' && !calmFocusMode;
  const {
    activeTargetId,
    isTransitioning,
    transitionStyle,
    triggerZoomNavigation,
    cancelTransition,
  } = useMapZoomTransition(reducedMotion);

  useEffect(() => {
    return () => {
      cancelTransition();
    };
  }, [cancelTransition]);

  const handleActivateWorld = (
    worldId: WorldId,
    point: { x: number; y: number },
    viewBox: { width: number; height: number }
  ) => {
    triggerZoomNavigation(worldId, point, viewBox, () => {
      onEnterWorld(worldId);
    });
  };

  return (
    <Card padding="sm" variant={isFullAdventure ? 'adventure' : 'default'} className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-3 border-b border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
          <Compass className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>
            {isProgressVariant
              ? isFullAdventure
                ? 'Adventure Progress Map · Select any world to explore'
                : 'Select a world'
              : isFullAdventure
              ? 'Interactive World Map · Select any landmark to enter'
              : 'Select a world'}
          </span>
        </span>
        {isProgressVariant ? (
          <div className="flex flex-wrap items-center gap-3 font-medium">
            <span className="inline-flex items-center gap-1">
              <span aria-hidden="true">○</span>
              <span>Unstarted</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span aria-hidden="true">◐</span>
              <span>In Progress</span>
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
              <span aria-hidden="true">✓</span>
              <span>Completed</span>
            </span>
          </div>
        ) : (
          <span className="font-mono-tabular">
            {isFullAdventure
              ? `${overallCompleted}/${overallTotal} stages · ${overallStars}/${overallMaxStars}★ · All 6 worlds open`
              : `${overallCompleted}/${overallTotal} completed`}
          </span>
        )}
      </div>

      <div
        className={`relative overflow-hidden rounded-lg mt-3 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] ${
          isTransitioning ? 'pointer-events-none' : ''
        }`}
        aria-busy={isTransitioning}
      >
        <div style={transitionStyle} className="w-full">
          {/* Desktop & Tablet Interactive World Map */}
          <div className="hidden sm:block">
            <svg
              viewBox={`0 0 ${UNIVERSE_DESKTOP_VIEWBOX.width} ${UNIVERSE_DESKTOP_VIEWBOX.height}`}
              role="region"
              aria-label="SummitQuest Interactive Learning Universe Map"
              className="w-full h-auto block"
            >
              {isFullAdventure ? (
                <g>
                  <ellipse
                    cx={UNIVERSE_DESKTOP_COORDINATES['math-mountain'].x}
                    cy={UNIVERSE_DESKTOP_COORDINATES['math-mountain'].y}
                    rx="145"
                    ry="66"
                    fill="var(--world-math)"
                    fillOpacity="0.08"
                  />
                  <ellipse
                    cx={UNIVERSE_DESKTOP_COORDINATES['word-forest'].x}
                    cy={UNIVERSE_DESKTOP_COORDINATES['word-forest'].y}
                    rx="116"
                    ry="72"
                    fill="var(--world-word)"
                    fillOpacity="0.08"
                  />
                  <ellipse
                    cx={UNIVERSE_DESKTOP_COORDINATES['sound-island'].x}
                    cy={UNIVERSE_DESKTOP_COORDINATES['sound-island'].y}
                    rx="116"
                    ry="72"
                    fill="var(--world-sound)"
                    fillOpacity="0.09"
                  />
                  <ellipse
                    cx={UNIVERSE_DESKTOP_COORDINATES['memory-valley'].x}
                    cy={UNIVERSE_DESKTOP_COORDINATES['memory-valley'].y}
                    rx="124"
                    ry="72"
                    fill="var(--world-memory)"
                    fillOpacity="0.08"
                  />
                  <ellipse
                    cx={UNIVERSE_DESKTOP_COORDINATES['story-kingdom'].x}
                    cy={UNIVERSE_DESKTOP_COORDINATES['story-kingdom'].y}
                    rx="116"
                    ry="72"
                    fill="var(--world-story)"
                    fillOpacity="0.08"
                  />
                  <ellipse
                    cx={UNIVERSE_DESKTOP_COORDINATES['focus-city'].x}
                    cy={UNIVERSE_DESKTOP_COORDINATES['focus-city'].y}
                    rx="116"
                    ry="72"
                    fill="var(--world-focus)"
                    fillOpacity="0.09"
                  />

                  <g fill="none" stroke="var(--border-subtle)" strokeWidth="1.2" opacity="0.65">
                    <ellipse cx="480" cy="130" rx="185" ry="80" />
                    <ellipse cx="480" cy="130" rx="285" ry="132" />
                    <path d="M55 345 Q185 288 320 365 T585 355 T905 335" />
                    <path d="M40 85 Q260 35 480 52 T920 90" strokeDasharray="4 4" />
                  </g>
                </g>
              ) : null}

              {/* Connecting Explorer Routes */}
              <g
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                opacity="0.72"
              >
                <path d="M185 155 Q330 105 480 122" />
                <path d="M480 122 Q630 105 775 155" />
                <path d="M185 155 Q155 260 185 365" />
                <path d="M185 365 Q335 390 480 345" />
                <path d="M480 122 Q480 235 480 345" />
                <path d="M480 345 Q630 390 775 365" />
                <path d="M775 155 Q805 260 775 365" />
              </g>

              {WORLDS.map((world) => {
                const pos = UNIVERSE_DESKTOP_COORDINATES[world.id];
                const stats = getWorldCompletionStats(world.id, nodeProgress);
                const metrics = computeWorldProgressMetrics(world, nodeProgress);
                const isActiveTarget = activeTargetId === world.id;
                const isRecent = recentWorldId === world.id;
                const isRecommended = recommendedWorldId === world.id;
                const isComplete = metrics.visualState === 'completed';
                const isLabelTop = world.id === 'math-mountain';

                const desktopRingRadius = 42;
                const ringGeom = computeCircularRingDashGeometry(
                  metrics.completionPercent,
                  desktopRingRadius
                );

                return (
                  <g
                    key={world.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    role="button"
                    tabIndex={0}
                    data-world-id={world.id}
                    data-progress-state={metrics.visualState}
                    aria-label={
                      isProgressVariant
                        ? `${world.name}, ${metrics.statusLabel}, ${metrics.completionPercent}% complete, ${metrics.completedStages} of ${metrics.totalStages} stages completed, ${metrics.starsEarned} of ${metrics.maxStars} stars earned. Enter world.`
                        : `Enter ${world.name}, ${world.category}, ${stats.completed} of ${stats.total} stages completed, ${stats.starsEarned} of ${stats.maxStars} stars earned.`
                    }
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      if (e.detail > 0) {
                        e.currentTarget.blur();
                      }
                      handleActivateWorld(
                        world.id,
                        { x: pos.x, y: pos.y },
                        UNIVERSE_DESKTOP_VIEWBOX
                      );
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleActivateWorld(
                          world.id,
                          { x: pos.x, y: pos.y },
                          UNIVERSE_DESKTOP_VIEWBOX
                        );
                      }
                    }}
                    className="sq-map-node cursor-pointer focus:outline-none"
                  >
                    {/* Accessible Circular Keyboard Focus Ring */}
                    <circle
                      cx="0"
                      cy="0"
                      r={isProgressVariant ? 54 : 52}
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="3"
                      className="sq-node-focus-ring"
                    />

                    {/* Subtle Hover Ring */}
                    <circle
                      cx="0"
                      cy="0"
                      r={isProgressVariant ? 49 : 47}
                      fill="none"
                      stroke={world.accentColor}
                      strokeWidth="2"
                      strokeDasharray="5 3"
                      className="sq-node-hover-ring"
                    />

                    {/* Completed World Subtle Celebratory Frame (Static) */}
                    {isProgressVariant && isComplete && !calmFocusMode ? (
                      <circle
                        cx="0"
                        cy="0"
                        r="48"
                        fill={world.accentColor}
                        fillOpacity="0.08"
                        stroke="#047857"
                        strokeOpacity="0.45"
                        strokeWidth="1.5"
                      />
                    ) : null}

                    {/* Recommended / Active Target Halo */}
                    {isActiveTarget || (!isProgressVariant && isRecent) || (isProgressVariant && isRecommended && !isComplete) ? (
                      <circle
                        cx="0"
                        cy="0"
                        r={isProgressVariant ? 50 : 49}
                        fill={world.accentColor}
                        fillOpacity={isActiveTarget ? '0.22' : '0.09'}
                        stroke={isActiveTarget ? 'var(--accent-primary)' : world.accentColor}
                        strokeWidth={isActiveTarget ? '3' : '1.8'}
                        strokeDasharray={!isActiveTarget && isProgressVariant ? '4 4' : undefined}
                      />
                    ) : null}

                    {/* Progress Variant: Dynamic Circular Completion Track + Proportional Clockwise Arc */}
                    {isProgressVariant ? (
                      <g aria-hidden="true">
                        <circle
                          cx="0"
                          cy="0"
                          r={desktopRingRadius}
                          fill="none"
                          stroke="var(--border-strong)"
                          strokeOpacity="0.42"
                          strokeWidth="4.5"
                        />
                        {ringGeom.clampedPercent > 0 ? (
                          <circle
                            cx="0"
                            cy="0"
                            r={desktopRingRadius}
                            fill="none"
                            stroke={world.accentColor}
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            strokeDasharray={ringGeom.strokeDasharray}
                            strokeDashoffset={ringGeom.strokeDashoffset}
                            transform="rotate(-90)"
                            className={reducedMotion ? undefined : 'sq-progress-ring-arc'}
                          />
                        ) : null}
                      </g>
                    ) : null}

                    {/* Landmark Crest Disc */}
                    <circle
                      cx="0"
                      cy="0"
                      r={isProgressVariant ? 35 : 39}
                      fill="var(--bg-surface)"
                      stroke={
                        isActiveTarget
                          ? 'var(--accent-primary)'
                          : isProgressVariant && metrics.visualState === 'unstarted'
                          ? 'var(--border-strong)'
                          : world.accentColor
                      }
                      strokeWidth={isActiveTarget ? 3.2 : 2.3}
                    />

                    <g transform={isProgressVariant ? 'scale(0.9)' : undefined}>
                      {renderWorldEmblemSvg(world.id, world.accentColor)}
                    </g>

                    {/* Non-Color Status Badge */}
                    {isComplete ? (
                      <g transform={isProgressVariant ? 'translate(32, -32)' : 'translate(27, -27)'}>
                        <circle
                          cx="0"
                          cy="0"
                          r="10"
                          fill="#047857"
                          stroke="var(--bg-surface)"
                          strokeWidth="2"
                        />
                        <path
                          d="M-4 0 L-1 3 L4 -3"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </g>
                    ) : isProgressVariant && metrics.visualState === 'in-progress' ? (
                      <g transform="translate(32, -32)">
                        <circle
                          cx="0"
                          cy="0"
                          r="10"
                          fill={world.accentColor}
                          stroke="var(--bg-surface)"
                          strokeWidth="2"
                        />
                        <text
                          x="0"
                          y="3.5"
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="10"
                          fontWeight="700"
                        >
                          ◐
                        </text>
                      </g>
                    ) : isProgressVariant ? (
                      <g transform="translate(32, -32)">
                        <circle
                          cx="0"
                          cy="0"
                          r="9.5"
                          fill="var(--bg-surface)"
                          stroke="var(--border-strong)"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="0"
                          cy="0"
                          r="3.2"
                          fill="none"
                          stroke="var(--text-muted)"
                          strokeWidth="1.4"
                        />
                      </g>
                    ) : isRecent ? (
                      <g transform="translate(27, -27)">
                        <circle
                          cx="0"
                          cy="0"
                          r="10"
                          fill="var(--accent-primary)"
                          stroke="var(--bg-surface)"
                          strokeWidth="2"
                        />
                        <polygon points="-2,-4 4,0 -2,4" fill="#ffffff" />
                      </g>
                    ) : null}

                    {/* Landmark Plaque */}
                    {isProgressVariant ? (
                      <g transform={`translate(0, ${isLabelTop ? -80 : 69})`}>
                        <rect
                          x="-94"
                          y="-18"
                          width="188"
                          height="50"
                          rx="8"
                          fill="var(--bg-surface)"
                          stroke={
                            isActiveTarget
                              ? 'var(--accent-primary)'
                              : isComplete
                              ? '#047857'
                              : 'var(--border-subtle)'
                          }
                          strokeWidth={isActiveTarget || isComplete ? 1.8 : 1.2}
                        />
                        <text
                          x="0"
                          y="-3"
                          textAnchor="middle"
                          fill="var(--text-primary)"
                          fontSize="12.5"
                          fontWeight="700"
                        >
                          {world.name}
                        </text>
                        <text
                          x="0"
                          y="12"
                          textAnchor="middle"
                          fill={
                            isComplete
                              ? '#047857'
                              : metrics.visualState === 'in-progress'
                              ? world.accentColor
                              : 'var(--text-muted)'
                          }
                          fontSize="10.5"
                          fontWeight="700"
                        >
                          {metrics.completionPercent}% Complete
                        </text>
                        <text
                          x="0"
                          y="25"
                          textAnchor="middle"
                          fill="var(--text-secondary)"
                          fontSize="10"
                          fontWeight="500"
                        >
                          {metrics.completedStages}/{metrics.totalStages} Stages · {metrics.starsEarned}/{metrics.maxStars}★
                        </text>
                      </g>
                    ) : (
                      <g transform={`translate(0, ${isLabelTop ? -66 : 58})`}>
                        <rect
                          x="-88"
                          y="-16"
                          width="176"
                          height="38"
                          rx="8"
                          fill="var(--bg-surface)"
                          stroke={
                            isActiveTarget ? 'var(--accent-primary)' : 'var(--border-subtle)'
                          }
                          strokeWidth={isActiveTarget ? 2 : 1.2}
                        />
                        <text
                          x="0"
                          y="1"
                          textAnchor="middle"
                          fill="var(--text-primary)"
                          fontSize="13"
                          fontWeight="700"
                        >
                          {world.name}
                        </text>
                        <text
                          x="0"
                          y="16"
                          textAnchor="middle"
                          fill="var(--text-secondary)"
                          fontSize="10.5"
                          fontWeight="500"
                        >
                          {isFullAdventure
                            ? `${stats.completed}/${stats.total} stages · ${stats.starsEarned}/${stats.maxStars}★`
                            : `${WORLD_SHORT_DOMAINS[world.id]} · ${stats.completed}/${stats.total}`}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Mobile Interactive Constellation Map (< 640px) */}
          <div className="sm:hidden">
            <svg
              viewBox={`0 0 ${UNIVERSE_MOBILE_VIEWBOX.width} ${UNIVERSE_MOBILE_VIEWBOX.height}`}
              role="region"
              aria-label="SummitQuest Interactive Learning Universe Mobile Map"
              className="w-full h-auto block"
            >
              {isFullAdventure ? (
                <g>
                  {WORLDS.map((world) => {
                    const mPos = UNIVERSE_MOBILE_COORDINATES[world.id];
                    return (
                      <ellipse
                        key={`halo-${world.id}`}
                        cx={mPos.x}
                        cy={mPos.y}
                        rx="74"
                        ry="48"
                        fill={world.accentColor}
                        fillOpacity="0.08"
                      />
                    );
                  })}
                </g>
              ) : null}

              <g
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="2.4"
                strokeDasharray="6 6"
                opacity="0.72"
              >
                <path d="M112 94 L308 110 L112 274 L308 290 L112 454 L308 470" />
              </g>

              {WORLDS.map((world) => {
                const pos = UNIVERSE_MOBILE_COORDINATES[world.id];
                const stats = getWorldCompletionStats(world.id, nodeProgress);
                const metrics = computeWorldProgressMetrics(world, nodeProgress);
                const isActiveTarget = activeTargetId === world.id;
                const isRecent = recentWorldId === world.id;
                const isRecommended = recommendedWorldId === world.id;
                const isComplete = metrics.visualState === 'completed';

                const mobileRingRadius = 36;
                const ringGeom = computeCircularRingDashGeometry(
                  metrics.completionPercent,
                  mobileRingRadius
                );

                return (
                  <g
                    key={`mobile-${world.id}`}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    role="button"
                    tabIndex={0}
                    data-world-id={world.id}
                    data-progress-state={metrics.visualState}
                    aria-label={
                      isProgressVariant
                        ? `${world.name}, ${metrics.statusLabel}, ${metrics.completionPercent}% complete, ${metrics.completedStages} of ${metrics.totalStages} stages completed, ${metrics.starsEarned} of ${metrics.maxStars} stars earned. Enter world.`
                        : `Enter ${world.name}, ${stats.completed} of ${stats.total} stages completed, ${stats.starsEarned} of ${stats.maxStars} stars earned.`
                    }
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      if (e.detail > 0) {
                        e.currentTarget.blur();
                      }
                      handleActivateWorld(
                        world.id,
                        { x: pos.x, y: pos.y },
                        UNIVERSE_MOBILE_VIEWBOX
                      );
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleActivateWorld(
                          world.id,
                          { x: pos.x, y: pos.y },
                          UNIVERSE_MOBILE_VIEWBOX
                        );
                      }
                    }}
                    className="sq-map-node cursor-pointer focus:outline-none"
                  >
                    <circle
                      cx="0"
                      cy="0"
                      r={isProgressVariant ? 45 : 46}
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="3"
                      className="sq-node-focus-ring"
                    />

                    {isActiveTarget || (!isProgressVariant && isRecent) || (isProgressVariant && isRecommended && !isComplete) ? (
                      <circle
                        cx="0"
                        cy="0"
                        r={isProgressVariant ? 42 : 43}
                        fill={world.accentColor}
                        fillOpacity={isActiveTarget ? '0.22' : '0.09'}
                        stroke={isActiveTarget ? 'var(--accent-primary)' : world.accentColor}
                        strokeWidth={isActiveTarget ? '3' : '1.8'}
                        strokeDasharray={!isActiveTarget && isProgressVariant ? '4 4' : undefined}
                      />
                    ) : null}

                    {/* Progress Variant: Mobile Dynamic Completion Track + Arc */}
                    {isProgressVariant ? (
                      <g aria-hidden="true">
                        <circle
                          cx="0"
                          cy="0"
                          r={mobileRingRadius}
                          fill="none"
                          stroke="var(--border-strong)"
                          strokeOpacity="0.42"
                          strokeWidth="4"
                        />
                        {ringGeom.clampedPercent > 0 ? (
                          <circle
                            cx="0"
                            cy="0"
                            r={mobileRingRadius}
                            fill="none"
                            stroke={world.accentColor}
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray={ringGeom.strokeDasharray}
                            strokeDashoffset={ringGeom.strokeDashoffset}
                            transform="rotate(-90)"
                            className={reducedMotion ? undefined : 'sq-progress-ring-arc'}
                          />
                        ) : null}
                      </g>
                    ) : null}

                    <circle
                      cx="0"
                      cy="0"
                      r={isProgressVariant ? 30 : 35}
                      fill="var(--bg-surface)"
                      stroke={
                        isActiveTarget
                          ? 'var(--accent-primary)'
                          : isProgressVariant && metrics.visualState === 'unstarted'
                          ? 'var(--border-strong)'
                          : world.accentColor
                      }
                      strokeWidth={isActiveTarget ? 3 : 2.2}
                    />

                    <g transform={isProgressVariant ? 'scale(0.82)' : 'scale(0.9)'}>
                      {renderWorldEmblemSvg(world.id, world.accentColor)}
                    </g>

                    {isComplete ? (
                      <g transform={isProgressVariant ? 'translate(26, -26)' : 'translate(24, -24)'}>
                        <circle
                          cx="0"
                          cy="0"
                          r="9"
                          fill="#047857"
                          stroke="var(--bg-surface)"
                          strokeWidth="2"
                        />
                        <path
                          d="M-3.5 0 L-1 2.5 L3.5 -2.5"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </g>
                    ) : isProgressVariant && metrics.visualState === 'in-progress' ? (
                      <g transform="translate(26, -26)">
                        <circle
                          cx="0"
                          cy="0"
                          r="9"
                          fill={world.accentColor}
                          stroke="var(--bg-surface)"
                          strokeWidth="2"
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="9"
                          fontWeight="700"
                        >
                          ◐
                        </text>
                      </g>
                    ) : isProgressVariant ? (
                      <g transform="translate(26, -26)">
                        <circle
                          cx="0"
                          cy="0"
                          r="8.5"
                          fill="var(--bg-surface)"
                          stroke="var(--border-strong)"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="0"
                          cy="0"
                          r="2.8"
                          fill="none"
                          stroke="var(--text-muted)"
                          strokeWidth="1.3"
                        />
                      </g>
                    ) : isRecent ? (
                      <g transform="translate(24, -24)">
                        <circle
                          cx="0"
                          cy="0"
                          r="9"
                          fill="var(--accent-primary)"
                          stroke="var(--bg-surface)"
                          strokeWidth="2"
                        />
                        <polygon points="-2,-3.5 3.5,0 -2,3.5" fill="#ffffff" />
                      </g>
                    ) : null}

                    {isProgressVariant ? (
                      <g transform="translate(0, 60)">
                        <rect
                          x="-88"
                          y="-16"
                          width="176"
                          height="46"
                          rx="8"
                          fill="var(--bg-surface)"
                          stroke={
                            isActiveTarget
                              ? 'var(--accent-primary)'
                              : isComplete
                              ? '#047857'
                              : 'var(--border-subtle)'
                          }
                          strokeWidth={isActiveTarget || isComplete ? 1.8 : 1.2}
                        />
                        <text
                          x="0"
                          y="-2"
                          textAnchor="middle"
                          fill="var(--text-primary)"
                          fontSize="11.5"
                          fontWeight="700"
                        >
                          {world.name}
                        </text>
                        <text
                          x="0"
                          y="12"
                          textAnchor="middle"
                          fill={
                            isComplete
                              ? '#047857'
                              : metrics.visualState === 'in-progress'
                              ? world.accentColor
                              : 'var(--text-muted)'
                          }
                          fontSize="10"
                          fontWeight="700"
                        >
                          {metrics.completionPercent}% Complete
                        </text>
                        <text
                          x="0"
                          y="24"
                          textAnchor="middle"
                          fill="var(--text-secondary)"
                          fontSize="9.5"
                          fontWeight="500"
                        >
                          {metrics.completedStages}/{metrics.totalStages} Stages · {metrics.starsEarned}/{metrics.maxStars}★
                        </text>
                      </g>
                    ) : (
                      <g transform="translate(0, 52)">
                        <rect
                          x="-84"
                          y="-14"
                          width="168"
                          height="36"
                          rx="8"
                          fill="var(--bg-surface)"
                          stroke={
                            isActiveTarget ? 'var(--accent-primary)' : 'var(--border-subtle)'
                          }
                          strokeWidth={isActiveTarget ? 2 : 1.2}
                        />
                        <text
                          x="0"
                          y="1"
                          textAnchor="middle"
                          fill="var(--text-primary)"
                          fontSize="12.5"
                          fontWeight="700"
                        >
                          {world.name}
                        </text>
                        <text
                          x="0"
                          y="16"
                          textAnchor="middle"
                          fill="var(--text-secondary)"
                          fontSize="10"
                          fontWeight="500"
                        >
                          {isFullAdventure
                            ? `${stats.completed}/${stats.total} stages · ${stats.starsEarned}/${stats.maxStars}★`
                            : `${WORLD_SHORT_DOMAINS[world.id]} · ${stats.completed}/${stats.total}`}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </Card>
  );
};
