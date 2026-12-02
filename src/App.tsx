/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { BreadcrumbItem, PageContainer } from './components/layout/PageContainer';
import { TopNav } from './components/layout/TopNav';
import {
  IOSInstallGuideModal,
  OfflineStatusBanner,
  UpdateAvailableBanner,
} from './components/pwa/PWAControls';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { MovementBreakBanner } from './components/ui/MovementBreakBanner';
import { RewardFeedbackModal } from './components/ui/RewardFeedbackModal';
import { SummitLogo } from './components/ui/SummitLogo';
import { getNextRecommendedNode, isNodeUnlocked } from './algorithms/curriculum';
import { calculateLevelProgress } from './algorithms/progression';
import { DEFAULT_ACCESSIBILITY_SETTINGS } from './constants/designTokens';
import { getWorldById } from './constants/worlds';
import { useAccessibilityEffects } from './hooks/useAccessibilityEffects';
import { useMovementBreakReminder } from './hooks/useMovementBreakReminder';
import { usePWA } from './hooks/usePWA';
import { useStudentStore } from './hooks/useStudentStore';
import { HomePage } from './pages/HomePage';
import {
  AccessibilitySettings,
  AppRoute,
  LearningStageType,
  NavigationState,
  RevisionSessionMode,
  WorldId,
} from './types';
import { isFullAdventureActive } from './utils/presentation';
import { parseRouteFromLocation, serializeNavToHash } from './utils/routing';

