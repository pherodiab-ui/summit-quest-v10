import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Lock,
  Play,
  Unlock,
} from 'lucide-react';
import { isNodeUnlocked } from '../../algorithms/curriculum';
import {
  buildWorldTrailPath,
  getStageTrailNodeMeta,
  TrailPoint,
  WORLD_DESKTOP_TRAIL_LAYOUTS,
  WORLD_ENVIRONMENT_THEMES,
  WORLD_MOBILE_TRAIL_LAYOUTS,
} from '../../algorithms/worldMapHelpers';
import { getStagesForLevel } from '../../constants/levelStages';
import { useMapZoomTransition } from '../../hooks/useMapZoomTransition';
import { LevelNodeDefinition, PresentationStyle, WorldId, WorldNodeProgress } from '../../types';
import { Card } from '../ui/Card';
import {
  WorldDesktopScenery,
  WorldMapDefs,
  WorldMobileScenery,
} from './WorldMapScenery';

export interface WorldProgressionMapProps {
  worldId: WorldId;
  worldName: string;
  accentColor: string;
  nodes: LevelNodeDefinition[];
  nodeProgress: Record<string, WorldNodeProgress>;
  selectedNodeId: string;
  calmFocusMode: boolean;
  reducedMotion?: boolean;
  presentationStyle?: PresentationStyle;
  onSelectNode: (node: LevelNodeDefinition) => void;
  onEnterNode?: (node: LevelNodeDefinition) => void;
  onLockedNodeInspect?: (node: LevelNodeDefinition) => void;
}

