import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  Lock,
  Play,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import {
  getNextRecommendedNode,
  getWorldCompletionStats,
  isNodeUnlocked,
} from '../algorithms/curriculum';
import { getStageTrailNodeMeta, WORLD_ENVIRONMENT_THEMES } from '../algorithms/worldMapHelpers';
import { getStagesForLevel } from '../constants/levelStages';
import { getWorldById } from '../constants/worlds';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import { AppRoute, LearningStageType, LevelNodeDefinition, WorldId } from '../types';
import { isFullAdventureActive, WORLD_SHORT_DOMAINS } from '../utils/presentation';
import { WorldProgressionMap } from '../components/adventure/WorldProgressionMap';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ReadAloudButton } from '../components/ui/ReadAloudButton';
import { EmptyState, SegmentedControl } from '../components/ui/SegmentedControl';
import { SectionHeader } from '../components/ui/SectionHeader';
import { WorldArtwork } from '../components/ui/WorldArtwork';

export interface WorldDetailPlaceholderProps {
  worldId: WorldId;
  initialLevelId?: string;
  workspace: StudentWorkspaceSnapshot;
  onSelectLevel?: (levelId: string) => void;
  onNavigate: (
    route: AppRoute,
    worldId?: WorldId,
    levelId?: string,
    stageType?: LearningStageType
  ) => void;
}

type WorldLayoutMode = 'trail' | 'list';

