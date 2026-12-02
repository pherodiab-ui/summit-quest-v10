import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Upload } from 'lucide-react';
import { COMPANIONS } from '../constants/companions';
import {
  AVATAR_EMBLEMS,
  BANNER_TONES,
  buildSettingsForPreset,
  DEFAULT_ACCESSIBILITY_SETTINGS,
  GRADE_LEVEL_OPTIONS,
  LEARNING_PREFERENCE_PRESETS,
} from '../constants/designTokens';
import { CreateProfileInput } from '../storage/studentRepository';
import {
  AccessibilitySettings,
  AvatarEmblemId,
  AvatarFrameId,
  CompanionId,
  LearningPreferencePreset,
  StudentCustomization,
  ThemePreference,
} from '../types';
import { BackupInspectionResult, ImportConflictStrategy } from '../storage/exportImport';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CompanionAvatar } from '../components/ui/CompanionAvatar';
import { ExplorerAvatar } from '../components/ui/ExplorerAvatar';
import { RangeSlider } from '../components/ui/RangeSlider';
import { ReadAloudButton } from '../components/ui/ReadAloudButton';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { SummitLogo } from '../components/ui/SummitLogo';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';

export interface OnboardingPageProps {
  canCancel: boolean;
  onComplete: (input: CreateProfileInput) => Promise<void>;
  onCancel?: () => void;
  onPreviewSettings: (settings: AccessibilitySettings) => void;
  onInspectBackup: (rawJson: string) => BackupInspectionResult;
  onApplyBackupImport: (
    inspection: Extract<BackupInspectionResult, { ok: true }>,
    strategy: ImportConflictStrategy
  ) => Promise<{ ok: boolean; message: string }>;
}

const TOTAL_STEPS = 4;

const STEP_INSTRUCTIONS: Record<number, string> = {
  1: 'Step 1: Choose an explorer nickname and select your grade level. Grade 8 is selected by default.',
  2: 'Step 2: Customize your explorer avatar emblem, color tone, frame, and starter companion.',
  3: 'Step 3: Pick a learning comfort preset that matches how you read and focus best. You can customize every setting in the next step.',
  4: 'Step 4: Fine-tune typography, spacing, theme colors, audio reading, and break reminders.',
};

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Soft Light' },
  { value: 'warm-paper', label: 'Warm Paper' },
  { value: 'dark', label: 'Calm Dark' },
];

const STARTER_FRAMES: { id: AvatarFrameId; label: string }[] = [
  { id: 'slate-compass', label: 'Slate Compass' },
  { id: 'cobalt-crest', label: 'Cobalt Crest' },
];

