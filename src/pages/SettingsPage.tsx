import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, HardDrive, RotateCcw, Timer, Upload } from 'lucide-react';
import {
  buildSettingsForPreset,
  LEARNING_PREFERENCE_PRESETS,
} from '../constants/designTokens';
import {
  getStoragePersistenceStatus,
  requestPersistentStorage,
  StoragePersistenceStatus,
} from '../storage/db';
import { BackupInspectionResult, ImportConflictStrategy } from '../storage/exportImport';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import { DEFAULT_ADAPTIVE_PREFERENCES } from '../constants/adaptiveConfig';
import {
  AccessibilitySettings,
  AdaptivePreferences,
  DifficultyTier,
  LearningPreferencePreset,
  PresentationStyle,
  RevisionSessionSize,
  ThemePreference,
} from '../types';
import { resolvePresentationStyle } from '../utils/presentation';
import { UsePWAResult } from '../hooks/usePWA';
import { PWAInstallButton } from '../components/pwa/PWAControls';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ExpandableSection } from '../components/ui/ExpandableSection';
import { RangeSlider } from '../components/ui/RangeSlider';
import { ReadAloudButton } from '../components/ui/ReadAloudButton';
import { SectionHeader } from '../components/ui/SectionHeader';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';

export interface SettingsPageProps {
  profileCount: number;
  workspace: StudentWorkspaceSnapshot;
  pwa?: UsePWAResult;
  onUpdateSettings: (patch: Partial<AccessibilitySettings>) => Promise<void>;
  onUpdateAdaptivePreferences: (patch: Partial<AdaptivePreferences>) => Promise<void>;
  onUpdateLearningPreset: (preset: LearningPreferencePreset) => Promise<void>;
  onExportActiveProfile: () => string;
  onExportAllProfiles: () => Promise<string>;
  onInspectBackup: (rawJson: string) => BackupInspectionResult;
  onApplyBackupImport: (
    inspection: Extract<BackupInspectionResult, { ok: true }>,
    strategy: ImportConflictStrategy
  ) => Promise<{ ok: boolean; message: string }>;
  onResetAllData: () => Promise<void>;
  onPreviewBreakReminder: () => void;
}

const PRESENTATION_STYLE_OPTIONS: { value: PresentationStyle; label: string }[] = [
  { value: 'calm-adventure', label: 'Calm Adventure' },
  { value: 'full-adventure', label: 'Full Adventure' },
];

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Soft Light' },
  { value: 'warm-paper', label: 'Warm Paper' },
  { value: 'dark', label: 'Calm Dark' },
];

const SESSION_GOAL_OPTIONS: { value: string; label: string }[] = [
  { value: '10', label: '10 min' },
  { value: '15', label: '15 min' },
  { value: '20', label: '20 min' },
  { value: '30', label: '30 min' },
  { value: '45', label: '45 min' },
];

const BREAK_INTERVAL_OPTIONS: { value: string; label: string }[] = [
  { value: '10', label: 'Every 10 min' },
  { value: '15', label: 'Every 15 min' },
  { value: '20', label: 'Every 20 min' },
];

const TTS_RATE_OPTIONS: { value: string; label: string }[] = [
  { value: '0.8', label: '0.8x Calm' },
  { value: '0.95', label: '0.95x Clear' },
  { value: '1', label: '1.0x Normal' },
  { value: '1.15', label: '1.15x Brisk' },
];

