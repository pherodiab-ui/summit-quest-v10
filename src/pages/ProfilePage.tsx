import React, { useEffect, useState } from 'react';
import { CalendarClock, Check, Plus, RotateCcw, Sparkles, Trash2, UserCheck } from 'lucide-react';
import { getCompanionEvolutionSummary } from '../algorithms/companionEngine';
import { getWorldCompletionStats } from '../algorithms/curriculum';
import {
  isAvatarOptionOwned,
  isCompanionOptionOwned,
  resolveSafeAvatarAppearance,
  resolveSafeCompanionCustomization,
} from '../algorithms/customizationEngine';
import { computeEducationalMetricsSnapshot } from '../algorithms/milestoneEngine';
import { calculateLevelProgress } from '../algorithms/progression';
import { ACHIEVEMENTS } from '../constants/achievements';
import {
  AVATAR_ACCESSORIES,
  AVATAR_BACKGROUNDS,
  AVATAR_BACKPACKS,
  AVATAR_BADGES,
  AVATAR_HAIR_COLORS,
  AVATAR_HAIR_STYLES,
  AVATAR_HATS,
  AVATAR_OUTFITS,
  AVATAR_SKIN_TONES,
} from '../constants/avatarCustomization';
import {
  COMPANION_BADGES,
  COMPANION_ENVIRONMENTS,
  COMPANION_GEAR,
  COMPANION_HATS,
  COMPANION_SCARVES,
  COMPANIONS,
  getCompanionById,
} from '../constants/companions';
import {
  AVATAR_EMBLEMS,
  BANNER_TONES,
  GRADE_LEVEL_OPTIONS,
  LEARNING_PREFERENCE_PRESETS,
} from '../constants/designTokens';
import { SHOP_ITEMS } from '../constants/shopItems';
import { ProfileDetailsPatch } from '../hooks/useStudentStore';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import {
  AppRoute,
  AvatarAppearance,
  AvatarEmblemId,
  AvatarFrameId,
  CompanionCustomization,
  CompanionId,
  LearningPreferencePreset,
  StudentCustomization,
  StudentProfile,
} from '../types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CompanionAvatar } from '../components/ui/CompanionAvatar';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { ExplorerAvatar } from '../components/ui/ExplorerAvatar';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { isFullAdventureActive } from '../utils/presentation';

export interface ProfilePageProps {
  profiles: StudentProfile[];
  workspace: StudentWorkspaceSnapshot;
  onSwitchProfile: (profileId: string) => Promise<void>;
  onDeleteProfile: (profileId: string) => Promise<void>;
  onUpdateProfileDetails: (patch: ProfileDetailsPatch) => Promise<void>;
  onEquipCompanion: (companionId: CompanionId) => Promise<void>;
  onEquipFrame: (frameId: AvatarFrameId) => Promise<void>;
  onEquipTitle: (title: string) => Promise<void>;
  onUpdateAvatarAppearance: (patch: Partial<AvatarAppearance>) => Promise<{ ok: boolean; reason?: string }>;
  onResetAvatarAppearance: () => Promise<void>;
  onEquipCompanionCustomization: (
    companionId: CompanionId,
    patch: Partial<CompanionCustomization>
  ) => Promise<{ ok: boolean; reason?: string }>;
  onNavigate: (route: AppRoute) => void;
}