export const OnboardingPage: React.FC<OnboardingPageProps> = ({
  canCancel,
  onComplete,
  onCancel,
  onPreviewSettings,
  onInspectBackup,
  onApplyBackupImport,
}) => {
  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState('');
  const [gradeLevel, setGradeLevel] = useState<number>(8);
  const [avatarEmblem, setAvatarEmblem] = useState<AvatarEmblemId>('compass');
  const [avatarFrame, setAvatarFrame] = useState<AvatarFrameId>('slate-compass');
  const [bannerTone, setBannerTone] = useState<StudentCustomization['bannerTone']>('cobalt');
  const [activeCompanionId, setActiveCompanionId] = useState<CompanionId>('compass-owl');
  const [learningPreference, setLearningPreference] =
    useState<LearningPreferencePreset>('standard');
  const [settings, setSettings] = useState<AccessibilitySettings>({
    ...DEFAULT_ACCESSIBILITY_SETTINGS,
  });
  const [nameError, setNameError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  useEffect(() => {
    onPreviewSettings(settings);
  }, [settings, onPreviewSettings]);

  const handleSelectPreset = (preset: LearningPreferencePreset) => {
    setLearningPreference(preset);
    setSettings((prev) => ({
      ...buildSettingsForPreset(preset, prev.theme),
    }));
  };

  const updateSetting = <K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'fontSizePx') {
        next.largeText = (value as number) >= 17;
      }
      if (key === 'dyslexiaFont') {
        if (value === true && prev.letterSpacingEm === 0) {
          next.letterSpacingEm = 0.025;
          next.wordSpacingEm = 0.08;
          next.lineHeight = 1.72;
        }
      }
      return next;
    });
  };

  const handleNext = () => {
    if (step === 1 && !displayName.trim()) {
      setNameError('Please enter an explorer nickname to continue.');
      return;
    }
    setNameError(null);
    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
  };

  const handleBack = () => {
    setNameError(null);
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleFinish = async () => {
    if (!displayName.trim()) {
      setStep(1);
      setNameError('Please enter an explorer nickname.');
      return;
    }
    setIsSubmitting(true);
    try {
      await onComplete({
        displayName: displayName.trim().slice(0, 32),
        gradeLevel,
        learningPreference,
        avatarEmblem,
        avatarFrame,
        bannerTone,
        activeCompanionId,
        settings,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickRestore = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const inspection = onInspectBackup(text);
    event.target.value = '';

    if (!inspection.ok) {
      setImportStatus(inspection.error);
      return;
    }

    const result = await onApplyBackupImport(inspection, 'import-as-copy');
    setImportStatus(result.message);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <SummitLogo size="lg" />
          <div className="space-y-0.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
              SummitQuest Explorer Setup · Step {step} of {TOTAL_STEPS}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Create Your Explorer Profile
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ReadAloudButton
            text={STEP_INSTRUCTIONS[step]}
            enabled={settings.ttsEnabled}
            rate={settings.ttsRate}
            label="Read Step"
          />
          {canCancel && onCancel ? (
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <span>Cancel</span>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Step Indicator */}
      <nav aria-label="Onboarding steps" className="grid grid-cols-4 gap-2">
        {[
          { num: 1, title: 'Identity' },
          { num: 2, title: 'Avatar' },
          { num: 3, title: 'Comfort' },
          { num: 4, title: 'Accessibility' },
        ].map((item) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num === 1 || displayName.trim()) {
                  setStep(item.num);
                }
              }}
              aria-current={isCurrent ? 'step' : undefined}
              className={`min-h-[44px] rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                isCurrent
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : isDone
                  ? 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)]'
              }`}
            >
              <span className="font-mono-tabular block">0{item.num}</span>
              <span className="truncate block">{item.title}</span>
            </button>
          );
        })}
      </nav>

      {/* Step 1: Nickname & Grade Level */}
      {step === 1 ? (
        <Card padding="lg" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Explorer Nickname &amp; Grade
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Pick a nickname for your adventure log. SummitQuest stores everything locally on your
              device and never asks for personal or medical details.
            </p>
          </div>

          <div className="space-y-2 max-w-md">
            <label
              htmlFor="onboarding-nickname"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              Explorer Nickname
            </label>
            <input
              id="onboarding-nickname"
              type="text"
              maxLength={32}
              placeholder="e.g., Trailblazer, Sam, Nova"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (nameError) setNameError(null);
              }}
              className="min-h-[44px] w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-base text-[var(--text-primary)]"
            />
            {nameError ? (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {nameError}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--text-primary)]">
              Grade Level (Grade 8 is recommended default)
            </span>
            <SegmentedControl
              ariaLabel="Select grade level"
              options={GRADE_LEVEL_OPTIONS.map((grade) => ({
                value: String(grade),
                label: grade === 8 ? 'Grade 8 (Default)' : `Grade ${grade}`,
              }))}
              value={String(gradeLevel)}
              onChange={(val) => setGradeLevel(Number(val))}
            />
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Restore from JSON Backup</span>
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleQuickRestore}
              />
              {importStatus ? (
                <span className="text-xs text-[var(--accent-primary)]">{importStatus}</span>
              ) : null}
            </div>

            <Button variant="primary" size="md" onClick={handleNext}>
              <span>Next: Customize Avatar</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Step 2: Avatar & Starter Companion */}
      {step === 2 ? (
        <Card padding="lg" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-adventure)] p-4 sq-adventure-surface">
            <div className="flex items-center gap-3 shrink-0">
              <ExplorerAvatar
                emblem={avatarEmblem}
                frame={avatarFrame}
                tone={bannerTone}
                size="lg"
              />
              <CompanionAvatar
                companionId={activeCompanionId}
                frameId={avatarFrame}
                size="md"
              />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--accent-primary)]">Live Avatar Preview</p>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                {displayName.trim() || 'Explorer'} · Grade {gradeLevel}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Choose your expedition emblem, accent color, frame, and starting guide.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Avatar Emblem</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {AVATAR_EMBLEMS.map((item) => {
                const selected = avatarEmblem === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setAvatarEmblem(item.id)}
                    className={`flex min-h-[52px] items-center gap-3 rounded-lg border p-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <ExplorerAvatar emblem={item.id} tone={bannerTone} size="sm" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Color Tone</h3>
              <SegmentedControl
                ariaLabel="Select avatar color tone"
                options={BANNER_TONES.map((tone) => ({ value: tone.id, label: tone.label }))}
                value={bannerTone}
                onChange={setBannerTone}
              />
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Starter Frame</h3>
              <SegmentedControl
                ariaLabel="Select starter avatar frame"
                options={STARTER_FRAMES.map((frame) => ({ value: frame.id, label: frame.label }))}
                value={avatarFrame}
                onChange={setAvatarFrame}
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Starter Study Companion
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {COMPANIONS.slice(0, 2).map((companion) => {
                const selected = activeCompanionId === companion.id;
                return (
                  <button
                    key={companion.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveCompanionId(companion.id)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <CompanionAvatar companionId={companion.id} size="sm" />
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {companion.name} · {companion.role}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{companion.specialty}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <Button variant="secondary" size="md" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </Button>
            <Button variant="primary" size="md" onClick={handleNext}>
              <span>Next: Learning Comfort</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Step 3: Learning Preference Preset */}
      {step === 3 ? (
        <Card padding="lg" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Choose a Learning Comfort Preset
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Select a starting layout preset. Every font, spacing, motion, and focus control stays
              completely adjustable in Step 4 and in Settings at any time.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {LEARNING_PREFERENCE_PRESETS.map((preset) => {
              const selected = learningPreference === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[var(--accent-primary)]">
                      {preset.shortTag}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {preset.label}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">{preset.description}</p>
                  </div>
                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    {selected ? 'Selected Preset' : 'Choose Preset'}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <Button variant="secondary" size="md" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </Button>
            <Button variant="primary" size="md" onClick={handleNext}>
              <span>Next: Fine-Tune Accessibility</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Step 4: Individual Accessibility Customization */}
      {step === 4 ? (
        <Card padding="lg" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Customize Accessibility &amp; Pacing
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Preview changes live on this screen. Everything is saved specifically to{' '}
              <strong>{displayName.trim() || 'your'}</strong> profile.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Color Theme</h3>
            <SegmentedControl
              ariaLabel="Select color theme"
              options={THEME_OPTIONS}
              value={settings.theme}
              onChange={(theme) => updateSetting('theme', theme)}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-1">
              <ToggleSwitch
                id="onboard-dyslexia-font"
                label="Dyslexia-Friendly Typography"
                description="Uses Atkinson Hyperlegible for clear letter distinction."
                checked={settings.dyslexiaFont}
                onChange={(val) => updateSetting('dyslexiaFont', val)}
              />
              <ToggleSwitch
                id="onboard-reduced-motion"
                label="Reduced Motion"
                description="Minimizes animations and card hover movement."
                checked={settings.reducedMotion}
                onChange={(val) => updateSetting('reducedMotion', val)}
              />
              <ToggleSwitch
                id="onboard-focus-mode"
                label="Focus Mode"
                description="Hides peripheral UI panels to reduce distractions."
                checked={settings.calmFocusMode}
                onChange={(val) => updateSetting('calmFocusMode', val)}
              />
              <ToggleSwitch
                id="onboard-tts"
                label="Browser Text-to-Speech"
                description="Shows Read Aloud buttons for instructions."
                checked={settings.ttsEnabled}
                onChange={(val) => updateSetting('ttsEnabled', val)}
              />
              <ToggleSwitch
                id="onboard-breaks"
                label="Movement-Break Reminders"
                description="Shows gentle stretch reminders during study sprints."
                checked={settings.movementBreakEnabled}
                onChange={(val) => updateSetting('movementBreakEnabled', val)}
              />
            </div>

            <div>
              <RangeSlider
                id="onboard-font-size"
                label="Font Size"
                valueLabel={`${settings.fontSizePx} px`}
                value={settings.fontSizePx}
                min={14}
                max={22}
                step={0.5}
                onChange={(val) => updateSetting('fontSizePx', val)}
              />
              <RangeSlider
                id="onboard-letter-spacing"
                label="Letter Spacing"
                valueLabel={`${settings.letterSpacingEm.toFixed(3)} em`}
                value={settings.letterSpacingEm}
                min={0}
                max={0.08}
                step={0.005}
                onChange={(val) => updateSetting('letterSpacingEm', val)}
              />
              <RangeSlider
                id="onboard-word-spacing"
                label="Word Spacing"
                valueLabel={`${settings.wordSpacingEm.toFixed(2)} em`}
                value={settings.wordSpacingEm}
                min={0}
                max={0.2}
                step={0.02}
                onChange={(val) => updateSetting('wordSpacingEm', val)}
              />
              <RangeSlider
                id="onboard-line-height"
                label="Line Spacing"
                valueLabel={`${settings.lineHeight.toFixed(2)}x`}
                value={settings.lineHeight}
                min={1.4}
                max={2.0}
                step={0.05}
                onChange={(val) => updateSetting('lineHeight', val)}
              />
              <RangeSlider
                id="onboard-session-duration"
                label="Learning Session Duration"
                valueLabel={`${settings.sessionGoalMinutes} min`}
                value={settings.sessionGoalMinutes}
                min={10}
                max={45}
                step={5}
                onChange={(val) => updateSetting('sessionGoalMinutes', val)}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
            <Button variant="secondary" size="md" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back</span>
            </Button>
            <Button
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              onClick={handleFinish}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? 'Saving Profile...' : 'Start Exploring'}</span>
            </Button>
          </div>
        </Card>
      ) : null}
    </div>
  );
};