const LocalStorageNotice: React.FC = () => {
  const [status, setStatus] = useState<StoragePersistenceStatus>({
    supported: false,
    persisted: false,
  });
  const [requestMsg, setRequestMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getStoragePersistenceStatus().then((res) => {
      if (active) setStatus(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRequestPersist = async () => {
    const res = await requestPersistentStorage();
    setStatus((prev) => ({ ...prev, persisted: res.persisted }));
    setRequestMsg(
      res.persisted
        ? 'Persistent browser storage granted. Your browser is less likely to evict offline progress under storage pressure.'
        : 'Browser kept standard storage mode. Export a JSON backup periodically to keep an extra copy.'
    );
  };

  const usedMb =
    typeof status.estimateUsageBytes === 'number'
      ? `${(status.estimateUsageBytes / (1024 * 1024)).toFixed(1)} MB`
      : null;

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
          <HardDrive className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Local-Only Storage Notice</span>
        </span>
        {status.persisted ? (
          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Persistent Storage Active{usedMb ? ` (${usedMb} used)` : ''}</span>
          </span>
        ) : usedMb ? (
          <span className="font-mono-tabular text-[var(--text-muted)]">{usedMb} stored locally</span>
        ) : null}
      </div>
      <ul className="list-disc pl-4 space-y-1 leading-relaxed">
        <li>Progress stays on this device inside this browser&apos;s IndexedDB (no cloud sync).</li>
        <li>
          Clearing browser site data, resetting the app, or using private browsing will erase local
          profiles and progress.
        </li>
        <li>Export a JSON backup above before switching devices or browsers.</li>
      </ul>
      {status.supported && !status.persisted ? (
        <div className="pt-1 flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleRequestPersist}>
            <span>Request Persistent Storage</span>
          </Button>
        </div>
      ) : null}
      {requestMsg ? (
        <p role="status" className="text-[var(--text-primary)] font-medium">
          {requestMsg}
        </p>
      ) : null}
    </div>
  );
};

export const SettingsPage: React.FC<SettingsPageProps> = ({
  profileCount,
  workspace,
  pwa,
  onUpdateSettings,
  onUpdateAdaptivePreferences,
  onUpdateLearningPreset,
  onExportActiveProfile,
  onExportAllProfiles,
  onInspectBackup,
  onApplyBackupImport,
  onResetAllData,
  onPreviewBreakReminder,
}) => {
  const { settings, displayName, learningPreference } = workspace.profile;
  const adaptivePrefs = workspace.profile.adaptivePreferences ?? DEFAULT_ADAPTIVE_PREFERENCES;
  const currentPresentationStyle = resolvePresentationStyle(settings);
  const isFullAdventure = currentPresentationStyle === 'full-adventure';
  const reducedMotion = settings.reducedMotion;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dataMessage, setDataMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pendingImport, setPendingImport] = useState<Extract<
    BackupInspectionResult,
    { ok: true }
  > | null>(null);

  const triggerDownload = (json: string, filename: string) => {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadActiveProfile = () => {
    const json = onExportActiveProfile();
    const safeName = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'explorer';
    triggerDownload(
      json,
      `summitquest-${safeName}-${new Date().toISOString().slice(0, 10)}.json`
    );
    setDataMessage({ ok: true, text: `Exported backup for ${displayName}.` });
  };

  const handleDownloadAllProfiles = async () => {
    const json = await onExportAllProfiles();
    triggerDownload(
      json,
      `summitquest-all-profiles-${new Date().toISOString().slice(0, 10)}.json`
    );
    setDataMessage({
      ok: true,
      text: `Exported backup containing ${profileCount} local profile(s).`,
    });
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const inspection = onInspectBackup(text);
      event.target.value = '';

      if (!inspection.ok) {
        setPendingImport(null);
        setDataMessage({ ok: false, text: inspection.error });
        return;
      }

      if (inspection.conflicts.length > 0) {
        setPendingImport(inspection);
        setDataMessage(null);
        return;
      }

      const result = await onApplyBackupImport(inspection, 'import-as-copy');
      setPendingImport(null);
      setDataMessage({ ok: result.ok, text: result.message });
    } catch {
      setDataMessage({ ok: false, text: 'Unable to read the selected backup file.' });
    }
  };

  const handleResolveImport = async (strategy: ImportConflictStrategy) => {
    if (!pendingImport) return;
    const result = await onApplyBackupImport(pendingImport, strategy);
    setPendingImport(null);
    setDataMessage({ ok: result.ok, text: result.message });
  };

  const handleResetConfirmed = async () => {
    await onResetAllData();
    setConfirmReset(false);
    setPendingImport(null);
    setDataMessage({ ok: true, text: 'All local IndexedDB profiles reset to starter defaults.' });
  };

  const handleApplyPreset = async (preset: LearningPreferencePreset) => {
    await onUpdateLearningPreset(preset);
    await onUpdateSettings(
      buildSettingsForPreset(preset, settings.theme, currentPresentationStyle)
    );
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Personal Comfort"
        title="Accessibility & Focus Settings"
        subtitle={`Calibrate reading comfort, spacing, audio guidance, and break timers for ${displayName}. Every control remains customizable regardless of preset.`}
        action={
          <ReadAloudButton
            text="Accessibility settings for your profile. Customize view style, font size, letter spacing, word spacing, theme colors, focus mode, text to speech, and movement break reminders."
            enabled={settings.ttsEnabled}
            rate={settings.ttsRate}
            label="Test Read Aloud"
          />
        }
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          {/* Adventure View Style */}
          <Card padding="md" className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Adventure View Style
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Calm Adventure focuses on one next step at a time with expandable details. Full
                Adventure shows extra progress cards, companion messages, and adventure details on
                screen.
              </p>
            </div>
            <SegmentedControl<PresentationStyle>
              ariaLabel="Select adventure view style"
              options={PRESENTATION_STYLE_OPTIONS}
              value={currentPresentationStyle}
              onChange={(presentationStyle) => onUpdateSettings({ presentationStyle })}
            />
          </Card>

          {/* Quick Preset Bar */}
          <Card padding="md" className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Quick Comfort Preset
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Apply recommended starting defaults, then adjust any individual slider or switch
                below.
              </p>
            </div>
            <SegmentedControl
              ariaLabel="Apply learning comfort preset"
              options={LEARNING_PREFERENCE_PRESETS.map((p) => ({
                value: p.id,
                label:
                  p.id === 'standard'
                    ? 'Standard'
                    : p.id === 'adhd-friendly'
                    ? 'ADHD-Friendly'
                    : p.id === 'dyslexia-friendly'
                    ? 'Dyslexia-Friendly'
                    : 'Combined',
              }))}
              value={learningPreference}
              onChange={handleApplyPreset}
            />
          </Card>

          {/* Theme */}
          <Card padding="md" className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Surface Contrast Theme
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Warm Paper softens bright glare for readers sensitive to visual stress.
              </p>
            </div>
            <SegmentedControl
              ariaLabel="Select color theme"
              options={THEME_OPTIONS}
              value={settings.theme}
              onChange={(theme) => onUpdateSettings({ theme })}
            />
          </Card>

          {/* Typography & Spacing Sliders */}
          <ExpandableSection
            title="Typography & Text Spacing"
            summary={`${settings.fontSizePx} px · ${settings.dyslexiaFont ? 'Dyslexia font' : 'Standard font'}`}
            defaultOpen={isFullAdventure}
            reducedMotion={reducedMotion}
          >
            <Card padding="md" className="space-y-2">

            <ToggleSwitch
              id="toggle-dyslexia-font"
              label="Dyslexia-Friendly Typography"
              description="Switches body prose to Atkinson Hyperlegible for clear character distinction."
              checked={settings.dyslexiaFont}
              onChange={(dyslexiaFont) => onUpdateSettings({ dyslexiaFont })}
            />

            <RangeSlider
              id="slider-font-size"
              label="Font Size"
              valueLabel={`${settings.fontSizePx} px`}
              value={settings.fontSizePx}
              min={14}
              max={22}
              step={0.5}
              description="Scales text cleanly across navigation, cards, and curriculum roadmaps."
              onChange={(fontSizePx) => onUpdateSettings({ fontSizePx })}
            />

            <RangeSlider
              id="slider-letter-spacing"
              label="Letter Spacing"
              valueLabel={`${settings.letterSpacingEm.toFixed(3)} em`}
              value={settings.letterSpacingEm}
              min={0}
              max={0.08}
              step={0.005}
              description="Adds horizontal breathing room between characters."
              onChange={(letterSpacingEm) => onUpdateSettings({ letterSpacingEm })}
            />

            <RangeSlider
              id="slider-word-spacing"
              label="Word Spacing"
              valueLabel={`${settings.wordSpacingEm.toFixed(2)} em`}
              value={settings.wordSpacingEm}
              min={0}
              max={0.2}
              step={0.02}
              description="Separates adjacent words clearly for easier tracking."
              onChange={(wordSpacingEm) => onUpdateSettings({ wordSpacingEm })}
            />

            <RangeSlider
              id="slider-line-height"
              label="Line Spacing"
              valueLabel={`${settings.lineHeight.toFixed(2)}x`}
              value={settings.lineHeight}
              min={1.4}
              max={2.0}
              step={0.05}
              description="Increases vertical distance between lines of instructions."
              onChange={(lineHeight) => onUpdateSettings({ lineHeight })}
            />
            </Card>
          </ExpandableSection>

          {/* Focus, Motion & Speech */}
          <Card padding="md" className="space-y-2">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Focus, Motion &amp; Audio Guidance
            </h2>

            <ToggleSwitch
              id="toggle-calm-focus"
              label="Focus Mode"
              description="Hides peripheral home dashboard panels so only your primary learning path remains prominent."
              checked={settings.calmFocusMode}
              onChange={(calmFocusMode) => onUpdateSettings({ calmFocusMode })}
            />

            <ToggleSwitch
              id="toggle-reduced-motion"
              label="Reduced Motion"
              description="Disables hover lifts and transition animations across the interface."
              checked={settings.reducedMotion}
              onChange={(reducedMotion) => onUpdateSettings({ reducedMotion })}
            />

            <ToggleSwitch
              id="toggle-tts-enabled"
              label="Browser Text-to-Speech (Read Aloud)"
              description="Displays Read Aloud controls on instructions using your browser's built-in speech engine."
              checked={settings.ttsEnabled}
              onChange={(ttsEnabled) => onUpdateSettings({ ttsEnabled })}
            />

            {settings.ttsEnabled ? (
              <div className="py-3 border-b border-[var(--border-subtle)] space-y-2">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Speech Playback Speed
                </p>
                <SegmentedControl
                  ariaLabel="Select speech playback rate"
                  options={TTS_RATE_OPTIONS}
                  value={String(settings.ttsRate)}
                  onChange={(val) => onUpdateSettings({ ttsRate: Number(val) })}
                />
              </div>
            ) : null}

            <ToggleSwitch
              id="toggle-sound-cues"
              label="Gentle Audio Cues"
              description="Allow soft Web Audio feedback chimes in upcoming challenge phases."
              checked={settings.soundEffectsEnabled}
              onChange={(soundEffectsEnabled) => onUpdateSettings({ soundEffectsEnabled })}
            />
          </Card>
        </div>

        {/* Right Column: Session Duration, Breaks & Backup/Restore */}
        <div className="lg:col-span-5 space-y-6">
          <Card padding="md" className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Learning Session Duration
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Set your preferred study sprint length.
              </p>
            </div>
            <SegmentedControl
              ariaLabel="Select daily session goal minutes"
              options={SESSION_GOAL_OPTIONS}
              value={String(settings.sessionGoalMinutes)}
              onChange={(val) => onUpdateSettings({ sessionGoalMinutes: Number(val) })}
            />

            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
              <ToggleSwitch
                id="toggle-movement-breaks"
                label="Movement-Break Reminders"
                description="Displays a calm, dismissible stretch reminder after each study interval."
                checked={settings.movementBreakEnabled}
                onChange={(movementBreakEnabled) => onUpdateSettings({ movementBreakEnabled })}
              />

              {settings.movementBreakEnabled ? (
                <div className="space-y-3">
                  <SegmentedControl
                    ariaLabel="Select movement break interval"
                    options={BREAK_INTERVAL_OPTIONS}
                    value={String(settings.movementBreakMinutes)}
                    onChange={(val) => onUpdateSettings({ movementBreakMinutes: Number(val) })}
                  />
                  <Button variant="secondary" size="sm" onClick={onPreviewBreakReminder}>
                    <Timer className="h-4 w-4" aria-hidden="true" />
                    <span>Preview Break Reminder</span>
                  </Button>
                </div>
              ) : null}
            </div>
          </Card>

          {/* Adaptive Learning & Revision Preferences */}
          <ExpandableSection
            title="Adaptive Learning & Revision Preferences"
            summary={
              adaptivePrefs.practiceMode === 'adaptive'
                ? 'Adaptive pacing'
                : `Fixed ${adaptivePrefs.preferredDifficulty}`
            }
            defaultOpen={isFullAdventure}
            reducedMotion={reducedMotion}
          >
            <Card padding="md" className="space-y-4">
              <p className="text-sm text-[var(--text-secondary)]">
                Control difficulty pacing and Revision Camp defaults. Adjusting these never alters
                your accessibility settings, saved mastery scores, or XP.
              </p>

            <ToggleSwitch
              id="toggle-auto-difficulty"
              label="Adaptive Difficulty Recommendations"
              description="Suggest gradual difficulty step-ups or supportive step-downs based on recent geometry evidence."
              checked={adaptivePrefs.autoDifficultyEnabled}
              onChange={(autoDifficultyEnabled) =>
                onUpdateAdaptivePreferences({ autoDifficultyEnabled })
              }
            />

            <div className="space-y-2 pt-1">
              <p className="text-sm font-medium text-[var(--text-primary)]">Practice Mode</p>
              <SegmentedControl
                ariaLabel="Select practice difficulty mode"
                options={[
                  { value: 'adaptive', label: 'Adaptive' },
                  { value: 'manual', label: 'Manual Fixed Tier' },
                ]}
                value={adaptivePrefs.practiceMode}
                onChange={(practiceMode) =>
                  onUpdateAdaptivePreferences({
                    practiceMode: practiceMode as AdaptivePreferences['practiceMode'],
                  })
                }
              />
            </div>

            {adaptivePrefs.practiceMode === 'manual' ? (
              <div className="space-y-2">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Manual Preferred Difficulty
                </p>
                <SegmentedControl
                  ariaLabel="Select manual difficulty tier"
                  options={[
                    { value: 'beginner', label: 'Beginner' },
                    { value: 'intermediate', label: 'Intermediate' },
                    { value: 'advanced', label: 'Advanced' },
                  ]}
                  value={adaptivePrefs.preferredDifficulty}
                  onChange={(preferredDifficulty) =>
                    onUpdateAdaptivePreferences({
                      preferredDifficulty: preferredDifficulty as DifficultyTier,
                    })
                  }
                />
              </div>
            ) : null}

            <div className="space-y-2">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Default Revision Camp Length
              </p>
              <SegmentedControl
                ariaLabel="Select preferred Revision Camp length"
                options={[
                  { value: 'quick', label: 'Quick (3)' },
                  { value: 'standard', label: 'Standard (5)' },
                  { value: 'extended', label: 'Extended (10)' },
                ]}
                value={adaptivePrefs.preferredRevisionSize}
                onChange={(preferredRevisionSize) =>
                  onUpdateAdaptivePreferences({
                    preferredRevisionSize: preferredRevisionSize as RevisionSessionSize,
                  })
                }
              />
            </div>

            <ToggleSwitch
              id="toggle-revision-recs"
              label="Show Spaced Revision Prompts"
              description="Surface due concepts cleanly on your Home dashboard and Learning Path."
              checked={adaptivePrefs.showRevisionRecommendations}
              onChange={(showRevisionRecommendations) =>
                onUpdateAdaptivePreferences({ showRevisionRecommendations })
              }
            />

            <ToggleSwitch
              id="toggle-companion-study-suggestions"
              label="Companion Study Suggestions"
              description="Allow your active study companion to suggest calm next revision steps when Focus Mode is off."
              checked={adaptivePrefs.companionSuggestionsEnabled}
              onChange={(companionSuggestionsEnabled) =>
                onUpdateAdaptivePreferences({ companionSuggestionsEnabled })
              }
            />
            </Card>
          </ExpandableSection>

          <ExpandableSection
            title="Backup & Restoration (IndexedDB)"
            summary={`${profileCount} local ${profileCount === 1 ? 'profile' : 'profiles'}`}
            defaultOpen={isFullAdventure || Boolean(pendingImport) || Boolean(dataMessage) || confirmReset}
            reducedMotion={reducedMotion}
          >
            <Card padding="md" className="space-y-4">
              <p className="text-sm text-[var(--text-secondary)]">
                Export your active profile or all {profileCount} local profile(s) to JSON. Importing
                a conflicting profile always asks before overwriting existing data.
              </p>

            <LocalStorageNotice />

            <div className="flex flex-wrap gap-2.5">
              <Button variant="secondary" size="sm" onClick={handleDownloadActiveProfile}>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export Active Profile</span>
              </Button>

              <Button variant="secondary" size="sm" onClick={handleDownloadAllProfiles}>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export All Profiles</span>
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Import JSON Backup</span>
              </Button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleFileImport}
              />
            </div>

            {/* Safe Overwrite Conflict Resolution */}
            {pendingImport ? (
              <div
                role="region"
                aria-label="Backup conflict resolution"
                className="rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-3"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                      Existing Profile Match Detected
                    </p>
                    <p className="text-xs text-amber-800 dark:text-amber-300">
                      This backup matches{' '}
                      {pendingImport.conflicts.map((c) => c.existingDisplayName).join(', ')}. Choose
                      how to restore without losing existing work:
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleResolveImport('import-as-copy')}
                  >
                    <span>Import as New Copy</span>
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleResolveImport('replace-existing')}
                  >
                    <span>Replace Matching Profile</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPendingImport(null)}
                  >
                    <span>Cancel</span>
                  </Button>
                </div>
              </div>
            ) : null}

            {dataMessage ? (
              <p
                role="status"
                className={`text-xs font-medium ${
                  dataMessage.ok
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {dataMessage.text}
              </p>
            ) : null}

            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
              {!confirmReset ? (
                <Button variant="ghost" size="sm" onClick={() => setConfirmReset(true)}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset All Local Profiles</span>
                </Button>
              ) : (
                <div className="space-y-2 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-3">
                  <p className="text-xs font-medium text-red-800 dark:text-red-200">
                    Reset all local profiles and progress in IndexedDB to a single starter default?
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="danger" size="sm" onClick={handleResetConfirmed}>
                      <span>Confirm Reset</span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setConfirmReset(false)}>
                      <span>Cancel</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
            </Card>
          </ExpandableSection>

          {pwa ? (
            <ExpandableSection
              title="Offline App & Installation"
              summary={pwa.isOnline ? 'Online' : 'Offline Mode'}
              defaultOpen={isFullAdventure || Boolean(pwa.needRefresh)}
              reducedMotion={reducedMotion}
            >
              <Card padding="md" className="space-y-3">
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {pwa.offlineReady
                    ? 'All 6 worlds, 37 stages, bundled fonts, and activity modules are cached locally for offline use.'
                    : 'Production builds install an offline Service Worker so all 6 worlds, 37 stages, and bundled fonts keep working without internet.'}
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <PWAInstallButton pwa={pwa} />
                  {pwa.needRefresh ? (
                    <Button variant="primary" size="sm" onClick={() => void pwa.applyUpdate()}>
                      <span>Apply Pending App Update</span>
                    </Button>
                  ) : null}
                </div>
              </Card>
            </ExpandableSection>
          ) : null}
        </div>
      </div>
    </div>
  );
};
