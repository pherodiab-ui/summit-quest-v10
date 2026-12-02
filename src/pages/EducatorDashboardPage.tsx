import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileSpreadsheet,
  HelpCircle,
  PauseCircle,
  Printer,
  Search,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import {
  buildActivityHistoryCsv,
  buildConceptMasteryCsv,
  buildConceptMasterySummaries,
  buildEducatorLearningHistory,
  buildEducatorRecommendations,
  buildPrintableStudentReport,
  buildRevisionInsights,
  buildRevisionRecommendationsCsv,
  buildWorldProgressCsv,
  computePerformanceTrends,
  computeStudentOverview,
  computeWorldProgressSummaries,
  EducatorTimeWindow,
  EducatorWorldFilter,
} from '../algorithms/educatorAnalytics';
import { EducatorCharts } from '../components/educator/EducatorCharts';
import { PrintableStudentReport } from '../components/educator/PrintableStudentReport';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatReadout } from '../components/ui/StatReadout';
import { WORLDS } from '../constants/worlds';
import { serializeSingleProfileBackup } from '../storage/exportImport';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import {
  AppRoute,
  LearningStageType,
  MasteryClassificationBand,
  RevisionSessionMode,
  StudentProfile,
  WorldId,
} from '../types';

export interface EducatorDashboardPageProps {
  workspace: StudentWorkspaceSnapshot;
  profiles?: StudentProfile[];
  onInspectProfileWorkspace?: (profileId: string) => Promise<StudentWorkspaceSnapshot | null>;
  onExportBackup: () => string;
  onNavigate: (
    route: AppRoute,
    worldId?: WorldId,
    levelId?: string,
    stageType?: LearningStageType,
    extra?: { conceptId?: string; revisionMode?: RevisionSessionMode }
  ) => void;
}

type HistoryEvidenceFilter =
  | 'all'
  | 'independent'
  | 'assisted'
  | 'incorrect'
  | 'worked-solution'
  | 'unfinished';

const SECTION_LINKS = [
  { id: 'section-overview', label: '1. Overview' },
  { id: 'section-worlds', label: '2. Worlds' },
  { id: 'section-mastery', label: '3. Concept Mastery' },
  { id: 'section-trends', label: '4. Trends' },
  { id: 'section-history', label: '5. History' },
  { id: 'section-revision', label: '6. Revision' },
  { id: 'section-recommendations', label: '7. Recommendations' },
  { id: 'section-reports', label: '8. Reports & Export' },
] as const;

function slugifyName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'student';
}

function downloadTextFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function renderBandBadge(band: MasteryClassificationBand, label: string) {
  switch (band) {
    case 'mastered':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-xs font-medium text-emerald-900 dark:text-emerald-200">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'proficient':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 text-xs font-medium text-blue-900 dark:text-blue-200">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'developing':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-xs font-medium text-amber-900 dark:text-amber-200">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'needs-practice':
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-xs font-medium text-rose-900 dark:text-rose-200">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
          <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
  }
}