export const WorldDetailPlaceholder: React.FC<WorldDetailPlaceholderProps> = ({
  worldId,
  initialLevelId,
  workspace,
  onSelectLevel,
  onNavigate,
}) => {
  const world = getWorldById(worldId);
  const envTheme = WORLD_ENVIRONMENT_THEMES[world.id];
  const recommendedNode =
    getNextRecommendedNode(world.id, workspace.nodeProgress) ?? world.nodes[0];
  const resolvedInitialNode =
    world.nodes.find((node) => node.id === initialLevelId) ?? recommendedNode;

  const { settings } = workspace.profile;
  const fullAdventure = isFullAdventureActive(settings);

  const [selectedNode, setSelectedNode] = useState<LevelNodeDefinition>(resolvedInitialNode);
  const [layoutMode, setLayoutMode] = useState<WorldLayoutMode>('trail');

  useEffect(() => {
    const match = world.nodes.find((node) => node.id === initialLevelId) ?? recommendedNode;
    setSelectedNode(match);
    setLayoutMode('trail');
  }, [world.id, initialLevelId]);

  const worldStats = getWorldCompletionStats(world.id, workspace.nodeProgress);

  const handleSelectStageNode = (node: LevelNodeDefinition) => {
    setSelectedNode(node);
    onSelectLevel?.(node.id);
  };

  const renderSelectedStageCard = () => {
    if (!selectedNode) {
      return (
        <EmptyState
          title="Select a Stage"
          description="Choose any stage to view its details."
        />
      );
    }

    const selectedProgress = workspace.nodeProgress[selectedNode.id];
    const selectedUnlocked = isNodeUnlocked(selectedNode, workspace.nodeProgress);
    const selectedCompleted = selectedProgress?.status === 'completed';
    const prerequisiteTitles = selectedNode.prerequisiteIds
      .map((pid) => world.nodes.find((n) => n.id === pid)?.title ?? pid)
      .filter(Boolean);

    return (
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Stage {String(selectedNode.order).padStart(2, '0')} ·{' '}
              {selectedCompleted ? 'Completed' : selectedUnlocked ? 'Available' : 'Locked'}
            </p>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              {selectedNode.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{selectedNode.subtitle}</p>
          </div>
          <ReadAloudButton
            text={`${selectedNode.title}. ${selectedNode.subtitle}.`}
            enabled={settings.ttsEnabled}
            rate={settings.ttsRate}
            label="Read Aloud"
          />
        </div>

        {!selectedUnlocked && prerequisiteTitles.length > 0 ? (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
            Complete first: {prerequisiteTitles.join(', ')}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant={selectedUnlocked || selectedCompleted ? 'primary' : 'secondary'}
            disabled={!selectedUnlocked && !selectedCompleted}
            onClick={() => onNavigate('level-detail', world.id, selectedNode.id, 'discover')}
          >
            <span>
              {selectedCompleted
                ? 'Revisit Stage'
                : selectedUnlocked
                ? 'Open Stage'
                : 'Locked'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <ExpandableSection
          title="Stage Details & Objectives"
          summary={
            fullAdventure
              ? `${selectedProgress?.starsEarned ?? 0}/3★ · ${selectedProgress?.masteryScore ?? 0}% mastery`
              : `${selectedNode.estimatedMinutes} min`
          }
          defaultOpen={fullAdventure}
          reducedMotion={settings.reducedMotion}
        >
          <div className="space-y-4">
            {fullAdventure || (selectedProgress && selectedProgress.attempts > 0) ? (
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Stars</p>
                  <p className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                    {selectedProgress?.starsEarned ?? 0} / 3 ★
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Mastery</p>
                  <p className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                    {selectedProgress?.masteryScore ?? 0}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Time</p>
                  <p className="font-mono-tabular font-medium text-[var(--text-primary)]">
                    ~{selectedNode.estimatedMinutes} min
                  </p>
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">What you will learn</h3>
              <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
                {selectedNode.learningObjectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </div>

            {!getStagesForLevel(selectedNode).some((s) => s.isImplemented) ? (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <ShieldAlert className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Stage briefing ready.</span>
              </div>
            ) : null}
          </div>
        </ExpandableSection>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => onNavigate('worlds')}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Worlds</span>
        </Button>

        <SegmentedControl
          ariaLabel={`Switch ${world.name} view between map and stage list`}
          options={[
            { value: 'trail', label: 'Map' },
            { value: 'list', label: 'Stage List' },
          ]}
          value={layoutMode}
          onChange={setLayoutMode}
        />
      </div>

      {/* World Header */}
      <Card
        padding="md"
        variant={fullAdventure ? 'adventure' : 'default'}
        className={fullAdventure ? 'sq-topo-backdrop' : ''}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {!settings.calmFocusMode ? (
            <div className="lg:col-span-4">
              <WorldArtwork
                src={world.artworkPath}
                alt={`${world.name} landscape`}
                title={world.name}
                accentColor={world.accentColor}
                className="aspect-[16/10]"
              />
            </div>
          ) : null}
          <div className={`${settings.calmFocusMode ? 'lg:col-span-12' : 'lg:col-span-8'} space-y-4`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                  {world.name}
                </h1>
                <p className="text-sm font-medium" style={{ color: world.accentColor }}>
                  {fullAdventure
                    ? `${world.focusDomain} · ${envTheme.biomeLabel}`
                    : WORLD_SHORT_DOMAINS[world.id]}
                </p>
              </div>
              <ReadAloudButton
                text={`${world.name}. ${WORLD_SHORT_DOMAINS[world.id]}. ${worldStats.completed} of ${worldStats.total} stages completed.`}
                enabled={settings.ttsEnabled}
                rate={settings.ttsRate}
                label="Read Aloud"
              />
            </div>

            {fullAdventure ? (
              <p className="text-sm text-[var(--text-secondary)]">{world.summary}</p>
            ) : null}

            <div className={`grid grid-cols-1 gap-4 ${fullAdventure ? 'sm:grid-cols-2' : ''}`}>
              <ProgressBar
                label="Stages Completed"
                value={worldStats.completed}
                max={Math.max(1, worldStats.total)}
                valueLabel={`${worldStats.completed} / ${worldStats.total}`}
                accentColor={world.accentColor}
              />
              {fullAdventure ? (
                <ProgressBar
                  label="Stars Earned"
                  value={worldStats.starsEarned}
                  max={Math.max(1, worldStats.maxStars)}
                  valueLabel={`${worldStats.starsEarned} / ${worldStats.maxStars} Stars`}
                  accentColor={world.accentColor}
                />
              ) : null}
            </div>

            {!fullAdventure ? (
              <ExpandableSection
                title="About this world"
                summary={`${worldStats.starsEarned}/${worldStats.maxStars}★`}
                reducedMotion={settings.reducedMotion}
              >
                <p className="text-sm text-[var(--text-secondary)]">{world.summary}</p>
              </ExpandableSection>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Trail Map Mode */}
      {layoutMode === 'trail' ? (
        <div className="space-y-6">
          <WorldProgressionMap
            worldId={world.id}
            worldName={world.name}
            accentColor={world.accentColor}
            nodes={world.nodes}
            nodeProgress={workspace.nodeProgress}
            selectedNodeId={selectedNode.id}
            calmFocusMode={settings.calmFocusMode}
            reducedMotion={settings.reducedMotion}
            presentationStyle={settings.presentationStyle}
            onSelectNode={handleSelectStageNode}
            onEnterNode={(node) => onNavigate('level-detail', world.id, node.id, 'discover')}
            onLockedNodeInspect={handleSelectStageNode}
          />

          {/* In Calm Adventure, show only the selected stage card below the map (not all 12 cards) */}
          {!fullAdventure ? renderSelectedStageCard() : null}
        </div>
      ) : null}

      {/* Stage List + Selected Stage Inspector (shown in List Mode or Full Adventure) */}
      {layoutMode === 'list' || fullAdventure ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <SectionHeader
              title="Stages"
              subtitle={
                fullAdventure
                  ? 'Select a stage to inspect or open.'
                  : 'Select a stage to see details.'
              }
            />

            <div className="space-y-2.5">
              {world.nodes.map((node) => {
                const progress = workspace.nodeProgress[node.id];
                const meta = getStageTrailNodeMeta(
                  world.id,
                  node,
                  world.nodes,
                  workspace.nodeProgress
                );
                const isSelected = selectedNode?.id === node.id;
                const starsEarned = progress?.starsEarned ?? 0;

                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectStageNode(node)}
                    className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                      meta.state === 'locked' ? 'opacity-65' : ''
                    } ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]/55 shadow-2xs'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs font-medium text-[var(--text-muted)]">
                          Stage {String(node.order).padStart(2, '0')}
                          {meta.specialRoleLabel ? ` · ${meta.specialRoleLabel}` : ''}
                          {fullAdventure && progress && progress.attempts > 0
                            ? ` · ${progress.masteryScore}% · ${starsEarned}/3★`
                            : ''}
                        </p>
                        <h3 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                          {meta.isBoss ? (
                            <Crown
                              className="h-4 w-4 text-[var(--accent-gold)] shrink-0"
                              aria-hidden="true"
                            />
                          ) : null}
                          <span>{node.title}</span>
                        </h3>
                        {fullAdventure || isSelected ? (
                          <p className="text-sm text-[var(--text-secondary)]">{node.subtitle}</p>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-semibold shrink-0 pt-0.5">
                        {meta.state === 'completed' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Done</span>
                          </span>
                        ) : meta.state === 'recommended' ? (
                          <span className="inline-flex items-center gap-1 text-[var(--accent-gold)]">
                            <Play className="h-4 w-4" aria-hidden="true" />
                            <span>Next</span>
                          </span>
                        ) : meta.state === 'available' ? (
                          <span className="inline-flex items-center gap-1 text-[var(--accent-primary)]">
                            <Unlock className="h-4 w-4" aria-hidden="true" />
                            <span>Open</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                            <Lock className="h-4 w-4" aria-hidden="true" />
                            <span>Locked</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="sticky top-24">{renderSelectedStageCard()}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