const AchievementsPage = lazy(() =>
  import('./pages/AchievementsPage').then((m) => ({ default: m.AchievementsPage }))
);
const MyAdventurePage = lazy(() =>
  import('./pages/MyAdventurePage').then((m) => ({ default: m.MyAdventurePage }))
);
const DevProgressionHarness = lazy(() =>
  import('./components/dev/DevProgressionHarness').then((m) => ({
    default: m.DevProgressionHarness,
  }))
);
const EducatorDashboardPage = lazy(() =>
  import('./pages/EducatorDashboardPage').then((m) => ({ default: m.EducatorDashboardPage }))
);
const LearningPathPage = lazy(() =>
  import('./pages/LearningPathPage').then((m) => ({ default: m.LearningPathPage }))
);
const LevelDetailPage = lazy(() =>
  import('./pages/LevelDetailPage').then((m) => ({ default: m.LevelDetailPage }))
);
const OnboardingPage = lazy(() =>
  import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const QuestsPage = lazy(() =>
  import('./pages/QuestsPage').then((m) => ({ default: m.QuestsPage }))
);
const RevisionCampPage = lazy(() =>
  import('./pages/RevisionCampPage').then((m) => ({ default: m.RevisionCampPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const WorldDetailPlaceholder = lazy(() =>
  import('./pages/WorldDetailPlaceholder').then((m) => ({ default: m.WorldDetailPlaceholder }))
);
const WorldsPage = lazy(() =>
  import('./pages/WorldsPage').then((m) => ({ default: m.WorldsPage }))
);

function RouteLoadingCard({ label }: { label: string }) {
  return (
    <Card padding="md" className="text-sm text-[var(--text-secondary)]">
      {label}
    </Card>
  );
}

export default function App() {
  const {
    profiles,
    workspace,
    needsOnboarding,
    isLoading,
    storageError,
    clearStorageError,
    createProfile,
    switchProfile,
    deleteProfile,
    updateProfileDetails,
    updateSettings,
    updateAdaptivePreferences,
    equipCompanion,
    equipAvatarFrame,
    equipTitle,
    updateAvatarAppearance,
    resetAvatarAppearance,
    equipCompanionCustomization,
    purchaseShopItem,
    claimQuestReward,
    exportActiveProfileJson,
    exportAllProfilesBackupJson,
    inspectBackupJson,
    applyBackupImport,
    recordActivityCompletion,
    lastCompletionOutcome,
    clearCompletionOutcome,
    recordLastAccessed,
    saveActivitySession,
    activeRevisionSession,
    saveRevisionSession,
    recordConceptAttempt,
    inspectProfileWorkspace,
    resetAllData,
  } = useStudentStore();

  const pwa = usePWA();

  const [initialRouteInfo] = useState(() =>
    typeof window !== 'undefined' ? parseRouteFromLocation(window.location) : parseRouteFromLocation()
  );
  const [nav, setNav] = useState<NavigationState>(initialRouteInfo.nav);
  const [invalidRoutePath, setInvalidRoutePath] = useState<string | null>(
    initialRouteInfo.isInvalidRoute ? initialRouteInfo.rawRoute : null
  );

  const [onboardingPreviewSettings, setOnboardingPreviewSettings] =
    useState<AccessibilitySettings | null>(null);

  const hasMountedRouteRef = useRef(false);

  useEffect(() => {
    const syncFromWindow = () => {
      const parsed = parseRouteFromLocation(window.location);
      setOnboardingPreviewSettings(null);
      setNav(parsed.nav);
      setInvalidRoutePath(parsed.isInvalidRoute ? parsed.rawRoute : null);
    };
    window.addEventListener('popstate', syncFromWindow);
    window.addEventListener('hashchange', syncFromWindow);
    return () => {
      window.removeEventListener('popstate', syncFromWindow);
      window.removeEventListener('hashchange', syncFromWindow);
    };
  }, []);

  const syncUrlHash = useCallback((nextNav: NavigationState, replace = false) => {
    if (typeof window === 'undefined') return;
    const nextHash = serializeNavToHash(nextNav);
    if (window.location.hash !== nextHash) {
      if (replace) {
        window.history.replaceState(null, '', nextHash);
      } else {
        window.history.pushState(null, '', nextHash);
      }
    }
  }, []);

  const isOnboardingActive = needsOnboarding || nav.route === 'onboarding' || !workspace;
  const activeSettings =
    isOnboardingActive && onboardingPreviewSettings
      ? onboardingPreviewSettings
      : workspace?.profile.settings ?? DEFAULT_ACCESSIBILITY_SETTINGS;

  useAccessibilityEffects(activeSettings);

  const breakReminder = useMovementBreakReminder(
    !isOnboardingActive && Boolean(workspace?.profile.settings.movementBreakEnabled),
    workspace?.profile.settings.movementBreakMinutes ?? 15
  );

  const routeViewKey = `${nav.route}:${nav.selectedWorldId ?? ''}:${nav.selectedLevelId ?? ''}:${
    invalidRoutePath ? 'invalid' : 'ok'
  }`;

  useEffect(() => {
    if (isLoading || isOnboardingActive) return;
    if (!hasMountedRouteRef.current) {
      hasMountedRouteRef.current = true;
      return;
    }
    const mainEl = document.getElementById('main-content');
    if (mainEl) {
      mainEl.focus({ preventScroll: true });
    }
  }, [routeViewKey, isLoading, isOnboardingActive]);

  const handleNavigate = (
    route: AppRoute,
    worldId?: WorldId,
    levelId?: string,
    stageType?: LearningStageType,
    extra?: { conceptId?: string; revisionMode?: RevisionSessionMode }
  ) => {
    setOnboardingPreviewSettings(null);
    setInvalidRoutePath(null);
    const targetWorldId = worldId ?? nav.selectedWorldId ?? 'math-mountain';
    const targetWorld = getWorldById(targetWorldId);
    const recommendedNode = workspace
      ? getNextRecommendedNode(targetWorld.id, workspace.nodeProgress) ?? targetWorld.nodes[0]
      : targetWorld.nodes[0];
    const targetLevelId =
      levelId ??
      (worldId && worldId !== nav.selectedWorldId ? recommendedNode?.id : nav.selectedLevelId) ??
      recommendedNode?.id ??
      targetWorld.nodes[0]?.id;
    const targetStageType = stageType ?? nav.selectedStageType ?? 'discover';

    const nextNav: NavigationState = {
      route,
      selectedWorldId: targetWorldId,
      selectedLevelId: targetLevelId,
      selectedStageType: targetStageType,
      selectedConceptId: extra?.conceptId,
      selectedRevisionMode: extra?.revisionMode,
    };

    setNav(nextNav);
    syncUrlHash(nextNav, false);

    if (workspace && (route === 'world-detail' || route === 'level-detail') && targetLevelId) {
      const targetNode = targetWorld.nodes.find((n) => n.id === targetLevelId);
      const safeNode =
        targetNode && isNodeUnlocked(targetNode, workspace.nodeProgress)
          ? targetNode
          : recommendedNode;
      if (safeNode) {
        void recordLastAccessed({
          worldId: targetWorld.id,
          levelId: safeNode.id,
          stageType: route === 'level-detail' ? targetStageType : undefined,
        });
      }
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderStorageBanner = () =>
    storageError ? (
      <div
        role="status"
        className="no-print rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2"
      >
        <span>{storageError}</span>
        <Button variant="ghost" size="sm" onClick={clearStorageError}>
          <span>Dismiss</span>
        </Button>
      </div>
    ) : null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <Card padding="lg" className="max-w-md w-full text-center space-y-3">
          <div className="flex justify-center">
            <SummitLogo size="lg" />
          </div>
          <h1 className="text-xl font-semibold">Loading SummitQuest</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Opening your local IndexedDB student workspace...
          </p>
        </Card>
      </div>
    );
  }

  if (isOnboardingActive) {
    return (
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            <div className="inline-flex items-center gap-2.5">
              <SummitLogo size="md" />
              <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
                SummitQuest
              </span>
            </div>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Local Explorer Onboarding
            </span>
          </div>
        </header>
        <PageContainer>
          <OfflineStatusBanner isOnline={pwa.isOnline} />
          {renderStorageBanner()}
          <Suspense fallback={<RouteLoadingCard label="Loading Explorer Onboarding..." />}>
            <OnboardingPage
              canCancel={profiles.length > 0 && Boolean(workspace)}
              onPreviewSettings={setOnboardingPreviewSettings}
              onInspectBackup={inspectBackupJson}
              onApplyBackupImport={async (inspection, strategy) => {
                const res = await applyBackupImport(inspection, strategy);
                if (res.ok) {
                  setOnboardingPreviewSettings(null);
                  const nextNav: NavigationState = { ...nav, route: 'home' };
                  setNav(nextNav);
                  syncUrlHash(nextNav, true);
                }
                return res;
              }}
              onComplete={async (input) => {
                await createProfile(input);
                setOnboardingPreviewSettings(null);
                const nextNav: NavigationState = {
                  route: 'home',
                  selectedWorldId: 'math-mountain',
                };
                setNav(nextNav);
                syncUrlHash(nextNav, true);
              }}
              onCancel={() => handleNavigate('profile')}
            />
          </Suspense>
        </PageContainer>
      </div>
    );
  }

  const studentLevel = calculateLevelProgress(workspace.profile.xp).level;
  const activeWorld = getWorldById(nav.selectedWorldId ?? 'math-mountain');
  const activeNode =
    activeWorld.nodes.find((n) => n.id === nav.selectedLevelId) ?? activeWorld.nodes[0];

  const breadcrumbs: BreadcrumbItem[] | undefined =
    invalidRoutePath
      ? undefined
      : nav.route === 'world-detail'
      ? [
          { label: 'Home', onClick: () => handleNavigate('home') },
          { label: 'Learning Universe', onClick: () => handleNavigate('worlds') },
          { label: activeWorld.name },
        ]
      : nav.route === 'level-detail'
      ? [
          { label: 'Home', onClick: () => handleNavigate('home') },
          { label: 'Worlds', onClick: () => handleNavigate('worlds') },
          {
            label: activeWorld.name,
            onClick: () => handleNavigate('world-detail', activeWorld.id, activeNode?.id),
          },
          { label: activeNode?.title ?? 'Stage Briefing' },
        ]
      : nav.route === 'revision-camp'
      ? [
          { label: 'Home', onClick: () => handleNavigate('home') },
          { label: 'Learning Path', onClick: () => handleNavigate('learning-path') },
          { label: 'Revision Camp' },
        ]
      : undefined;

  const isFullAdventure = isFullAdventureActive(activeSettings);
  const isActiveLearning = nav.route === 'level-detail' || nav.route === 'revision-camp';

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <TopNav
        currentRoute={nav.route}
        studentName={workspace.profile.displayName}
        studentLevel={studentLevel}
        isFullAdventure={isFullAdventure}
        isActiveLearning={isActiveLearning}
        onExitLearning={() => {
          if (nav.route === 'revision-camp') {
            handleNavigate('learning-path');
          } else {
            handleNavigate('world-detail', activeWorld.id, activeNode?.id);
          }
        }}
        onNavigate={handleNavigate}
      />

      <PageContainer breadcrumbs={breadcrumbs}>
        <OfflineStatusBanner isOnline={pwa.isOnline} />
        <UpdateAvailableBanner pwa={pwa} />
        {renderStorageBanner()}

        {breakReminder.isDue ? (
          <MovementBreakBanner
            intervalMinutes={workspace.profile.settings.movementBreakMinutes}
            onDismiss={breakReminder.dismissBreak}
            onSnooze={() => breakReminder.snoozeBreak(5)}
          />
        ) : null}

        {invalidRoutePath ? (
          <Card padding="lg" className="space-y-4 max-w-xl mx-auto text-center">
            <div className="flex justify-center">
              <SummitLogo size="lg" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-[var(--text-primary)]">
                Trail Marker Not Found
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                The route <span className="font-mono-tabular">{invalidRoutePath}</span> does not
                match a SummitQuest destination. Your saved progress is safe.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="primary" onClick={() => handleNavigate('home')}>
                <span>Return to Basecamp Home</span>
              </Button>
              <Button variant="secondary" onClick={() => handleNavigate('worlds')}>
                <span>Explore All 6 Worlds</span>
              </Button>
            </div>
          </Card>
        ) : (
          <div
            key={routeViewKey}
            className={activeSettings.reducedMotion ? undefined : 'sq-route-enter'}
          >
            {nav.route === 'home' ? (
              <HomePage
                workspace={workspace}
                activeRevisionSession={activeRevisionSession}
                onClaimQuest={claimQuestReward}
                onUpdatePresentationStyle={(presentationStyle) =>
                  updateSettings({ presentationStyle })
                }
                onNavigate={handleNavigate}
              />
            ) : null}

            {nav.route === 'adventure' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading My Adventure..." />}>
                <MyAdventurePage
                  workspace={workspace}
                  onUpdatePresentationStyle={(presentationStyle) =>
                    updateSettings({ presentationStyle })
                  }
                  onNavigate={handleNavigate}
                />
              </Suspense>
            ) : null}

            {nav.route === 'learning-path' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading My Learning Path..." />}>
                <LearningPathPage
                  workspace={workspace}
                  activeRevisionSession={activeRevisionSession}
                  onNavigate={handleNavigate}
                />
              </Suspense>
            ) : null}

            {nav.route === 'revision-camp' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading Revision Camp..." />}>
                <RevisionCampPage
                  workspace={workspace}
                  activeRevisionSession={activeRevisionSession}
                  initialMode={nav.selectedRevisionMode}
                  initialConceptId={nav.selectedConceptId}
                  onSaveRevisionSession={saveRevisionSession}
                  onRecordConceptAttempt={recordConceptAttempt}
                  onRecordActivityCompletion={recordActivityCompletion}
                  onNavigate={handleNavigate}
                />
              </Suspense>
            ) : null}

            {nav.route === 'quests' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading Adventure Quests..." />}>
                <QuestsPage
                  workspace={workspace}
                  onClaimQuest={claimQuestReward}
                  onNavigate={handleNavigate}
                />
              </Suspense>
            ) : null}

            {nav.route === 'worlds' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading Learning Universe..." />}>
                <WorldsPage workspace={workspace} onNavigate={handleNavigate} />
              </Suspense>
            ) : null}

            {nav.route === 'world-detail' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading World Map..." />}>
                <WorldDetailPlaceholder
                  worldId={nav.selectedWorldId ?? 'math-mountain'}
                  initialLevelId={nav.selectedLevelId}
                  workspace={workspace}
                  onSelectLevel={(chosenLevelId) => {
                    const targetWorld = getWorldById(nav.selectedWorldId ?? 'math-mountain');
                    const chosenNode = targetWorld.nodes.find((n) => n.id === chosenLevelId);
                    if (chosenNode) {
                      syncUrlHash(
                        {
                          ...nav,
                          route: 'world-detail',
                          selectedWorldId: targetWorld.id,
                          selectedLevelId: chosenNode.id,
                        },
                        true
                      );
                    }
                    if (chosenNode && isNodeUnlocked(chosenNode, workspace.nodeProgress)) {
                      void recordLastAccessed({
                        worldId: targetWorld.id,
                        levelId: chosenNode.id,
                      });
                    }
                  }}
                  onNavigate={handleNavigate}
                />
              </Suspense>
            ) : null}

            {nav.route === 'level-detail' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading Stage Briefing..." />}>
                <LevelDetailPage
                  worldId={nav.selectedWorldId ?? 'math-mountain'}
                  levelId={nav.selectedLevelId ?? 'mm-01-angles'}
                  initialStageType={nav.selectedStageType}
                  workspace={workspace}
                  onSelectStageType={(nextStageType) => {
                    const targetWorldId = nav.selectedWorldId ?? 'math-mountain';
                    const targetLevelId = nav.selectedLevelId ?? 'mm-01-angles';
                    const nextNav: NavigationState = {
                      ...nav,
                      selectedStageType: nextStageType,
                    };
                    setNav(nextNav);
                    syncUrlHash(nextNav, true);
                    void recordLastAccessed({
                      worldId: targetWorldId,
                      levelId: targetLevelId,
                      stageType: nextStageType,
                    });
                  }}
                  onRecordActivityCompletion={recordActivityCompletion}
                  onSaveActivitySession={saveActivitySession}
                  onRecordConceptAttempt={recordConceptAttempt}
                  onNavigate={handleNavigate}
                />
              </Suspense>
            ) : null}

            {nav.route === 'profile' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading Explorer Profile..." />}>
                <ProfilePage
                  profiles={profiles}
                  workspace={workspace}
                  onSwitchProfile={switchProfile}
                  onDeleteProfile={deleteProfile}
                  onUpdateProfileDetails={updateProfileDetails}
                  onEquipCompanion={equipCompanion}
                  onEquipFrame={equipAvatarFrame}
                  onEquipTitle={equipTitle}
                  onUpdateAvatarAppearance={updateAvatarAppearance}
                  onResetAvatarAppearance={resetAvatarAppearance}
                  onEquipCompanionCustomization={equipCompanionCustomization}
                  onNavigate={handleNavigate}
                />
              </Suspense>
            ) : null}

            {nav.route === 'shop' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading Expedition Outfitter..." />}>
                <ShopPage workspace={workspace} onPurchaseItem={purchaseShopItem} />
              </Suspense>
            ) : null}

            {nav.route === 'achievements' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading Achievements..." />}>
                <AchievementsPage workspace={workspace} />
              </Suspense>
            ) : null}

            {nav.route === 'settings' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading Settings..." />}>
                <SettingsPage
                  profileCount={profiles.length}
                  workspace={workspace}
                  pwa={pwa}
                  onUpdateSettings={updateSettings}
                  onUpdateAdaptivePreferences={updateAdaptivePreferences}
                  onUpdateLearningPreset={(learningPreference) =>
                    updateProfileDetails({ learningPreference })
                  }
                  onExportActiveProfile={exportActiveProfileJson}
                  onExportAllProfiles={exportAllProfilesBackupJson}
                  onInspectBackup={inspectBackupJson}
                  onApplyBackupImport={applyBackupImport}
                  onResetAllData={resetAllData}
                  onPreviewBreakReminder={breakReminder.triggerPreview}
                />
              </Suspense>
            ) : null}

            {nav.route === 'educator' ? (
              <Suspense fallback={<RouteLoadingCard label="Loading Parent & Educator Dashboard..." />}>
                <EducatorDashboardPage
                  workspace={workspace}
                  profiles={profiles}
                  onInspectProfileWorkspace={inspectProfileWorkspace}
                  onExportBackup={exportActiveProfileJson}
                  onNavigate={handleNavigate}
                />
              </Suspense>
            ) : null}
          </div>
        )}
      </PageContainer>

      <Footer onNavigate={handleNavigate} />

      <RewardFeedbackModal
        outcome={lastCompletionOutcome}
        reducedMotion={activeSettings.reducedMotion}
        calmFocusMode={activeSettings.calmFocusMode}
        isFullAdventure={isFullAdventure}
        onClose={clearCompletionOutcome}
      />

      <IOSInstallGuideModal
        open={pwa.showIOSInstructions}
        onClose={() => pwa.setShowIOSInstructions(false)}
      />

      {import.meta.env.DEV && !import.meta.env.PROD && import.meta.env.MODE === 'development' ? (
        <Suspense fallback={null}>
          <DevProgressionHarness settings={activeSettings} />
        </Suspense>
      ) : null}
    </div>
  );
}