export const WorldProgressionMap: React.FC<WorldProgressionMapProps> = ({
  worldId,
  worldName,
  accentColor,
  nodes,
  nodeProgress,
  selectedNodeId,
  calmFocusMode,
  reducedMotion = false,
  presentationStyle = 'calm-adventure',
  onSelectNode,
  onEnterNode,
  onLockedNodeInspect,
}) => {
  const isFullAdventure = presentationStyle === 'full-adventure' && !calmFocusMode;
  const envTheme = WORLD_ENVIRONMENT_THEMES[worldId];
  const desktopLayout = WORLD_DESKTOP_TRAIL_LAYOUTS[worldId];
  const mobileLayout = WORLD_MOBILE_TRAIL_LAYOUTS[worldId];

  const [lockedNotice, setLockedNotice] = useState<{
    nodeId: string;
    title: string;
    prerequisites: string[];
  } | null>(null);

  const {
    activeTargetId,
    isTransitioning,
    transitionStyle,
    triggerZoomNavigation,
    cancelTransition,
  } = useMapZoomTransition(reducedMotion);

  useEffect(() => {
    cancelTransition();
    setLockedNotice(null);
  }, [worldId, cancelTransition]);

  useEffect(() => {
    return () => {
      cancelTransition();
    };
  }, [cancelTransition]);

  const desktopPoints = desktopLayout.points.slice(0, nodes.length);
  const mobilePoints = mobileLayout.points.slice(0, nodes.length);

  // Highlight path through the furthest unlocked or completed checkpoint
  const furthestActiveIndex = nodes.reduce((highest, node, idx) => {
    const unlocked = isNodeUnlocked(node, nodeProgress) || nodeProgress[node.id]?.status === 'completed';
    return unlocked ? idx : highest;
  }, 0);

  const desktopTrailD = buildWorldTrailPath(worldId, desktopPoints);
  const desktopCompletedTrailD = buildWorldTrailPath(
    worldId,
    desktopPoints.slice(0, Math.max(1, furthestActiveIndex + 1))
  );

  const mobileTrailD = buildWorldTrailPath(worldId, mobilePoints);
  const mobileCompletedTrailD = buildWorldTrailPath(
    worldId,
    mobilePoints.slice(0, Math.max(1, furthestActiveIndex + 1))
  );

  const handleActivateWaypoint = (
    node: LevelNodeDefinition,
    point: TrailPoint,
    viewBox: { width: number; height: number }
  ) => {
    const progress = nodeProgress[node.id];
    const unlocked = isNodeUnlocked(node, nodeProgress) || progress?.status === 'completed';
    const isPlayable = getStagesForLevel(node).some((s) => s.isImplemented);

    onSelectNode(node);

    if (!unlocked || !isPlayable) {
      const prereqTitles = node.prerequisiteIds
        .map((pid) => nodes.find((n) => n.id === pid)?.title ?? pid)
        .filter(Boolean);
      setLockedNotice({
        nodeId: node.id,
        title: node.title,
        prerequisites: prereqTitles,
      });
      onLockedNodeInspect?.(node);
      return;
    }

    setLockedNotice(null);

    if (onEnterNode) {
      triggerZoomNavigation(node.id, point, viewBox, () => {
        onEnterNode(node);
      });
    }
  };

  const renderWaypointGroup = (
    node: LevelNodeDefinition,
    pt: TrailPoint,
    viewBox: { width: number; height: number },
    isMobileVariant: boolean
  ) => {
    const progress = nodeProgress[node.id];
    const meta = getStageTrailNodeMeta(worldId, node, nodes, nodeProgress);
    const isSelected = selectedNodeId === node.id;
    const isActiveTarget = activeTargetId === node.id;
    const stars = progress?.starsEarned ?? 0;
    const unlocked = isNodeUnlocked(node, nodeProgress) || progress?.status === 'completed';
    const isPlayable = getStagesForLevel(node).some((s) => s.isImplemented);
    const canEnter = unlocked && isPlayable;

    const fillColor =
      meta.state === 'completed'
        ? '#047857'
        : meta.state === 'recommended' || meta.state === 'available'
        ? accentColor
        : 'var(--bg-surface)';

    const textColor = meta.state === 'locked' ? 'var(--text-muted)' : '#ffffff';

    const strokeColor =
      isActiveTarget || isSelected
        ? 'var(--text-primary)'
        : meta.state === 'recommended'
        ? 'var(--accent-gold)'
        : meta.state === 'locked'
        ? 'var(--border-strong)'
        : accentColor;

    const radius = meta.isBoss || meta.isCapstone ? (isMobileVariant ? 24 : 24) : isMobileVariant ? 21 : 20;
    const plaqueWidth = isMobileVariant ? 164 : 156;
    const plaqueHalf = plaqueWidth / 2;
    const maxChars = isMobileVariant ? 20 : 21;
    const displayTitle =
      node.title.length > maxChars ? `${node.title.slice(0, maxChars - 2)}…` : node.title;

    return (
      <g
        key={`${isMobileVariant ? 'm-' : 'd-'}${node.id}`}
        transform={`translate(${pt.x}, ${pt.y})`}
        role="button"
        tabIndex={0}
        data-node-id={node.id}
        data-unlocked={canEnter ? 'true' : 'false'}
        aria-pressed={isSelected}
        aria-label={`Stage ${node.order}: ${node.title}. ${meta.stateLabel}.${
          meta.specialRoleLabel ? ` ${meta.specialRoleLabel}.` : ''
        } ${stars} of 3 stars. ${
          canEnter
            ? onEnterNode
              ? 'Activate to open stage briefing.'
              : 'Available now.'
            : 'Locked until prerequisites are completed.'
        }`}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          if (e.detail > 0) {
            e.currentTarget.blur();
          }
          handleActivateWaypoint(node, pt, viewBox);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleActivateWaypoint(node, pt, viewBox);
          }
        }}
        className="sq-map-node cursor-pointer focus:outline-none"
        opacity={meta.state === 'locked' ? 0.58 : 1}
      >
        {/* Accessible Keyboard Focus Ring */}
        <circle
          cx="0"
          cy="0"
          r={radius + 14}
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="3"
          className="sq-node-focus-ring"
        />

        {/* Hover Ring for Unlocked Stages */}
        {canEnter ? (
          <circle
            cx="0"
            cy="0"
            r={radius + 11}
            fill="none"
            stroke={accentColor}
            strokeWidth="2"
            strokeDasharray="4 3"
            className="sq-node-hover-ring"
          />
        ) : null}

        {/* Recommended Target Halo */}
        {meta.state === 'recommended' ? (
          <circle
            cx="0"
            cy="0"
            r={radius + 8}
            fill="var(--accent-gold)"
            fillOpacity="0.18"
            stroke="var(--accent-gold)"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        ) : null}

        {/* Selected / Active Zoom Ring */}
        {isActiveTarget || isSelected ? (
          <circle
            cx="0"
            cy="0"
            r={radius + 11}
            fill={isActiveTarget ? accentColor : 'none'}
            fillOpacity={isActiveTarget ? 0.2 : 0}
            stroke={isActiveTarget ? 'var(--accent-primary)' : 'var(--text-primary)'}
            strokeWidth={isActiveTarget ? 3 : 2.5}
          />
        ) : null}

        {/* Boss & Capstone Medallion Frame */}
        {meta.isBoss || meta.isCapstone ? (
          <circle
            cx="0"
            cy="0"
            r={radius + 5}
            fill="none"
            stroke={meta.isBoss ? 'var(--accent-gold)' : accentColor}
            strokeWidth="1.6"
            strokeDasharray={meta.isBoss ? '4 2.5' : undefined}
            strokeOpacity={meta.state === 'locked' ? 0.35 : 0.78}
          />
        ) : null}

        <circle
          cx="0"
          cy="0"
          r={radius}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={isActiveTarget || isSelected ? 3 : 2.2}
        />

        <text x="0" y="5" textAnchor="middle" fill={textColor} fontSize="12" fontWeight="700">
          {String(node.order).padStart(2, '0')}
        </text>

        {/* Non-color Status Symbol Badge */}
        <g transform={`translate(${radius - 2}, -${radius - 2})`}>
          <circle
            cx="0"
            cy="0"
            r="10"
            fill="var(--bg-surface)"
            stroke={
              meta.state === 'completed'
                ? '#047857'
                : meta.state === 'recommended'
                ? 'var(--accent-gold)'
                : meta.state === 'available'
                ? accentColor
                : 'var(--border-strong)'
            }
            strokeWidth="1.5"
          />
          <text
            x="0"
            y="3.5"
            textAnchor="middle"
            fill={
              meta.state === 'completed'
                ? '#047857'
                : meta.state === 'recommended'
                ? 'var(--accent-gold)'
                : meta.state === 'available'
                ? accentColor
                : 'var(--text-muted)'
            }
            fontSize="10"
            fontWeight="800"
          >
            {meta.symbol}
          </text>
        </g>

        {/* Boss or Capstone Tag Above Node */}
        {meta.specialRoleLabel ? (
          <g transform={`translate(0, -${radius + 13})`}>
            <rect
              x="-44"
              y="-9"
              width="88"
              height="17"
              rx="8.5"
              fill="var(--bg-surface)"
              stroke={meta.isBoss ? 'var(--accent-gold)' : accentColor}
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="3"
              textAnchor="middle"
              fill="var(--text-primary)"
              fontSize="9"
              fontWeight="700"
            >
              {meta.isBoss ? '★ BOSS' : '◆ CAPSTONE'}
            </text>
          </g>
        ) : null}

        {/* Checkpoint Label Plaque */}
        <g transform={`translate(0, ${radius + 17})`}>
          <rect
            x={-plaqueHalf}
            y="-11"
            width={plaqueWidth}
            height="24"
            rx="6"
            fill="var(--bg-surface)"
            fillOpacity="0.96"
            stroke={
              isActiveTarget || isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)'
            }
            strokeWidth={isActiveTarget || isSelected ? 1.8 : 1}
          />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize={isMobileVariant ? '10' : '10.5'}
            fontWeight="600"
          >
            {displayTitle}
          </text>
        </g>
      </g>
    );
  };

  return (
    <Card padding="md" className="space-y-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]">
          <Compass className="h-4 w-4 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
          <span>{isFullAdventure ? envTheme.trailTitle : `${worldName} Path`}</span>
          {isFullAdventure ? (
            <span className="font-normal text-[var(--text-muted)]">· {envTheme.biomeLabel}</span>
          ) : null}
        </span>
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1">
            <CheckCircle2
              className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300"
              aria-hidden="true"
            />
            <span>{isFullAdventure ? 'Completed (✓)' : 'Done'}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Play className="h-3.5 w-3.5" style={{ color: accentColor }} aria-hidden="true" />
            <span>{isFullAdventure ? 'Recommended (▶)' : 'Next'}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Unlock className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{isFullAdventure ? 'Available (○)' : 'Open'}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Lock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>{isFullAdventure ? 'Locked (✕)' : 'Locked'}</span>
          </span>
        </div>
      </div>

      {lockedNotice ? (
        <div
          role="status"
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2"
        >
          <span>
            <strong className="text-[var(--text-primary)]">{lockedNotice.title}</strong> is locked.
            {lockedNotice.prerequisites.length > 0
              ? ` Complete prerequisite first: ${lockedNotice.prerequisites.join(', ')}.`
              : ' Complete prior checkpoints first.'}
          </span>
          <button
            type="button"
            onClick={() => setLockedNotice(null)}
            className="rounded px-2 py-1 font-semibold text-[var(--accent-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div
        className={`relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] ${
          isTransitioning ? 'pointer-events-none' : ''
        }`}
        aria-busy={isTransitioning}
      >
        <div style={transitionStyle} className="w-full">
          {/* Desktop / Tablet Illustrated Progression Map */}
          <div className="hidden md:block">
            <svg
              viewBox={`0 0 ${desktopLayout.viewBox.width} ${desktopLayout.viewBox.height}`}
              role="region"
              aria-label={`${worldName} ${nodes.length}-stage progression trail`}
              className="w-full h-auto block"
            >
              <WorldMapDefs idPrefix="d" worldId={worldId} accentColor={accentColor} />
              <WorldDesktopScenery
                idPrefix="d"
                worldId={worldId}
                accentColor={accentColor}
                isFullAdventure={isFullAdventure}
                points={desktopPoints}
              />

              {/* Trail outer curb */}
              <path
                d={desktopTrailD}
                fill="none"
                stroke="var(--bg-surface)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.9"
              />
              {/* Upcoming dashed path */}
              <path
                d={desktopTrailD}
                fill="none"
                stroke={accentColor}
                strokeWidth="3"
                strokeDasharray={worldId === 'focus-city' ? '10 5' : '7 6'}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.45"
              />
              {/* Unlocked / completed journey ribbon */}
              {furthestActiveIndex > 0 ? (
                <path
                  d={desktopCompletedTrailD}
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.92"
                />
              ) : null}

              {nodes.map((node, index) => {
                const pt = desktopLayout.points[index] ?? { x: 120 + index * 160, y: 240 };
                return renderWaypointGroup(node, pt, desktopLayout.viewBox, false);
              })}
            </svg>
          </div>

          {/* Mobile Illustrated Progression Map */}
          <div className="md:hidden">
            <svg
              viewBox={`0 0 ${mobileLayout.viewBox.width} ${mobileLayout.viewBox.height}`}
              role="region"
              aria-label={`${worldName} ${nodes.length}-stage mobile progression trail`}
              className="w-full h-auto block"
            >
              <WorldMapDefs idPrefix="m" worldId={worldId} accentColor={accentColor} />
              <WorldMobileScenery
                idPrefix="m"
                worldId={worldId}
                accentColor={accentColor}
                isFullAdventure={isFullAdventure}
                points={mobilePoints}
              />

              <path
                d={mobileTrailD}
                fill="none"
                stroke="var(--bg-surface)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.9"
              />
              <path
                d={mobileTrailD}
                fill="none"
                stroke={accentColor}
                strokeWidth="3"
                strokeDasharray={worldId === 'focus-city' ? '10 5' : '7 6'}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.45"
              />
              {furthestActiveIndex > 0 ? (
                <path
                  d={mobileCompletedTrailD}
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.92"
                />
              ) : null}

              {nodes.map((node, index) => {
                const pt = mobileLayout.points[index] ?? { x: 210, y: 100 + index * 90 };
                return renderWaypointGroup(node, pt, mobileLayout.viewBox, true);
              })}
            </svg>
          </div>
        </div>
      </div>
    </Card>
  );
};
