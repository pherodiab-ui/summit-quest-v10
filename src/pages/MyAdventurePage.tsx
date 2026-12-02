import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Flag,
  ShoppingBag,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { getCompanionEvolutionSummary } from '../algorithms/companionEngine';
import { getOverallCurriculumStats } from '../algorithms/curriculum';
import { resolveSafeCompanionCustomization } from '../algorithms/customizationEngine';
import {
  computeEducationalMetricsSnapshot,
  evaluateAdventureMilestones,
} from '../algorithms/milestoneEngine';
import { calculateLevelProgress } from '../algorithms/progression';
import { ACHIEVEMENTS } from '../constants/achievements';
import { getCompanionById } from '../constants/companions';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import { AppRoute, PresentationStyle, WorldId } from '../types';
import { isFullAdventureActive } from '../utils/presentation';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CompanionAvatar } from '../components/ui/CompanionAvatar';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { ExplorerAvatar } from '../components/ui/ExplorerAvatar';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { StatReadout } from '../components/ui/StatReadout';

export interface MyAdventurePageProps {
  workspace: StudentWorkspaceSnapshot;
  onUpdatePresentationStyle: (style: PresentationStyle) => void;
  onNavigate: (route: AppRoute, worldId?: WorldId) => void;
}

export const MyAdventurePage: React.FC<MyAdventurePageProps> = ({
  workspace,
  onUpdatePresentationStyle,
  onNavigate,
}) => {
  const { profile, nodeProgress, achievements, quests } = workspace;
  const fullAdventure = isFullAdventureActive(profile.settings);
  const currentStyle: PresentationStyle =
    profile.settings.presentationStyle === 'full-adventure' ? 'full-adventure' : 'calm-adventure';

  const levelSummary = calculateLevelProgress(profile.xp);
  const companion = getCompanionById(profile.activeCompanionId);
  const overallStats = getOverallCurriculumStats(nodeProgress);

  const metrics = computeEducationalMetricsSnapshot({
    profile,
    nodeProgress,
    learningHistory: workspace.learningHistory,
    processedCompletions: [],
    skillMastery: workspace.skillMastery,
    conceptMastery: workspace.conceptMastery,
  });

  const milestoneEval = evaluateAdventureMilestones({
    profile,
    nodeProgress,
    learningHistory: workspace.learningHistory,
    processedCompletions: [],
    skillMastery: workspace.skillMastery,
    conceptMastery: workspace.conceptMastery,
    timestampIso: profile.updatedAt,
  });

  const evoSummary = getCompanionEvolutionSummary(
    profile.activeCompanionId,
    profile.customization.companionEvolution?.[profile.activeCompanionId],
    metrics
  );
  const compCustom = resolveSafeCompanionCustomization(
    profile.customization.companionCustomization?.[profile.activeCompanionId],
    profile.customization.ownedItemIds
  );

  const claimableCount = quests.filter((q) => q.status === 'completed' && !q.claimedAt).length;
  const activeQuestCount = quests.filter((q) => q.status === 'active').length;
  const unlockedAchCount = ACHIEVEMENTS.filter((def) => Boolean(achievements[def.id]?.unlockedAt)).length;
  const unlockedMilestonesCount = milestoneEval.statuses.filter((s) => s.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            My Adventure
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Your avatar, companion, quests, shop, and collection.
          </p>
        </div>

        <SegmentedControl<PresentationStyle>
          ariaLabel="Adventure view style"
          value={currentStyle}
          onChange={onUpdatePresentationStyle}
          options={[
            { value: 'calm-adventure', label: 'Calm Adventure' },
            { value: 'full-adventure', label: 'Full Adventure' },
          ]}
        />
      </div>

      {/* Character & Companion Spotlight */}
      <Card padding="md" variant={fullAdventure ? 'adventure' : 'default'}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex items-center -space-x-2 shrink-0">
              <ExplorerAvatar
                emblem={profile.customization.avatarEmblem}
                frame={profile.customization.avatarFrame}
                tone={profile.customization.bannerTone}
                appearance={profile.customization.avatarAppearance}
                size="md"
              />
              {!profile.settings.calmFocusMode ? (
                <div className="rounded-xl bg-[var(--bg-surface)] p-0.5 ring-2 ring-[var(--bg-surface)] shadow-xs">
                  <CompanionAvatar
                    companionId={companion.id}
                    frameId={profile.customization.avatarFrame}
                    form={evoSummary.currentSpec.form}
                    customization={compCustom}
                    size="sm"
                  />
                </div>
              ) : null}
            </div>
            <div className="space-y-0.5 min-w-0">
              <p className="text-lg font-bold text-[var(--text-primary)] truncate">
                {profile.displayName}
              </p>
              <p className="text-sm text-[var(--text-secondary)]">
                Level {levelSummary.level} · {levelSummary.rankTitle}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Companion: {companion.name} ({evoSummary.currentSpec.title})
              </p>
            </div>
          </div>

          <Button variant="primary" size="md" onClick={() => onNavigate('profile')}>
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            <span>Avatar &amp; Companion</span>
          </Button>
        </div>
      </Card>

      {/* Four Clear Adventure Destinations */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card padding="md" interactive className="flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <Flag className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="text-base font-semibold">Quests</h2>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              {claimableCount > 0
                ? `${claimableCount} reward${claimableCount === 1 ? '' : 's'} ready to claim`
                : `${activeQuestCount} active quest${activeQuestCount === 1 ? '' : 's'}`}
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onNavigate('quests')}>
            <span>Open Quests</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Card>

        <Card padding="md" interactive className="flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <ShoppingBag className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="text-base font-semibold">Shop</h2>
            </div>
            <p className="text-sm text-[var(--text-secondary)] font-mono-tabular">
              {profile.coins} coins available
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onNavigate('shop')}>
            <span>Open Shop</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Card>

        <Card padding="md" interactive className="flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <Award className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="text-base font-semibold">Achievements &amp; Collection</h2>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              {unlockedAchCount}/{ACHIEVEMENTS.length} achievements · {unlockedMilestonesCount}/
              {milestoneEval.statuses.length} milestones
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onNavigate('achievements')}>
            <span>Open Collection</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Card>

        <Card padding="md" interactive className="flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="text-base font-semibold">Inventory &amp; Profiles</h2>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              {profile.customization.ownedItemIds.length} unlocked items
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onNavigate('profile')}>
            <span>Manage Inventory</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Card>
      </div>

      {/* Progressive Disclosure: Detailed Adventure Statistics */}
      <ExpandableSection
        title="Adventure Statistics"
        summary={`Level ${levelSummary.level} · ${profile.xp} XP · ${profile.stars}★`}
        defaultOpen={fullAdventure}
        reducedMotion={profile.settings.reducedMotion}
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatReadout
              label="Level"
              value={`Level ${levelSummary.level}`}
              detail={levelSummary.rankTitle}
            />
            <StatReadout
              label="XP"
              value={`${profile.xp} XP`}
              detail={`${levelSummary.xpForNextLevel - levelSummary.currentLevelXp} to next`}
            />
            <StatReadout
              label="Coins & Stars"
              value={`${profile.coins} / ${profile.stars}★`}
              detail={`${overallStats.starsEarned}/${overallStats.maxStars} world stars`}
            />
            <StatReadout
              label="Stages Completed"
              value={`${overallStats.completed}/${overallStats.total}`}
              detail={`${overallStats.percent}% overall`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ProgressBar
              label={`XP to Level ${levelSummary.level + 1}`}
              value={levelSummary.currentLevelXp}
              max={levelSummary.xpForNextLevel}
              valueLabel={`${levelSummary.currentLevelXp} / ${levelSummary.xpForNextLevel}`}
            />
            {evoSummary.nextSpec ? (
              <ProgressBar
                label={`Companion: ${evoSummary.nextSpec.title}`}
                value={evoSummary.progressPercentToNext}
                max={100}
                valueLabel={`${evoSummary.progressPercentToNext}%`}
              />
            ) : (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{companion.name} reached Form 3 ({evoSummary.currentSpec.title}).</span>
              </div>
            )}
          </div>
        </div>
      </ExpandableSection>
    </div>
  );
};