const DEFAULT_FRAMES: { id: AvatarFrameId; label: string }[] = [
  { id: 'slate-compass', label: 'Slate Compass (Default)' },
  { id: 'cobalt-crest', label: 'Cobalt Crest' },
  { id: 'alpine-peak', label: 'Alpine Ridge' },
  { id: 'amber-arch', label: 'Amber Citadel' },
];

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profiles,
  workspace,
  onSwitchProfile,
  onDeleteProfile,
  onUpdateProfileDetails,
  onEquipCompanion,
  onEquipFrame,
  onEquipTitle,
  onUpdateAvatarAppearance,
  onResetAvatarAppearance,
  onEquipCompanionCustomization,
  onNavigate,
}) => {
  const { profile, revisionQueue } = workspace;
  const isFullAdventure = isFullAdventureActive(profile.settings);
  const reducedMotion = profile.settings.reducedMotion;
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [gradeInput, setGradeInput] = useState(profile.gradeLevel);
  const [prefInput, setPrefInput] = useState<LearningPreferencePreset>(profile.learningPreference);
  const [savedBanner, setSavedBanner] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [customFeedback, setCustomFeedback] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(profile.displayName);
    setGradeInput(profile.gradeLevel);
    setPrefInput(profile.learningPreference);
  }, [profile.id, profile.displayName, profile.gradeLevel, profile.learningPreference]);

  const levelSummary = calculateLevelProgress(profile.xp);
  const activeCompanion = getCompanionById(profile.activeCompanionId);
  const mathStats = getWorldCompletionStats('math-mountain', workspace.nodeProgress);
  const earnedAchievementsCount = ACHIEVEMENTS.filter((ach) =>
    Boolean(workspace.achievements[ach.id]?.unlockedAt)
  ).length;

  const ownedIds = profile.customization.ownedItemIds ?? [];
  const appearance = resolveSafeAvatarAppearance(profile.customization.avatarAppearance, ownedIds);
  const activeCompConfig = resolveSafeCompanionCustomization(
    profile.customization.companionCustomization?.[profile.activeCompanionId],
    ownedIds
  );

  const metrics = computeEducationalMetricsSnapshot({
    profile,
    nodeProgress: workspace.nodeProgress,
    learningHistory: workspace.learningHistory,
    processedCompletions: [],
    skillMastery: workspace.skillMastery,
    conceptMastery: workspace.conceptMastery,
  });

  const activeEvo = getCompanionEvolutionSummary(
    profile.activeCompanionId,
    profile.customization.companionEvolution?.[profile.activeCompanionId],
    metrics
  );

  const ownedFrames = new Set<AvatarFrameId>([
    'slate-compass',
    ...SHOP_ITEMS.filter(
      (item) => item.category === 'avatar-frames' && ownedIds.includes(item.id)
    ).map((item) => item.rewardValue as AvatarFrameId),
  ]);

  const ownedTitles = [
    'Trail Apprentice',
    ...SHOP_ITEMS.filter(
      (item) => item.category === 'titles' && ownedIds.includes(item.id)
    ).map((item) => item.rewardValue),
  ];

  const handleSaveDetails = async (event: React.FormEvent) => {
    event.preventDefault();
    await onUpdateProfileDetails({
      displayName: nameInput,
      gradeLevel: gradeInput,
      learningPreference: prefInput,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const applyAvatarPatch = async (patch: Partial<AvatarAppearance>) => {
    const res = await onUpdateAvatarAppearance(patch);
    if (!res.ok && res.reason) {
      setCustomFeedback(res.reason);
    } else {
      setCustomFeedback(null);
    }
  };

  const applyCompanionPatch = async (patch: Partial<CompanionCustomization>) => {
    const res = await onEquipCompanionCustomization(profile.activeCompanionId, patch);
    if (!res.ok && res.reason) {
      setCustomFeedback(res.reason);
    } else {
      setCustomFeedback(null);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Explorer Studio"
        title="Explorer Profiles & Customization"
        subtitle="Switch between local student profiles, customize your layered explorer avatar, and equip companion gear or evolution forms."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => onNavigate('shop')}>
              <span>Shop ({profile.coins} coins)</span>
            </Button>
            <Button variant="primary" size="sm" onClick={() => onNavigate('onboarding')}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Explorer</span>
            </Button>
          </div>
        }
      />

      {/* Local Student Profiles Switcher */}
      <ExpandableSection
        title="Saved Local Profiles"
        summary={`${profiles.length} local ${profiles.length === 1 ? 'profile' : 'profiles'}`}
        defaultOpen={isFullAdventure || profiles.length > 1}
        reducedMotion={reducedMotion}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((entry) => {
            const isActive = entry.id === profile.id;
            const isConfirmingDelete = pendingDeleteId === entry.id;
            const entryLevel = calculateLevelProgress(entry.xp);

            return (
              <Card key={entry.id} padding="md" className="flex flex-col justify-between gap-4">
                <div className="flex items-start gap-3">
                  <ExplorerAvatar
                    emblem={entry.customization.avatarEmblem}
                    frame={entry.customization.avatarFrame}
                    tone={entry.customization.bannerTone}
                    appearance={entry.customization.avatarAppearance}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      Grade {entry.gradeLevel} · Level {entryLevel.level}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
                      {entry.displayName}
                    </h3>
                    <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                      {entry.xp} XP · {entry.coins} Coins · {entry.stars} Stars
                    </p>
                  </div>
                </div>

                {isConfirmingDelete ? (
                  <div className="space-y-2 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-3">
                    <p className="text-xs font-medium text-red-800 dark:text-red-200">
                      Permanently delete {entry.displayName}&apos;s local progress?
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={async () => {
                          await onDeleteProfile(entry.id);
                          setPendingDeleteId(null);
                        }}
                      >
                        <span>Confirm Delete</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setPendingDeleteId(null)}
                      >
                        <span>Cancel</span>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Button
                      variant={isActive ? 'secondary' : 'primary'}
                      size="sm"
                      fullWidth
                      disabled={isActive}
                      onClick={() => onSwitchProfile(entry.id)}
                    >
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                      <span>{isActive ? 'Active Profile' : 'Switch Profile'}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete profile ${entry.displayName}`}
                      onClick={() => setPendingDeleteId(entry.id)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </ExpandableSection>

      {/* Active Profile Identity & Editor */}
      <Card variant="adventure" padding="lg" className="sq-topo-backdrop">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="flex items-end gap-2.5 shrink-0">
              <ExplorerAvatar
                emblem={profile.customization.avatarEmblem}
                frame={profile.customization.avatarFrame}
                tone={profile.customization.bannerTone}
                appearance={appearance}
                size="xl"
              />
              <CompanionAvatar
                companionId={profile.activeCompanionId}
                frameId={profile.customization.avatarFrame}
                form={activeEvo.currentSpec.form}
                customization={activeCompConfig}
                size="md"
              />
            </div>
            <div className="space-y-2 flex-1 min-w-0">
              <p className="text-xs font-medium text-[var(--accent-primary)]">
                {profile.customization.equippedTitle} · Grade {profile.gradeLevel} · {profile.stars}{' '}
                Stars
              </p>
              <h2 className="text-2xl font-bold text-[var(--text-primary)] truncate">
                {profile.displayName}
              </h2>
              <ProgressBar
                label={`Level ${levelSummary.level} (${levelSummary.rankTitle})`}
                value={levelSummary.currentLevelXp}
                max={levelSummary.xpForNextLevel}
                valueLabel={`${levelSummary.currentLevelXp} / ${levelSummary.xpForNextLevel} XP`}
              />
              <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                Math Mountain: {mathStats.percent}% ({mathStats.completed}/{mathStats.total}) ·{' '}
                {earnedAchievementsCount}/{ACHIEVEMENTS.length} Achievements ·{' '}
                {workspace.learningHistory.length} Sessions
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveDetails} className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="explorer-display-name"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Nickname
                </label>
                <input
                  id="explorer-display-name"
                  type="text"
                  maxLength={32}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="explorer-grade-level"
                  className="block text-sm font-medium text-[var(--text-primary)]"
                >
                  Grade Level
                </label>
                <select
                  id="explorer-grade-level"
                  value={gradeInput}
                  onChange={(e) => setGradeInput(Number(e.target.value))}
                  className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                >
                  {GRADE_LEVEL_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="explorer-learning-pref"
                className="block text-sm font-medium text-[var(--text-primary)]"
              >
                Learning Comfort Preference
              </label>
              <select
                id="explorer-learning-pref"
                value={prefInput}
                onChange={(e) => setPrefInput(e.target.value as LearningPreferencePreset)}
                className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                {LEARNING_PREFERENCE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" variant="primary" size="md">
                <span>Save Profile Changes</span>
              </Button>
              {savedBanner ? (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Saved to IndexedDB</span>
                </p>
              ) : null}
            </div>
          </form>
        </div>
      </Card>

      {customFeedback ? (
        <div
          role="status"
          className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-2.5 text-sm text-amber-900 dark:text-amber-200"
        >
          {customFeedback}
        </div>
      ) : null}

      {/* Modular Layered Avatar Appearance Studio */}
      <ExpandableSection
        title="Explorer Avatar Studio"
        summary="Hair, skin tone, outfits & accessories"
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <Card padding="lg" className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--text-secondary)]">
              Starter hair, skin tones, outfits, and accessories are free for everyone. Additional gear unlocks via Expedition Coins or Milestones.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await onResetAvatarAppearance();
                setCustomFeedback('Appearance reset to default starter look. All owned items remain unlocked.');
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Appearance (Keep Purchases)</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Skin Tone */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Skin Tone</h3>
            <div className="flex flex-wrap gap-2">
              {AVATAR_SKIN_TONES.map((opt) => {
                const selected = appearance.skinTone === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    aria-label={opt.label}
                    title={opt.label}
                    onClick={() => applyAvatarPatch({ skinTone: opt.id })}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-slate-400"
                      style={{ backgroundColor: opt.swatchHex }}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hair Style */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Hairstyle</h3>
            <div className="flex flex-wrap gap-2">
              {AVATAR_HAIR_STYLES.map((opt) => (
                <Button
                  key={opt.id}
                  variant={appearance.hairStyle === opt.id ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => applyAvatarPatch({ hairStyle: opt.id })}
                >
                  <span>{opt.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Hair Color */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Hair Color</h3>
            <div className="flex flex-wrap gap-2">
              {AVATAR_HAIR_COLORS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={appearance.hairColor === opt.id}
                  onClick={() => applyAvatarPatch({ hairColor: opt.id })}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    appearance.hairColor === opt.id
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-slate-400"
                    style={{ backgroundColor: opt.swatchHex }}
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Outfits */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Explorer Outfit</h3>
            <div className="flex flex-wrap gap-2">
              {AVATAR_OUTFITS.map((opt) => {
                const owned = isAvatarOptionOwned(opt, ownedIds);
                return (
                  <Button
                    key={opt.id}
                    variant={appearance.outfit === opt.id ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={!owned}
                    onClick={() => applyAvatarPatch({ outfit: opt.id })}
                  >
                    <span>{owned ? opt.label : `${opt.label} (Locked)`}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Hats */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Headwear</h3>
            <div className="flex flex-wrap gap-2">
              {AVATAR_HATS.map((opt) => {
                const owned = isAvatarOptionOwned(opt, ownedIds);
                return (
                  <Button
                    key={opt.id}
                    variant={appearance.hat === opt.id ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={!owned}
                    onClick={() => applyAvatarPatch({ hat: opt.id })}
                  >
                    <span>{owned ? opt.label : `${opt.label} (Locked)`}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Backpacks */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Explorer Pack</h3>
            <div className="flex flex-wrap gap-2">
              {AVATAR_BACKPACKS.map((opt) => {
                const owned = isAvatarOptionOwned(opt, ownedIds);
                return (
                  <Button
                    key={opt.id}
                    variant={appearance.backpack === opt.id ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={!owned}
                    onClick={() => applyAvatarPatch({ backpack: opt.id })}
                  >
                    <span>{owned ? opt.label : `${opt.label} (Locked)`}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Accessories */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Accessory</h3>
            <div className="flex flex-wrap gap-2">
              {AVATAR_ACCESSORIES.map((opt) => {
                const owned = isAvatarOptionOwned(opt, ownedIds);
                return (
                  <Button
                    key={opt.id}
                    variant={appearance.accessory === opt.id ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={!owned}
                    onClick={() => applyAvatarPatch({ accessory: opt.id })}
                  >
                    <span>{owned ? opt.label : `${opt.label} (Locked)`}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Badges */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Milestone Pin</h3>
            <div className="flex flex-wrap gap-2">
              {AVATAR_BADGES.map((opt) => {
                const owned = isAvatarOptionOwned(opt, ownedIds);
                return (
                  <Button
                    key={opt.id}
                    variant={appearance.badge === opt.id ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={!owned}
                    onClick={() => applyAvatarPatch({ badge: opt.id })}
                  >
                    <span>{owned ? opt.label : `${opt.label} (Milestone)`}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Backgrounds */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Backdrop</h3>
            <div className="flex flex-wrap gap-2">
              {AVATAR_BACKGROUNDS.map((opt) => {
                const owned = isAvatarOptionOwned(opt, ownedIds);
                return (
                  <Button
                    key={opt.id}
                    variant={appearance.background === opt.id ? 'primary' : 'secondary'}
                    size="sm"
                    disabled={!owned}
                    onClick={() => applyAvatarPatch({ background: opt.id })}
                  >
                    <span>{owned ? opt.label : `${opt.label} (Shop)`}</span>
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
        </Card>
      </ExpandableSection>

      {/* Avatar Emblems, Companions & Evolution */}
      <ExpandableSection
        title="Companions, Emblems, Frames & Titles"
        summary={`Active companion: ${activeCompanion.name} (Form ${activeEvo.currentSpec.form})`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <Card padding="md" className="space-y-4">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Avatar Emblem &amp; Tone
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {AVATAR_EMBLEMS.map((item) => {
                const selected = profile.customization.avatarEmblem === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      onUpdateProfileDetails({ avatarEmblem: item.id as AvatarEmblemId })
                    }
                    className={`flex min-h-[48px] items-center gap-2.5 rounded-lg border p-2 text-left text-xs font-medium cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    }`}
                  >
                    <ExplorerAvatar
                      emblem={item.id}
                      tone={profile.customization.bannerTone}
                      appearance={appearance}
                      size="sm"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <SegmentedControl
              ariaLabel="Select avatar color tone"
              options={BANNER_TONES.map((t) => ({ value: t.id, label: t.label }))}
              value={profile.customization.bannerTone}
              onChange={(tone) =>
                onUpdateProfileDetails({
                  bannerTone: tone as StudentCustomization['bannerTone'],
                })
              }
            />
          </Card>

          {/* Companion Switching & Evolution */}
          <div className="space-y-4">
            <SectionHeader
              title="Virtual Companions & Evolution"
              subtitle={`Active: ${activeCompanion.name} · Form ${activeEvo.currentSpec.form} (${activeEvo.currentSpec.title})`}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {COMPANIONS.map((companion) => {
                const isUnlocked = profile.unlockedCompanionIds.includes(companion.id);
                const isActive = profile.activeCompanionId === companion.id;
                const compEvo = getCompanionEvolutionSummary(
                  companion.id,
                  profile.customization.companionEvolution?.[companion.id],
                  metrics
                );
                const compCustom = resolveSafeCompanionCustomization(
                  profile.customization.companionCustomization?.[companion.id],
                  ownedIds
                );

                return (
                  <Card
                    key={companion.id}
                    padding="md"
                    className="flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <CompanionAvatar
                          companionId={companion.id}
                          form={compEvo.currentSpec.form}
                          customization={compCustom}
                          size="md"
                        />
                        <div className="space-y-1 min-w-0">
                          <h3 className="text-base font-semibold text-[var(--text-primary)]">
                            {companion.name}
                          </h3>
                          <p className="text-xs font-medium text-[var(--accent-primary)]">
                            Form {compEvo.currentSpec.form}/3 · {compEvo.currentSpec.title}
                          </p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {companion.specialty}
                          </p>
                        </div>
                      </div>

                      {isUnlocked && compEvo.nextSpec ? (
                        <ProgressBar
                          label={`Next Form: ${compEvo.nextSpec.title}`}
                          value={compEvo.progressPercentToNext}
                          max={100}
                          valueLabel={`${compEvo.progressPercentToNext}%`}
                        />
                      ) : isUnlocked ? (
                        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          Summit Guardian form unlocked (preserved permanently).
                        </p>
                      ) : null}
                    </div>

                    {isUnlocked ? (
                      <Button
                        variant={isActive ? 'primary' : 'secondary'}
                        size="sm"
                        fullWidth
                        disabled={isActive}
                        onClick={() => onEquipCompanion(companion.id)}
                      >
                        <span>{isActive ? 'Equipped' : 'Set Active'}</span>
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        fullWidth
                        onClick={() => onNavigate('shop')}
                      >
                        <span>Locked — Unlock in Shop</span>
                      </Button>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Active Companion Customizer */}
          <Card padding="md" className="space-y-4">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h3 className="text-base font-semibold">
                Customize {activeCompanion.name}&apos;s Gear &amp; Environment
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[var(--text-muted)]">Hat</p>
                <div className="flex flex-wrap gap-1.5">
                  {COMPANION_HATS.map((opt) => {
                    const owned = isCompanionOptionOwned(opt, ownedIds);
                    return (
                      <Button
                        key={opt.id}
                        size="sm"
                        variant={activeCompConfig.hat === opt.id ? 'primary' : 'secondary'}
                        disabled={!owned}
                        onClick={() => applyCompanionPatch({ hat: opt.id })}
                      >
                        <span>{opt.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[var(--text-muted)]">Scarf</p>
                <div className="flex flex-wrap gap-1.5">
                  {COMPANION_SCARVES.map((opt) => {
                    const owned = isCompanionOptionOwned(opt, ownedIds);
                    return (
                      <Button
                        key={opt.id}
                        size="sm"
                        variant={activeCompConfig.scarf === opt.id ? 'primary' : 'secondary'}
                        disabled={!owned}
                        onClick={() => applyCompanionPatch({ scarf: opt.id })}
                      >
                        <span>{opt.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[var(--text-muted)]">Field Gear</p>
                <div className="flex flex-wrap gap-1.5">
                  {COMPANION_GEAR.map((opt) => {
                    const owned = isCompanionOptionOwned(opt, ownedIds);
                    return (
                      <Button
                        key={opt.id}
                        size="sm"
                        variant={activeCompConfig.gear === opt.id ? 'primary' : 'secondary'}
                        disabled={!owned}
                        onClick={() => applyCompanionPatch({ gear: opt.id })}
                      >
                        <span>{opt.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[var(--text-muted)]">Badge &amp; Perch</p>
                <div className="flex flex-wrap gap-1.5">
                  {COMPANION_BADGES.map((opt) => {
                    const owned = isCompanionOptionOwned(opt, ownedIds);
                    return (
                      <Button
                        key={opt.id}
                        size="sm"
                        variant={activeCompConfig.badge === opt.id ? 'primary' : 'secondary'}
                        disabled={!owned}
                        onClick={() => applyCompanionPatch({ badge: opt.id })}
                      >
                        <span>{opt.label}</span>
                      </Button>
                    );
                  })}
                  {COMPANION_ENVIRONMENTS.map((opt) => {
                    const owned = isCompanionOptionOwned(opt, ownedIds);
                    return (
                      <Button
                        key={opt.id}
                        size="sm"
                        variant={activeCompConfig.environment === opt.id ? 'primary' : 'secondary'}
                        disabled={!owned}
                        onClick={() => applyCompanionPatch({ environment: opt.id })}
                      >
                        <span>{opt.label}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card padding="md" className="space-y-4">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Avatar Frames</h3>
            <div className="grid grid-cols-1 gap-2">
              {DEFAULT_FRAMES.map((frame) => {
                const isOwned = ownedFrames.has(frame.id);
                const isSelected = profile.customization.avatarFrame === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    disabled={!isOwned}
                    onClick={() => onEquipFrame(frame.id)}
                    className={`flex min-h-[42px] items-center justify-between rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span>{frame.label}</span>
                    <span className="text-xs">
                      {isSelected ? 'Equipped' : isOwned ? 'Equip' : 'Shop Unlock'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">Explorer Titles</h3>
              <div className="flex flex-wrap gap-2">
                {ownedTitles.map((title) => {
                  const isActive = profile.customization.equippedTitle === title;
                  return (
                    <Button
                      key={title}
                      variant={isActive ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => onEquipTitle(title)}
                    >
                      <span>{title}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          </Card>

          <Card padding="md" className="space-y-3">
            <div className="flex items-center gap-2 text-[var(--text-primary)]">
              <CalendarClock className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h3 className="text-base font-semibold">Personalized Revision Queue</h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Scheduled deterministically per profile using spaced-repetition intervals.
            </p>
            <div className="space-y-2">
              {revisionQueue.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-sm"
                >
                  <p className="font-medium text-[var(--text-primary)]">{item.topicTitle}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Interval: {item.intervalDays} day(s) · Ease {item.easeFactor}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      </ExpandableSection>
    </div>
  );
};
