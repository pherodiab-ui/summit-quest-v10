import React from 'react';
import type { PrintableStudentReportData } from '../../algorithms/educatorAnalytics';

export interface PrintableStudentReportProps {
  report: PrintableStudentReportData;
}

export const PrintableStudentReport: React.FC<PrintableStudentReportProps> = ({ report }) => {
  return (
    <article
      id="printable-student-report"
      aria-label={`Printable Student Progress Report for ${report.studentNickname}`}
      className="print-report-surface rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 space-y-6 text-sm"
    >
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] pb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            SummitQuest · Printable Student Progress Report
          </p>
          <h3 className="text-xl font-bold text-[var(--text-primary)]">
            {report.studentNickname} (Grade {report.gradeLevel})
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Reporting Period: <span className="font-medium">{report.reportingPeriodLabel}</span>
          </p>
        </div>
        <div className="text-xs text-[var(--text-muted)] font-mono-tabular">
          Generated: {new Date(report.generatedAtIso).toLocaleDateString()}
        </div>
      </div>

      {/* Non-diagnostic scope disclaimer */}
      <div className="print-avoid-break rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
        {report.nonDiagnosticNotice}
      </div>

      {/* Independent vs Assisted Summary */}
      <section className="print-avoid-break space-y-2">
        <h4 className="font-semibold text-[var(--text-primary)]">
          1. Learning Evidence &amp; Independent vs. Assisted Performance
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 text-xs">
          <div className="rounded-lg border border-[var(--border-subtle)] p-3">
            <p className="text-[var(--text-muted)]">Completed Activities</p>
            <p className="font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">
              {report.overview.completedActivitiesCount}
            </p>
            <p className="text-[var(--text-secondary)]">
              {report.overview.completedStagesCount} / {report.overview.totalStagesCount} curriculum
              stages
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] p-3">
            <p className="text-[var(--text-muted)]">Concepts Assessed</p>
            <p className="font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">
              {report.overview.conceptsPracticedCount} / {report.overview.totalConceptsCount}
            </p>
            <p className="text-[var(--text-secondary)]">
              {report.overview.conceptsMasteredCount} mastered · {report.unassessedConceptsCount}{' '}
              unassessed
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] p-3">
            <p className="text-[var(--text-muted)]">Independent Accuracy</p>
            <p className="font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">
              {report.overview.independentAccuracy.accuracyPercent !== null
                ? `${report.overview.independentAccuracy.accuracyPercent}%`
                : 'No evidence'}
            </p>
            <p className="text-[var(--text-secondary)]">
              {report.overview.independentAccuracy.denominatorLabel}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] p-3">
            <p className="text-[var(--text-muted)]">Assisted Practice</p>
            <p className="font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">
              {report.overview.assistedAccuracy.accuracyPercent !== null
                ? `${report.overview.assistedAccuracy.accuracyPercent}%`
                : 'No evidence'}
            </p>
            <p className="text-[var(--text-secondary)]">
              {report.overview.assistedAccuracy.denominatorLabel}
            </p>
          </div>
        </div>
      </section>

      {/* World Progress Table */}
      <section className="print-avoid-break space-y-2">
        <h4 className="font-semibold text-[var(--text-primary)]">
          2. Curriculum &amp; Concept Progress Across All Six Worlds
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-strong)] text-[var(--text-muted)]">
                <th className="py-1.5 pr-3">World</th>
                <th className="py-1.5 pr-3">Domain</th>
                <th className="py-1.5 pr-3 text-right">Stages</th>
                <th className="py-1.5 pr-3 text-right">Curriculum %</th>
                <th className="py-1.5 text-right">Concept Mastery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {report.worldProgress.map((w) => (
                <tr key={w.worldId}>
                  <td className="py-1.5 pr-3 font-medium text-[var(--text-primary)]">{w.worldName}</td>
                  <td className="py-1.5 pr-3 text-[var(--text-secondary)]">{w.focusDomain}</td>
                  <td className="py-1.5 pr-3 text-right font-mono-tabular text-[var(--text-secondary)]">
                    {w.completedStages}/{w.totalStages} ({w.availableStages} unlocked)
                  </td>
                  <td className="py-1.5 pr-3 text-right font-mono-tabular text-[var(--text-primary)]">
                    {w.curriculumCompletionPercent}%
                  </td>
                  <td className="py-1.5 text-right font-mono-tabular text-[var(--text-secondary)]">
                    {w.masteredConceptsCount} mastered / {w.practicedConceptsCount} practiced (
                    {w.totalConceptsCount} total)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Strengths & Practice Needs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="print-avoid-break space-y-2">
          <h4 className="font-semibold text-[var(--text-primary)]">3. Demonstrated Strengths</h4>
          {report.demonstratedStrengths.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              No concepts have reached Proficient or Mastered evidence yet. Strengths appear as
              independent evidence accumulates.
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs">
              {report.demonstratedStrengths.slice(0, 8).map((c) => (
                <li
                  key={c.conceptId}
                  className="flex items-center justify-between gap-2 rounded border border-[var(--border-subtle)] px-2.5 py-1.5"
                >
                  <span>
                    <strong className="text-[var(--text-primary)]">{c.displayName}</strong>{' '}
                    <span className="text-[var(--text-muted)]">({c.worldName})</span>
                  </span>
                  <span className="font-mono-tabular text-[var(--text-primary)] shrink-0">
                    {c.masteryBandLabel} · {c.masteryPercent ?? 0}% (n={c.evidenceCount})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="print-avoid-break space-y-2">
          <h4 className="font-semibold text-[var(--text-primary)]">
            4. Concepts Requiring Further Practice
          </h4>
          {report.conceptsRequiringPractice.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              No practiced concepts are currently flagged in Needs Practice or Developing bands (
              {report.unassessedConceptsCount} concepts remain unassessed).
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs">
              {report.conceptsRequiringPractice.slice(0, 8).map((c) => (
                <li
                  key={c.conceptId}
                  className="flex items-center justify-between gap-2 rounded border border-[var(--border-subtle)] px-2.5 py-1.5"
                >
                  <span>
                    <strong className="text-[var(--text-primary)]">{c.displayName}</strong>{' '}
                    <span className="text-[var(--text-muted)]">({c.worldName})</span>
                  </span>
                  <span className="font-mono-tabular text-[var(--text-secondary)] shrink-0">
                    {c.masteryBandLabel} · {c.masteryPercent ?? 0}% (n={c.evidenceCount})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Revision Recommendations & Suggested Next Steps */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="print-avoid-break space-y-2">
          <h4 className="font-semibold text-[var(--text-primary)]">5. Revision Recommendations</h4>
          {report.revisionRecommendations.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              No spaced revision items currently queued.
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs">
              {report.revisionRecommendations.slice(0, 6).map((rev) => (
                <li
                  key={rev.item.id}
                  className="rounded border border-[var(--border-subtle)] px-2.5 py-1.5"
                >
                  <p className="font-medium text-[var(--text-primary)]">
                    {rev.item.topicTitle}{' '}
                    <span className="font-mono-tabular text-[var(--text-muted)]">
                      ({rev.isDue ? 'Due now' : `Due ${rev.item.dueDate.slice(0, 10)}`} ·{' '}
                      {rev.item.intervalDays}d interval)
                    </span>
                  </p>
                  <p className="text-[var(--text-secondary)]">{rev.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="print-avoid-break space-y-2">
          <h4 className="font-semibold text-[var(--text-primary)]">
            6. Suggested Educational Next Steps
          </h4>
          {report.suggestedNextSteps.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              Continue exploring unlocked curriculum stages at a comfortable pace.
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs">
              {report.suggestedNextSteps.slice(0, 5).map((step) => (
                <li
                  key={step.id}
                  className="rounded border border-[var(--border-subtle)] px-2.5 py-1.5 space-y-0.5"
                >
                  <p className="font-medium text-[var(--text-primary)]">
                    {step.conceptName} · {step.suggestedActivity} ({step.difficulty})
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    <span className="font-medium">Teaching strategy:</span> {step.teachingStrategy}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Current Accessibility Preferences */}
      <section className="print-avoid-break space-y-2">
        <h4 className="font-semibold text-[var(--text-primary)]">
          7. Current Accessibility &amp; Sensory Preferences
        </h4>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
          {report.accessibilityPreferences.map((pref) => (
            <div
              key={pref.label}
              className="rounded border border-[var(--border-subtle)] px-2.5 py-1.5"
            >
              <p className="text-[var(--text-muted)]">{pref.label}</p>
              <p className="font-medium text-[var(--text-primary)] capitalize">{pref.value}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
};