export const EducatorDashboardPage: React.FC<EducatorDashboardPageProps> = ({
  workspace,
  profiles,
  onInspectProfileWorkspace,
  onExportBackup,
  onNavigate,
}) => {
  const availableProfiles = useMemo(
    () => (profiles && profiles.length > 0 ? profiles : [workspace.profile]),
    [profiles, workspace.profile]
  );

  const [selectedProfileId, setSelectedProfileId] = useState<string>(workspace.profile.id);
  const [inspectedSnapshot, setInspectedSnapshot] = useState<StudentWorkspaceSnapshot | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  // Shared trend/report window & filters
  const [timeWindow, setTimeWindow] = useState<EducatorTimeWindow>('30d');
  const [trendWorldFilter, setTrendWorldFilter] = useState<EducatorWorldFilter>('all');

  // Concept Mastery explorer filters
  const [conceptWorldFilter, setConceptWorldFilter] = useState<EducatorWorldFilter>('all');
  const [conceptBandFilter, setConceptBandFilter] = useState<MasteryClassificationBand | 'all'>(
    'all'
  );
  const [conceptSearch, setConceptSearch] = useState('');

  // Learning History filters
  const [historyWorldFilter, setHistoryWorldFilter] = useState<EducatorWorldFilter>('all');
  const [historyEvidenceFilter, setHistoryEvidenceFilter] =
    useState<HistoryEvidenceFilter>('all');
  const [historySearch, setHistorySearch] = useState('');

  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedProfileId(workspace.profile.id);
    setInspectedSnapshot(null);
  }, [workspace.profile.id]);

  const handleSelectProfile = async (nextId: string) => {
    setSelectedProfileId(nextId);
    setExportNotice(null);
    if (nextId === workspace.profile.id) {
      setInspectedSnapshot(null);
      return;
    }
    if (!onInspectProfileWorkspace) return;
    setIsLoadingProfile(true);
    try {
      const loaded = await onInspectProfileWorkspace(nextId);
      setInspectedSnapshot(loaded);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const targetWorkspace =
    selectedProfileId === workspace.profile.id
      ? workspace
      : inspectedSnapshot && inspectedSnapshot.profile.id === selectedProfileId
      ? inspectedSnapshot
      : workspace;

  const isInspectingDifferentProfile = targetWorkspace.profile.id !== workspace.profile.id;
  const targetProfile = targetWorkspace.profile;
  const referenceNowIso = useMemo(() => new Date().toISOString(), []);

  const overview = useMemo(
    () => computeStudentOverview(targetWorkspace, referenceNowIso),
    [targetWorkspace, referenceNowIso]
  );

  const worldSummaries = useMemo(
    () => computeWorldProgressSummaries(targetWorkspace, referenceNowIso),
    [targetWorkspace, referenceNowIso]
  );

  const conceptSummaries = useMemo(
    () => buildConceptMasterySummaries(targetWorkspace, referenceNowIso),
    [targetWorkspace, referenceNowIso]
  );

  const filteredConcepts = useMemo(() => {
    const q = conceptSearch.trim().toLowerCase();
    return conceptSummaries.filter((c) => {
      if (conceptWorldFilter !== 'all' && c.worldId !== conceptWorldFilter) return false;
      if (conceptBandFilter !== 'all' && c.masteryBand !== conceptBandFilter) return false;
      if (
        q &&
        !c.displayName.toLowerCase().includes(q) &&
        !c.stageTitle.toLowerCase().includes(q) &&
        !c.worldName.toLowerCase().includes(q) &&
        !c.shortDescription.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [conceptSummaries, conceptWorldFilter, conceptBandFilter, conceptSearch]);

  const trends = useMemo(
    () =>
      computePerformanceTrends(targetWorkspace, {
        window: timeWindow,
        worldFilter: trendWorldFilter,
        referenceDateIso: referenceNowIso,
      }),
    [targetWorkspace, timeWindow, trendWorldFilter, referenceNowIso]
  );

  const allHistory = useMemo(
    () => buildEducatorLearningHistory(targetWorkspace, referenceNowIso),
    [targetWorkspace, referenceNowIso]
  );

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return allHistory.filter((item) => {
      if (historyWorldFilter !== 'all' && item.worldId !== historyWorldFilter) return false;
      if (historyEvidenceFilter === 'independent' && item.evidenceBreakdown.independentCorrectCount === 0)
        return false;
      if (historyEvidenceFilter === 'assisted' && item.evidenceBreakdown.assistedCorrectCount === 0)
        return false;
      if (historyEvidenceFilter === 'incorrect' && item.evidenceBreakdown.incorrectCount === 0)
        return false;
      if (
        historyEvidenceFilter === 'worked-solution' &&
        item.evidenceBreakdown.workedSolutionCount === 0
      )
        return false;
      if (historyEvidenceFilter === 'unfinished' && !item.evidenceBreakdown.isUnfinishedSession)
        return false;
      if (
        q &&
        !item.activityTitle.toLowerCase().includes(q) &&
        !item.stageTitle.toLowerCase().includes(q) &&
        !item.worldName.toLowerCase().includes(q) &&
        !item.concepts.some((c) => c.displayName.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [allHistory, historyWorldFilter, historyEvidenceFilter, historySearch]);

  const revisionInsights = useMemo(
    () => buildRevisionInsights(targetWorkspace, referenceNowIso),
    [targetWorkspace, referenceNowIso]
  );

  const recommendations = useMemo(
    () => buildEducatorRecommendations(targetWorkspace, referenceNowIso),
    [targetWorkspace, referenceNowIso]
  );

  const printableReport = useMemo(
    () =>
      buildPrintableStudentReport(targetWorkspace, {
        window: timeWindow,
        referenceDateIso: referenceNowIso,
      }),
    [targetWorkspace, timeWindow, referenceNowIso]
  );

  const handleExportJsonBackup = () => {
    const json = isInspectingDifferentProfile
      ? serializeSingleProfileBackup(targetWorkspace)
      : onExportBackup();
    const slug = slugifyName(targetProfile.displayName);
    downloadTextFile(json, `summitquest-student-${slug}.json`, 'application/json;charset=utf-8');
    setExportNotice(`Exported JSON workspace backup for ${targetProfile.displayName}.`);
  };

  const handleExportHistoryCsv = () => {
    const csv = buildActivityHistoryCsv(filteredHistory);
    const slug = slugifyName(targetProfile.displayName);
    downloadTextFile(csv, `summitquest-history-${slug}.csv`, 'text/csv;charset=utf-8');
    setExportNotice(
      `Exported ${filteredHistory.length} learning history rows to CSV for ${targetProfile.displayName}.`
    );
  };

  const handleExportMasteryCsv = () => {
    const csv = buildConceptMasteryCsv(filteredConcepts);
    const slug = slugifyName(targetProfile.displayName);
    downloadTextFile(csv, `summitquest-concept-mastery-${slug}.csv`, 'text/csv;charset=utf-8');
    setExportNotice(
      `Exported ${filteredConcepts.length} concept mastery rows to CSV for ${targetProfile.displayName}.`
    );
  };

  const handleExportWorldsCsv = () => {
    const csv = buildWorldProgressCsv(worldSummaries);
    const slug = slugifyName(targetProfile.displayName);
    downloadTextFile(csv, `summitquest-world-progress-${slug}.csv`, 'text/csv;charset=utf-8');
    setExportNotice(`Exported 6-world progress summary to CSV for ${targetProfile.displayName}.`);
  };

  const handleExportRevisionsCsv = () => {
    const combined = [...revisionInsights.dueItems, ...revisionInsights.upcomingItems];
    const csv = buildRevisionRecommendationsCsv(combined);
    const slug = slugifyName(targetProfile.displayName);
    downloadTextFile(csv, `summitquest-revision-queue-${slug}.csv`, 'text/csv;charset=utf-8');
    setExportNotice(
      `Exported ${combined.length} spaced revision entries to CSV for ${targetProfile.displayName}.`
    );
  };

  const handlePrintReport = () => {
    window.print();
  };

  const jumpToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: targetProfile.settings.reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="space-y-8">
      {/* Screen Header & Controls (hidden during printing so report prints cleanly) */}
      <div className="no-print space-y-5">
        <SectionHeader
          eyebrow="Analytics & Reporting"
          title="Parent & Educator Dashboard"
          subtitle={`Read-only curriculum tracking, concept mastery, trends, and progress reporting across all six worlds for ${targetProfile.displayName} (Grade ${targetProfile.gradeLevel}).`}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => onNavigate('settings')}>
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Accommodations</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={handlePrintReport}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print Report</span>
              </Button>
              <Button variant="primary" size="sm" onClick={handleExportJsonBackup}>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export Student JSON</span>
              </Button>
            </div>
          }
        />

        {/* Profile Selector + Isolation & Privacy Notice */}
        <Card padding="md" className="space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <label
                htmlFor="educator-profile-select"
                className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]"
              >
                Student Profile Inspector (Read-Only)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  id="educator-profile-select"
                  value={selectedProfileId}
                  onChange={(e) => void handleSelectProfile(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-medium text-[var(--text-primary)]"
                >
                  {availableProfiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName} (Grade {p.gradeLevel})
                      {p.id === workspace.profile.id ? ' — Active Session' : ''}
                    </option>
                  ))}
                </select>
                {isLoadingProfile ? (
                  <span className="text-xs text-[var(--text-secondary)]">
                    Loading local profile workspace...
                  </span>
                ) : null}
                {isInspectingDifferentProfile ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-xs font-medium text-amber-900 dark:text-amber-200">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Inspecting {targetProfile.displayName} read-only (active learner remains{' '}
                      {workspace.profile.displayName})
                    </span>
                  </span>
                ) : null}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] max-w-xl space-y-1">
              <p className="font-semibold text-[var(--text-primary)]">
                Local-Only Privacy &amp; Non-Authentication Notice
              </p>
              <p>
                Every student profile is stored in its own isolated IndexedDB namespace on this
                device. Local profile switching is for convenience and{' '}
                <strong>is not secure password authentication</strong>. This dashboard is strictly
                read-only and never alters student XP, coins, or mastery.
              </p>
            </div>
          </div>

          {/* Section Jump Navigation */}
          <nav
            aria-label="Educator dashboard sections"
            className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3"
          >
            {SECTION_LINKS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => jumpToSection(sec.id)}
                className="min-h-[40px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
              >
                {sec.label}
              </button>
            ))}
          </nav>
        </Card>

        {exportNotice ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:text-emerald-200"
          >
            {exportNotice}
          </div>
        ) : null}
      </div>

      {/* SECTION 1: STUDENT OVERVIEW */}
      <section id="section-overview" aria-labelledby="heading-overview" className="no-print space-y-4">
        <Card padding="md" className="space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 id="heading-overview" className="text-lg font-semibold text-[var(--text-primary)]">
                1. Student Overview
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Academic evidence summary for {targetProfile.displayName}. Motivational XP (
                {targetProfile.xp} XP) and Coins ({targetProfile.coins}) are kept separate from
                academic mastery metrics.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-medium text-[var(--text-muted)]">
              {targetProfile.totalMinutesPracticed} min total recorded practice
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatReadout
              label="Completed Educational Activities"
              value={overview.completedActivitiesCount}
              detail={`${overview.unfinishedSessionsCount} unfinished session${
                overview.unfinishedSessionsCount === 1 ? '' : 's'
              } paused cleanly`}
            />
            <StatReadout
              label="Completed Curriculum Stages"
              value={`${overview.completedStagesCount} / ${overview.totalStagesCount}`}
              detail={`${overview.stageCompletionPercent}% across ${overview.completedWorldsCount} / ${overview.totalWorldsCount} completed worlds`}
            />
            <StatReadout
              label="Concepts Practiced & Mastered"
              value={`${overview.conceptsPracticedCount} / ${overview.totalConceptsCount}`}
              detail={`${overview.conceptsMasteredCount} Mastered · ${overview.conceptsProficientCount} Proficient · ${overview.conceptsNeedsPracticeCount} Need Practice · ${overview.conceptsUnassessedCount} Unassessed`}
            />
            <StatReadout
              label="Recommended Revisions"
              value={overview.recommendedRevisionsCount}
              detail={`${overview.dueRevisionsCount} due now · ${
                overview.recommendedRevisionsCount - overview.dueRevisionsCount
              } upcoming`}
            />
          </div>

          {/* Independent vs Assisted Accuracy Strip */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-4 space-y-1">
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                Independent Answer Accuracy
              </p>
              <p className="font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                {overview.independentAccuracy.accuracyPercent !== null
                  ? `${overview.independentAccuracy.accuracyPercent}%`
                  : 'No evidence yet'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {overview.independentAccuracy.denominatorLabel}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-4 space-y-1">
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                Assisted Answer Accuracy &amp; Worked Solutions
              </p>
              <p className="font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                {overview.assistedAccuracy.accuracyPercent !== null
                  ? `${overview.assistedAccuracy.accuracyPercent}%`
                  : 'No evidence yet'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {overview.assistedAccuracy.denominatorLabel}
              </p>
            </div>
          </div>

          {/* Recent Learning Activity Snapshot */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Recent Learning Activity
            </h3>
            {overview.recentActivities.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[var(--border-strong)] p-3 text-xs text-[var(--text-secondary)]">
                No completed or in-progress learning activities recorded yet for{' '}
                {targetProfile.displayName}.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)]">
                {overview.recentActivities.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-1 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between text-xs"
                  >
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">
                        {item.activityTitle}{' '}
                        <span className="text-[var(--text-muted)]">({item.worldName})</span>
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        {item.evidenceBreakdown.summaryText}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-[var(--text-muted)] shrink-0">
                      {new Date(item.dateIso).toLocaleDateString()} · {item.completionStatus}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </section>

      {/* SECTION 2: WORLD PROGRESS */}
      <section id="section-worlds" aria-labelledby="heading-worlds" className="no-print space-y-4">
        <Card padding="md" className="space-y-4">
          <div className="space-y-1 border-b border-[var(--border-subtle)] pb-3">
            <h2 id="heading-worlds" className="text-lg font-semibold text-[var(--text-primary)]">
              2. World Progress (All Six Educational Worlds)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Curriculum completion reflects finished world stages, whereas concept mastery reflects
              demonstrated independent understanding across underlying concepts.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {worldSummaries.map((w) => {
              const topRec = w.recommendations[0];
              return (
                <div
                  key={w.worldId}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/35 p-4 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-[var(--text-primary)]">
                          {w.worldName}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)]">{w.focusDomain}</p>
                      </div>
                      <span className="font-mono-tabular text-xs font-medium text-[var(--text-muted)] shrink-0">
                        {w.starsEarned} / {w.maxStars}★
                      </span>
                    </div>

                    <ProgressBar
                      label="Curriculum Stage Completion"
                      value={w.completedStages}
                      max={w.totalStages}
                      valueLabel={`${w.completedStages}/${w.totalStages} stages (${w.curriculumCompletionPercent}%)`}
                    />

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                        <p className="text-[var(--text-muted)]">Stage Availability</p>
                        <p className="font-mono-tabular font-medium text-[var(--text-primary)]">
                          {w.availableStages} unlocked · {w.inProgressStages} active ·{' '}
                          {w.lockedStages} locked
                        </p>
                      </div>
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                        <p className="text-[var(--text-muted)]">Concept Mastery (Separate)</p>
                        <p className="font-mono-tabular font-medium text-[var(--text-primary)]">
                          {w.practicedConceptsCount}/{w.totalConceptsCount} practiced ·{' '}
                          {w.masteredConceptsCount} mastered
                        </p>
                      </div>
                    </div>

                    {topRec ? (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs space-y-1">
                        <p className="font-semibold text-[var(--text-primary)]">
                          Next World Recommendation: {topRec.title}
                        </p>
                        <p className="text-[var(--text-secondary)]">{topRec.reason}</p>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <span className="text-xs text-[var(--text-muted)]">
                      {w.needsPracticeConceptsCount > 0
                        ? `${w.needsPracticeConceptsCount} concept${
                            w.needsPracticeConceptsCount === 1 ? '' : 's'
                          } need practice`
                        : `${w.unassessedConceptsCount} concepts unassessed`}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isInspectingDifferentProfile}
                      title={
                        isInspectingDifferentProfile
                          ? 'Switch to this student profile in Profile Switcher to open their world'
                          : `Open ${w.worldName}`
                      }
                      onClick={() => onNavigate('world-detail', w.worldId)}
                    >
                      <span>Open World</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>

      {/* SECTION 3: CONCEPT MASTERY EXPLORER */}
      <section id="section-mastery" aria-labelledby="heading-mastery" className="no-print space-y-4">
        <Card padding="md" className="space-y-4">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 id="heading-mastery" className="text-lg font-semibold text-[var(--text-primary)]">
                3. Concept Mastery Explorer ({filteredConcepts.length} / {conceptSummaries.length})
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                &ldquo;Unassessed&rdquo; means no evidence has been recorded yet; &ldquo;Needs
                Practice&rdquo; means recorded attempts show support is still needed.
              </p>
            </div>
          </div>

          {/* Concept Filters */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-[var(--text-muted)]">Filter by World</span>
              <select
                value={conceptWorldFilter}
                onChange={(e) => setConceptWorldFilter(e.target.value as EducatorWorldFilter)}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="all">All Six Worlds</option>
                {WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-medium text-[var(--text-muted)]">Filter by Mastery Band</span>
              <select
                value={conceptBandFilter}
                onChange={(e) =>
                  setConceptBandFilter(e.target.value as MasteryClassificationBand | 'all')
                }
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="all">All Mastery Bands</option>
                <option value="mastered">Mastered</option>
                <option value="proficient">Proficient</option>
                <option value="developing">Developing</option>
                <option value="needs-practice">Needs Practice</option>
                <option value="unassessed">Unassessed</option>
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-medium text-[var(--text-muted)]">Search Concepts</span>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={conceptSearch}
                  onChange={(e) => setConceptSearch(e.target.value)}
                  placeholder="Search concept or stage..."
                  className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-9 pr-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>
            </label>
          </div>

          {/* Concept Table */}
          {filteredConcepts.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[var(--border-strong)] p-4 text-xs text-[var(--text-secondary)]">
              No concepts match the active world, band, or search filters.
            </p>
          ) : (
            <div className="overflow-x-auto max-h-[520px] overflow-y-auto rounded-lg border border-[var(--border-subtle)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-[var(--bg-subtle)] text-[var(--text-muted)] border-b border-[var(--border-strong)]">
                  <tr>
                    <th className="p-2.5">World &amp; Stage</th>
                    <th className="p-2.5">Concept</th>
                    <th className="p-2.5">Mastery Band</th>
                    <th className="p-2.5 text-right">Evidence</th>
                    <th className="p-2.5 text-right">Indep / Assisted</th>
                    <th className="p-2.5">Last Practice</th>
                    <th className="p-2.5">Next Review</th>
                    <th className="p-2.5">Relevant Activities</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {filteredConcepts.map((c) => {
                    const primaryAct =
                      c.availableActivities.find((a) => a.isUnlocked && a.isImplemented) ??
                      c.availableActivities[0];
                    return (
                      <tr key={c.conceptId}>
                        <td className="p-2.5 align-top">
                          <p className="font-medium text-[var(--text-primary)]">{c.worldName}</p>
                          <p className="text-[var(--text-muted)]">{c.stageTitle}</p>
                        </td>
                        <td className="p-2.5 align-top max-w-[240px]">
                          <p className="font-medium text-[var(--text-primary)]">{c.displayName}</p>
                          <p className="text-[var(--text-secondary)]">{c.shortDescription}</p>
                        </td>
                        <td className="p-2.5 align-top whitespace-nowrap">
                          <div className="space-y-1">
                            {renderBandBadge(c.masteryBand, c.masteryBandLabel)}
                            {c.masteryPercent !== null ? (
                              <p className="font-mono-tabular text-[var(--text-muted)]">
                                {c.masteryPercent}% score
                              </p>
                            ) : null}
                          </div>
                        </td>
                        <td className="p-2.5 align-top text-right font-mono-tabular text-[var(--text-primary)]">
                          {c.evidenceCount}
                        </td>
                        <td className="p-2.5 align-top text-right font-mono-tabular text-[var(--text-secondary)] whitespace-nowrap">
                          {c.independentSuccessCount} indep · {c.assistedSuccessCount} assisted
                          {c.incorrectCount > 0 ? ` · ${c.incorrectCount} miss` : ''}
                        </td>
                        <td className="p-2.5 align-top font-mono-tabular text-[var(--text-secondary)] whitespace-nowrap">
                          {c.lastPracticedAt
                            ? new Date(c.lastPracticedAt).toLocaleDateString()
                            : 'Not practiced'}
                        </td>
                        <td className="p-2.5 align-top font-mono-tabular text-[var(--text-secondary)] whitespace-nowrap">
                          {c.nextRecommendedReviewAt
                            ? `${new Date(c.nextRecommendedReviewAt).toLocaleDateString()}${
                                c.isRevisionDue ? ' (Due)' : ''
                              }`
                            : 'Not scheduled'}
                        </td>
                        <td className="p-2.5 align-top">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {c.availableActivities.map((act) => (
                              <button
                                key={act.stageType}
                                type="button"
                                disabled={
                                  isInspectingDifferentProfile ||
                                  !act.isUnlocked ||
                                  !act.isImplemented
                                }
                                title={
                                  isInspectingDifferentProfile
                                    ? 'Switch to this profile to launch activities'
                                    : !act.isUnlocked
                                    ? 'Stage currently locked'
                                    : `Open ${act.label}`
                                }
                                onClick={() =>
                                  onNavigate('level-detail', c.worldId, c.levelId, act.stageType)
                                }
                                className="min-h-[32px] rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-50 cursor-pointer"
                              >
                                {act.label}
                              </button>
                            ))}
                            {!primaryAct ? (
                              <span className="text-[var(--text-muted)]">None</span>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>

      {/* SECTION 4: PERFORMANCE TRENDS */}
      <section id="section-trends" aria-labelledby="heading-trends" className="no-print space-y-4">
        <Card padding="md" className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 id="heading-trends" className="text-lg font-semibold text-[var(--text-primary)]">
                4. Performance Trends (Sample Count n = {trends.totalEvidenceSampleCount} events)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Visual charts paired with accessible data tables. Missing intervals show &ldquo;No
                evidence&rdquo; rather than 0%.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['7d', '30d', 'all'] as EducatorTimeWindow[]).map((win) => (
                <Button
                  key={win}
                  variant={timeWindow === win ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTimeWindow(win)}
                >
                  {win === '7d' ? 'Last 7 Days' : win === '30d' ? 'Last 30 Days' : 'All History'}
                </Button>
              ))}

              <select
                aria-label="Filter performance trends by world"
                value={trendWorldFilter}
                onChange={(e) => setTrendWorldFilter(e.target.value as EducatorWorldFilter)}
                className="min-h-[40px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--text-primary)]"
              >
                <option value="all">All Worlds</option>
                {WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <EducatorCharts trends={trends} />
        </Card>
      </section>

      {/* SECTION 5: LEARNING HISTORY */}
      <section id="section-history" aria-labelledby="heading-history" className="no-print space-y-4">
        <Card padding="md" className="space-y-4">
          <div className="space-y-1 border-b border-[var(--border-subtle)] pb-3">
            <h2 id="heading-history" className="text-lg font-semibold text-[var(--text-primary)]">
              5. Searchable Learning History ({filteredHistory.length} / {allHistory.length})
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Distinguishes independent answers, hint-assisted answers, incorrect submissions,
              worked-solution views, and unfinished paused sessions with zero surveillance metrics.
            </p>
          </div>

          {/* History Filters */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-[var(--text-muted)]">World</span>
              <select
                value={historyWorldFilter}
                onChange={(e) => setHistoryWorldFilter(e.target.value as EducatorWorldFilter)}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="all">All Six Worlds</option>
                {WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-medium text-[var(--text-muted)]">Evidence Category</span>
              <select
                value={historyEvidenceFilter}
                onChange={(e) => setHistoryEvidenceFilter(e.target.value as HistoryEvidenceFilter)}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="all">All Evidence Types</option>
                <option value="independent">Independent Correct Answers</option>
                <option value="assisted">Hint-Assisted Answers</option>
                <option value="incorrect">Incorrect Submissions</option>
                <option value="worked-solution">Worked Solutions Viewed</option>
                <option value="unfinished">Unfinished / Paused Sessions</option>
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-medium text-[var(--text-muted)]">Search History</span>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Activity, stage, concept..."
                  className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-9 pr-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>
            </label>
          </div>

          {filteredHistory.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[var(--border-strong)] p-4 text-xs text-[var(--text-secondary)]">
              No learning history entries match the current filters.
            </p>
          ) : (
            <div className="overflow-x-auto max-h-[480px] overflow-y-auto rounded-lg border border-[var(--border-subtle)]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-[var(--bg-subtle)] text-[var(--text-muted)] border-b border-[var(--border-strong)]">
                  <tr>
                    <th className="p-2.5">Date</th>
                    <th className="p-2.5">World &amp; Stage</th>
                    <th className="p-2.5">Activity</th>
                    <th className="p-2.5">Difficulty</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Concepts</th>
                    <th className="p-2.5">Evidence Breakdown</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {filteredHistory.slice(0, 100).map((item) => (
                    <tr key={item.id}>
                      <td className="p-2.5 align-top font-mono-tabular text-[var(--text-muted)] whitespace-nowrap">
                        {new Date(item.dateIso).toLocaleString()}
                      </td>
                      <td className="p-2.5 align-top">
                        <p className="font-medium text-[var(--text-primary)]">{item.worldName}</p>
                        <p className="text-[var(--text-secondary)]">{item.stageTitle}</p>
                      </td>
                      <td className="p-2.5 align-top font-medium text-[var(--text-primary)]">
                        {item.activityTitle}
                      </td>
                      <td className="p-2.5 align-top capitalize text-[var(--text-secondary)]">
                        {item.difficulty}
                      </td>
                      <td className="p-2.5 align-top whitespace-nowrap">
                        {item.evidenceBreakdown.isUnfinishedSession ? (
                          <span className="inline-flex items-center gap-1 rounded border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 font-medium text-amber-900 dark:text-amber-200">
                            <PauseCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{item.completionStatus}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-medium text-[var(--text-primary)] capitalize">
                            <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{item.completionStatus}</span>
                          </span>
                        )}
                      </td>
                      <td className="p-2.5 align-top text-[var(--text-secondary)] max-w-[200px]">
                        {item.concepts.length > 0
                          ? item.concepts.map((c) => c.displayName).join(', ')
                          : 'General stage skills'}
                      </td>
                      <td className="p-2.5 align-top text-[var(--text-secondary)] space-y-1">
                        <p>{item.evidenceBreakdown.summaryText}</p>
                        <p className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                          Indep: {item.evidenceBreakdown.independentCorrectCount} · Assisted:{' '}
                          {item.evidenceBreakdown.assistedCorrectCount} · Miss:{' '}
                          {item.evidenceBreakdown.incorrectCount} · Worked sol:{' '}
                          {item.evidenceBreakdown.workedSolutionCount}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>

      {/* SECTION 6: REVISION INSIGHTS */}
      <section id="section-revision" aria-labelledby="heading-revision" className="no-print space-y-4">
        <Card padding="md" className="space-y-5">
          <div className="space-y-1 border-b border-[var(--border-subtle)] pb-3">
            <h2 id="heading-revision" className="text-lg font-semibold text-[var(--text-primary)]">
              6. Spaced Revision Insights
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              SM-2 spaced repetition queue status, current intervals, recorded review performance,
              and manageable low-pressure practice shortcuts.
            </p>
          </div>

          {/* Revision KPI Row */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatReadout label="Due for Revision" value={revisionInsights.dueItems.length} />
            <StatReadout label="Upcoming Reviews" value={revisionInsights.upcomingItems.length} />
            <StatReadout
              label="Recently Reviewed"
              value={revisionInsights.revisionPerformanceSummary.reviewedItemsCount}
            />
            <StatReadout
              label="Recorded Revision Accuracy"
              value={
                revisionInsights.revisionPerformanceSummary.revisionAccuracyPercent !== null
                  ? `${revisionInsights.revisionPerformanceSummary.revisionAccuracyPercent}%`
                  : revisionInsights.revisionPerformanceSummary.recentAverageScore !== null
                  ? `${revisionInsights.revisionPerformanceSummary.recentAverageScore}%`
                  : 'No evidence yet'
              }
              detail={`n = ${revisionInsights.revisionPerformanceSummary.revisionEventsCount} revision events`}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Due & Upcoming Reviews */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Due &amp; Upcoming Concept Reviews
              </h3>
              {revisionInsights.dueItems.length === 0 &&
              revisionInsights.upcomingItems.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[var(--border-strong)] p-3 text-xs text-[var(--text-secondary)]">
                  No spaced revision items scheduled yet. Complete unlocked stages to schedule spaced
                  check-ins.
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {[...revisionInsights.dueItems, ...revisionInsights.upcomingItems]
                    .slice(0, 8)
                    .map((entry) => (
                      <li
                        key={entry.item.id}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/35 p-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">
                            {entry.item.topicTitle}{' '}
                            <span
                              className={`ml-1 inline-block rounded px-1.5 py-0.5 text-[11px] font-medium ${
                                entry.isDue
                                  ? 'border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {entry.isDue
                                ? entry.daysOverdue > 0
                                  ? `Due (${entry.daysOverdue}d overdue)`
                                  : 'Due today'
                                : `Due ${entry.item.dueDate.slice(0, 10)}`}
                            </span>
                          </p>
                          <p className="text-[var(--text-secondary)]">{entry.reason}</p>
                        </div>
                        <div className="font-mono-tabular text-[var(--text-muted)] shrink-0 text-right">
                          <p>Interval: {entry.item.intervalDays}d</p>
                          <p>Ease: {entry.item.easeFactor.toFixed(2)}</p>
                        </div>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            {/* Manageable Practice Sessions + Recently Reviewed */}
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Recommended Manageable Sessions
                </h3>
                <div className="space-y-2">
                  {revisionInsights.manageableSessions.map((sess) => (
                    <div
                      key={sess.label}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="font-semibold text-[var(--text-primary)]">
                          {sess.label}{' '}
                          <span className="font-mono-tabular text-[var(--text-muted)]">
                            (~{sess.estimatedMinutes} min)
                          </span>
                        </p>
                        <p className="text-[var(--text-secondary)]">{sess.description}</p>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isInspectingDifferentProfile}
                        onClick={() =>
                          onNavigate(
                            'revision-camp',
                            sess.worldFilter === 'all' ? 'math-mountain' : sess.worldFilter,
                            undefined,
                            undefined,
                            {
                              conceptId: sess.targetConceptId,
                              revisionMode: sess.mode,
                            }
                          )
                        }
                      >
                        <span>Open Revision Camp</span>
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Recently Reviewed Concepts
                </h3>
                {revisionInsights.recentlyReviewed.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    No completed Revision Camp reviews recorded yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] text-xs">
                    {revisionInsights.recentlyReviewed.slice(0, 5).map((r) => (
                      <li
                        key={r.item.id}
                        className="flex items-center justify-between gap-2 px-3 py-2"
                      >
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">{r.conceptName}</p>
                          <p className="text-[var(--text-muted)]">
                            {r.worldName} · Interval {r.item.intervalDays}d
                          </p>
                        </div>
                        <span className="font-mono-tabular text-[var(--text-secondary)]">
                          {r.latestPerformancePercent !== null
                            ? `${r.latestPerformancePercent}% score`
                            : `${r.item.lastMasteryScore}% mastery`}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* SECTION 7: EDUCATIONAL RECOMMENDATIONS */}
      <section
        id="section-recommendations"
        aria-labelledby="heading-recommendations"
        className="no-print space-y-4"
      >
        <Card padding="md" className="space-y-4">
          <div className="space-y-1 border-b border-[var(--border-subtle)] pb-3">
            <h2
              id="heading-recommendations"
              className="text-lg font-semibold text-[var(--text-primary)]"
            >
              7. Evidence-Based Educational Recommendations
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Generated deterministically from stored mastery records, active misconception patterns,
              and stage availability.{' '}
              <strong>
                SummitQuest never infers medical diagnoses, disability severity, intelligence, or
                clinical improvement from game performance.
              </strong>
            </p>
          </div>

          {recommendations.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[var(--border-strong)] p-4 text-xs text-[var(--text-secondary)]">
              No specific recommendations queued yet. Unlocked stages are ready for exploration.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {recommendations.map((rec) => (
                <article
                  key={rec.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/35 p-4 flex flex-col justify-between space-y-3 text-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-[var(--text-primary)]">
                          {rec.conceptName}
                        </p>
                        <p className="text-[var(--text-muted)]">
                          {rec.worldName} · {rec.suggestedActivity}
                        </p>
                      </div>
                      <span className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-medium capitalize text-[var(--text-primary)] shrink-0">
                        {rec.difficulty}
                      </span>
                    </div>

                    <p className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">Evidence reason:</strong>{' '}
                      {rec.reason}
                    </p>

                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-[var(--text-secondary)]">
                      <p className="font-semibold text-[var(--text-primary)] inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Teaching Strategy</span>
                      </p>
                      <p className="mt-0.5">{rec.teachingStrategy}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                    <span className="font-mono-tabular text-[var(--text-muted)]">
                      ~{rec.estimatedMinutes} min
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isInspectingDifferentProfile || !rec.available}
                      onClick={() =>
                        rec.stageType === 'revision-camp'
                          ? onNavigate('revision-camp', rec.worldId, undefined, undefined, {
                              conceptId: rec.conceptId,
                              revisionMode: rec.revisionMode,
                            })
                          : onNavigate('level-detail', rec.worldId, rec.levelId, rec.stageType)
                      }
                    >
                      <span>{rec.available ? 'Open Activity' : 'Stage Locked'}</span>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Card>
      </section>

      {/* SECTION 8: REPORTS AND EXPORT */}
      <section id="section-reports" aria-labelledby="heading-reports" className="space-y-4">
        <Card padding="md" className="no-print space-y-4">
          <div className="space-y-1 border-b border-[var(--border-subtle)] pb-3">
            <h2 id="heading-reports" className="text-lg font-semibold text-[var(--text-primary)]">
              8. Reports &amp; Local Exports
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Print a structured Student Progress Report using your browser&apos;s print/PDF dialog,
              or download formula-safe RFC-4180 CSV tables and full v3 JSON workspace backups
              locally.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary" size="sm" onClick={handlePrintReport}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print Progress Report</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportHistoryCsv}>
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Activity History CSV</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportMasteryCsv}>
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Concept Mastery CSV</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportWorldsCsv}>
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>World Progress CSV</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportRevisionsCsv}>
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Revision Queue CSV</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportJsonBackup}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export Student JSON</span>
            </Button>
          </div>
        </Card>

        {/* Printable Student Progress Report (always visible as preview in Section 8 AND printed cleanly on paper/PDF) */}
        <PrintableStudentReport report={printableReport} />
      </section>
    </div>
  );
};
