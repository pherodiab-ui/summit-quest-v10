import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Gift, Sparkles } from 'lucide-react';
import { resolveSafeQuestTargetRoute } from '../algorithms/questEngine';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import { AppRoute, LearningStageType, QuestRecord, WorldId } from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SectionHeader } from '../components/ui/SectionHeader';
import { isFullAdventureActive } from '../utils/presentation';

export interface QuestsPageProps {
  workspace: StudentWorkspaceSnapshot;
  onClaimQuest: (questCompositeId: string) => Promise<{
    ok: boolean;
    message: string;
    xpGranted: number;
    coinsGranted: number;
    starsGranted: number;
  }>;
  onNavigate: (
    route: AppRoute,
    worldId?: WorldId,
    levelId?: string,
    stageType?: LearningStageType
  ) => void;
}

export const QuestsPage: React.FC<QuestsPageProps> = ({
  workspace,
  onClaimQuest,
  onNavigate,
}) => {
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const { profile, quests, nodeProgress, activitySessions } = workspace;
  const isFullAdventure = isFullAdventureActive(profile.settings);
  const reducedMotion = profile.settings.reducedMotion;

  const claimable = quests.filter((q) => q.status === 'completed' && !q.claimedAt);
  const dailyActive = quests.filter(
    (q) => q.cadence === 'daily' && q.status === 'active'
  );
  const weeklyActive = quests.filter(
    (q) => q.cadence === 'weekly' && q.status === 'active'
  );
  const adventureActive = quests.filter(
    (q) => q.cadence === 'adventure' && q.status === 'active'
  );
  const claimedHistory = quests.filter(
    (q) => q.status === 'claimed' || (q.status === 'completed' && Boolean(q.claimedAt))
  );

  const handleClaim = async (quest: QuestRecord) => {
    setClaimingId(quest.compositeId);
    try {
      const res = await onClaimQuest(quest.compositeId);
      setFeedback({ ok: res.ok, message: res.message });
    } finally {
      setClaimingId(null);
    }
  };

  const handleShortcut = (quest: QuestRecord) => {
    const safeTarget = resolveSafeQuestTargetRoute(quest, nodeProgress, activitySessions);
    onNavigate(
      safeTarget.route,
      safeTarget.worldId,
      safeTarget.levelId,
      safeTarget.stageType
    );
  };

  const renderQuestCard = (quest: QuestRecord) => {
    const isClaimable = quest.status === 'completed' && !quest.claimedAt;
    const isClaimed = quest.status === 'claimed' || Boolean(quest.claimedAt);

    return (
      <Card
        key={quest.compositeId}
        variant={isClaimable ? 'adventure' : 'default'}
        padding="md"
        className={`flex flex-col justify-between gap-4 ${
          isClaimable ? 'border-amber-400/70 dark:border-amber-600/60' : ''
        }`}
      >
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
              {quest.cadence === 'daily'
                ? 'Daily Quest'
                : quest.cadence === 'weekly'
                ? 'Weekly Quest'
                : 'Adventure Goal'}
            </span>
            <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-gold)]">
              +{quest.rewardXp} XP · +{quest.rewardCoins} Coins
              {quest.rewardStars ? ` · +${quest.rewardStars}★` : ''}
            </span>
          </div>

          <h3 className="text-base font-semibold text-[var(--text-primary)]">{quest.title}</h3>
          <p className="text-sm text-[var(--text-secondary)]">{quest.description}</p>

          <ProgressBar
            size="sm"
            label="Objective Progress"
            value={quest.currentCount}
            max={quest.targetCount}
            valueLabel={`${Math.min(quest.currentCount, quest.targetCount)} / ${quest.targetCount}`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          {isClaimable ? (
            <Button
              variant="primary"
              size="sm"
              fullWidth
              disabled={claimingId === quest.compositeId}
              onClick={() => handleClaim(quest)}
            >
              <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {claimingId === quest.compositeId ? 'Claiming...' : 'Claim Earned Rewards'}
              </span>
            </Button>
          ) : isClaimed ? (
            <div className="inline-flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Rewards Claimed</span>
            </div>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => handleShortcut(quest)}
            >
              <span>Go to Eligible Activity</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Button>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Expedition Journal"
        title="Adventure Quests"
        subtitle="Supportive daily, weekly, and long-term quests tailored to your unlocked stages. Completed rewards stay claimable even across day changes."
        action={
          <Button variant="secondary" size="sm" onClick={() => onNavigate('worlds')}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explore Worlds</span>
          </Button>
        }
      />

      {feedback ? (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.ok
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      {/* Claimable Rewards Ready */}
      {claimable.length > 0 ? (
        <section
          aria-label="Ready to claim quests"
          className="space-y-4 rounded-2xl border border-amber-400/50 bg-[var(--bg-adventure)] p-5 sq-adventure-surface"
        >
          <div className="flex items-center gap-2 text-[var(--accent-gold)]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Ready to Claim ({claimable.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {claimable.map(renderQuestCard)}
          </div>
        </section>
      ) : null}

      {/* Daily Quests */}
      <section aria-label="Daily quests" className="space-y-4">
        <SectionHeader
          title="Daily Quests"
          subtitle="Refreshes cleanly each local calendar day. Unclaimed completed rewards are preserved."
        />
        {dailyActive.length === 0 ? (
          <Card padding="md" className="text-sm text-[var(--text-secondary)]">
            All active daily quests for today have been completed.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dailyActive.map(renderQuestCard)}
          </div>
        )}
      </section>

      {/* Weekly Quests */}
      <ExpandableSection
        title="Weekly Expedition Quests"
        summary={`${weeklyActive.length} active`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        {weeklyActive.length === 0 ? (
          <Card padding="md" className="text-sm text-[var(--text-secondary)]">
            All active weekly quests for this week are complete.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {weeklyActive.map(renderQuestCard)}
          </div>
        )}
      </ExpandableSection>

      {/* Long-Term Adventure Quests */}
      <ExpandableSection
        title="Long-Term Adventure Goals"
        summary={`${adventureActive.length} active`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        {adventureActive.length === 0 ? (
          <Card padding="md" className="text-sm text-[var(--text-secondary)]">
            Every long-term adventure quest goal has been fulfilled!
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {adventureActive.map(renderQuestCard)}
          </div>
        )}
      </ExpandableSection>

      {/* Claimed Quests History */}
      {claimedHistory.length > 0 ? (
        <ExpandableSection
          title="Completed Quests"
          summary={`${claimedHistory.length} claimed`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {claimedHistory.map(renderQuestCard)}
          </div>
        </ExpandableSection>
      ) : null}
    </div>
  );
};
