import React from 'react';
import type { PerformanceTrendsSummary } from '../../algorithms/educatorAnalytics';

export interface EducatorChartsProps {
  trends: PerformanceTrendsSummary;
}

function formatShortDate(dateKey: string): string {
  // dateKey is YYYY-MM-DD
  if (dateKey.length >= 10) {
    return dateKey.slice(5); // MM-DD
  }
  return dateKey;
}

export const EducatorCharts: React.FC<EducatorChartsProps> = ({ trends }) => {
  const {
    completedActivitiesSeries,
    independentAccuracySeries,
    assistedOutcomesSeries,
    revisionPerformance,
    difficultyProgression,
    worldParticipation,
    historicalMasteryChanges,
    denominators,
  } = trends;

  const recentCompleted = completedActivitiesSeries.slice(-12);
  const maxCompletedCount = Math.max(1, ...recentCompleted.map((d) => d.count));

  // Merge dates for paired independent & assisted outcome summary
  const accuracyDates = Array.from(
    new Set([
      ...independentAccuracySeries.map((d) => d.date),
      ...assistedOutcomesSeries.map((d) => d.date),
    ])
  )
    .sort((a, b) => a.localeCompare(b))
    .slice(-10);

  const indepByDate = new Map(independentAccuracySeries.map((d) => [d.date, d]));
  const assistedByDate = new Map(assistedOutcomesSeries.map((d) => [d.date, d]));

  const maxParticipation = Math.max(
    1,
    ...worldParticipation.map((w) => Math.max(w.completedActivities, w.evidenceEvents))
  );

  return (
    <div className="space-y-6">
      {/* Row 1: Completed Activities Over Time + Revision Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Completed Activities Over Time
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Recorded completions grouped by UTC calendar date (n ={' '}
                {completedActivitiesSeries.reduce((s, d) => s + d.count, 0)} activities)
              </p>
            </div>
          </div>

          {recentCompleted.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 text-xs text-[var(--text-secondary)]">
              No completed activities recorded in this reporting window. Missing intervals are not
              plotted as zero activity outside recorded dates.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <svg
                  role="img"
                  aria-label={`Bar chart of completed activities across ${recentCompleted.length} active dates, totaling ${recentCompleted.reduce(
                    (s, d) => s + d.count,
                    0
                  )} activities.`}
                  viewBox="0 0 560 150"
                  className="w-full min-w-[360px] h-36"
                >
                  <line
                    x1="36"
                    y1="118"
                    x2="544"
                    y2="118"
                    stroke="currentColor"
                    className="text-[var(--border-strong)]"
                    strokeWidth="1"
                  />
                  {recentCompleted.map((point, idx) => {
                    const slotWidth = 500 / recentCompleted.length;
                    const barW = Math.min(34, Math.max(12, slotWidth * 0.6));
                    const x = 40 + idx * slotWidth + (slotWidth - barW) / 2;
                    const barH = Math.max(6, Math.round((point.count / maxCompletedCount) * 86));
                    const y = 118 - barH;
                    return (
                      <g key={point.date}>
                        <rect
                          x={x}
                          y={y}
                          width={barW}
                          height={barH}
                          rx="3"
                          className="fill-[var(--accent-primary)]"
                        />
                        <text
                          x={x + barW / 2}
                          y={y - 5}
                          textAnchor="middle"
                          fontSize="10"
                          className="fill-[var(--text-primary)] font-mono-tabular"
                        >
                          {point.count}
                        </text>
                        <text
                          x={x + barW / 2}
                          y="134"
                          textAnchor="middle"
                          fontSize="9"
                          className="fill-[var(--text-muted)] font-mono-tabular"
                        >
                          {formatShortDate(point.date)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                      <th className="py-1.5 pr-3">Date</th>
                      <th className="py-1.5 text-right">Completed Activities</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {recentCompleted.map((point) => (
                      <tr key={point.date}>
                        <td className="py-1.5 pr-3 font-mono-tabular text-[var(--text-primary)]">
                          {point.date}
                        </td>
                        <td className="py-1.5 text-right font-mono-tabular text-[var(--text-secondary)]">
                          {point.count}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Revision Performance Summary Card */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-4 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Revision Camp Performance
            </h3>
            <p className="text-xs text-[var(--text-muted)]">{denominators.revision}</p>
            <div className="pt-2">
              <p className="font-mono-tabular text-3xl font-semibold text-[var(--text-primary)]">
                {revisionPerformance.averagePercent !== null
                  ? `${revisionPerformance.averagePercent}%`
                  : 'No evidence'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {revisionPerformance.denominatorLabel}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
            <div>
              <dt className="text-[var(--text-muted)]">Sample Count</dt>
              <dd className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                {revisionPerformance.sampleCount}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Item Accuracy</dt>
              <dd className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                {revisionPerformance.eventAccuracyPercent !== null
                  ? `${revisionPerformance.eventCorrect} / ${revisionPerformance.eventTotal} (${revisionPerformance.eventAccuracyPercent}%)`
                  : 'No item events'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Row 2: Independent Accuracy & Assisted Practice Outcomes */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-4 space-y-3">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Independent Answer Accuracy vs. Assisted Practice Outcomes
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            {denominators.independent} {denominators.assisted}
          </p>
        </div>

        {accuracyDates.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 text-xs text-[var(--text-secondary)]">
            No question-level independent or assisted evidence events recorded in this filter
            window. Unassessed dates are never treated as 0% accuracy.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-[var(--accent-primary)] inline-block" />
                Independent Accuracy (%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-amber-500 inline-block" />
                Hint-Assisted Success (%)
              </span>
            </div>

            <div className="overflow-x-auto">
              <svg
                role="img"
                aria-label={`Grouped bar chart comparing independent answer accuracy and hint-assisted outcomes across ${accuracyDates.length} recorded dates.`}
                viewBox="0 0 600 165"
                className="w-full min-w-[380px] h-40"
              >
                <line
                  x1="36"
                  y1="130"
                  x2="584"
                  y2="130"
                  stroke="currentColor"
                  className="text-[var(--border-strong)]"
                  strokeWidth="1"
                />
                <text x="6" y="34" fontSize="9" className="fill-[var(--text-muted)] font-mono-tabular">
                  100%
                </text>
                <text x="12" y="82" fontSize="9" className="fill-[var(--text-muted)] font-mono-tabular">
                  50%
                </text>
                <text x="18" y="132" fontSize="9" className="fill-[var(--text-muted)] font-mono-tabular">
                  0%
                </text>

                {accuracyDates.map((dateKey, idx) => {
                  const slotW = 540 / accuracyDates.length;
                  const baseX = 40 + idx * slotW + slotW / 2;
                  const indep = indepByDate.get(dateKey);
                  const assisted = assistedByDate.get(dateKey);
                  const indepPct = indep?.accuracyPercent ?? null;
                  const assistedPct = assisted?.accuracyPercent ?? null;

                  return (
                    <g key={dateKey}>
                      {indepPct !== null ? (
                        <>
                          <rect
                            x={baseX - 14}
                            y={130 - Math.max(4, Math.round((indepPct / 100) * 100))}
                            width={12}
                            height={Math.max(4, Math.round((indepPct / 100) * 100))}
                            rx="2"
                            className="fill-[var(--accent-primary)]"
                          />
                          <text
                            x={baseX - 8}
                            y={130 - Math.max(4, Math.round((indepPct / 100) * 100)) - 4}
                            textAnchor="middle"
                            fontSize="8.5"
                            className="fill-[var(--text-primary)] font-mono-tabular"
                          >
                            {indepPct}%
                          </text>
                        </>
                      ) : null}

                      {assistedPct !== null ? (
                        <>
                          <rect
                            x={baseX + 2}
                            y={130 - Math.max(4, Math.round((assistedPct / 100) * 100))}
                            width={12}
                            height={Math.max(4, Math.round((assistedPct / 100) * 100))}
                            rx="2"
                            fill="#d97706"
                          />
                          <text
                            x={baseX + 8}
                            y={130 - Math.max(4, Math.round((assistedPct / 100) * 100)) - 4}
                            textAnchor="middle"
                            fontSize="8.5"
                            className="fill-[var(--text-primary)] font-mono-tabular"
                          >
                            {assistedPct}%
                          </text>
                        </>
                      ) : null}

                      <text
                        x={baseX}
                        y="148"
                        textAnchor="middle"
                        fontSize="9"
                        className="fill-[var(--text-muted)] font-mono-tabular"
                      >
                        {formatShortDate(dateKey)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <th className="py-1.5 pr-3">Date</th>
                    <th className="py-1.5 pr-3 text-right">Independent (correct / n)</th>
                    <th className="py-1.5 pr-3 text-right">Hint-Assisted (correct / n)</th>
                    <th className="py-1.5 text-right">Worked Solutions Viewed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {accuracyDates.map((dateKey) => {
                    const indep = indepByDate.get(dateKey);
                    const assisted = assistedByDate.get(dateKey);
                    return (
                      <tr key={dateKey}>
                        <td className="py-1.5 pr-3 font-mono-tabular text-[var(--text-primary)]">
                          {dateKey}
                        </td>
                        <td className="py-1.5 pr-3 text-right font-mono-tabular text-[var(--text-secondary)]">
                          {indep && indep.total > 0
                            ? `${indep.accuracyPercent}% (${indep.correct}/${indep.total})`
                            : 'No unassisted events'}
                        </td>
                        <td className="py-1.5 pr-3 text-right font-mono-tabular text-[var(--text-secondary)]">
                          {assisted && assisted.assistedTotal > 0
                            ? `${assisted.accuracyPercent}% (${assisted.assistedCorrect}/${assisted.assistedTotal})`
                            : 'No hint-assisted events'}
                        </td>
                        <td className="py-1.5 text-right font-mono-tabular text-[var(--text-secondary)]">
                          {assisted?.workedSolutionCount ?? 0}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Row 3: Difficulty Progression & World-Specific Participation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Difficulty Progression */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-4 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Difficulty Tier Progression
            </h3>
            <p className="text-xs text-[var(--text-muted)]">{denominators.difficulty}</p>
          </div>

          <div className="space-y-3">
            {difficultyProgression.map((tierRow) => {
              const barPct = tierRow.independentAccuracyPercent ?? tierRow.overallAccuracyPercent ?? 0;
              const hasEvidence =
                tierRow.independentAccuracyPercent !== null || tierRow.overallAccuracyPercent !== null;
              return (
                <div key={tierRow.tier} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium capitalize text-[var(--text-primary)]">
                      {tierRow.tier} (n = {tierRow.sampleCount})
                    </span>
                    <span className="font-mono-tabular text-[var(--text-secondary)]">
                      {tierRow.independentAccuracyPercent !== null
                        ? `${tierRow.independentAccuracyPercent}% indep. (n=${tierRow.independentSampleCount})`
                        : hasEvidence
                        ? `${tierRow.overallAccuracyPercent}% assisted/overall`
                        : 'No evidence yet'}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${tierRow.tier} independent accuracy`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={hasEvidence ? barPct : 0}
                    className="h-2.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
                  >
                    {hasEvidence ? (
                      <div
                        className="h-full bg-[var(--accent-primary)]"
                        style={{ width: `${barPct}%` }}
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* World-Specific Participation */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-4 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              World-Specific Participation
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Completed activities and recorded item-level evidence per educational world.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-1.5 pr-3">World</th>
                  <th className="py-1.5 pr-3 text-right">Activities</th>
                  <th className="py-1.5 pr-3 text-right">Events</th>
                  <th className="py-1.5 text-right">Indep. Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {worldParticipation.map((w) => {
                  const pctBar = Math.round(
                    (Math.max(w.completedActivities, w.evidenceEvents) / maxParticipation) * 100
                  );
                  return (
                    <tr key={w.worldId}>
                      <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">
                        <div className="space-y-1">
                          <span>{w.worldName}</span>
                          <div className="h-1.5 w-28 rounded-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden">
                            <div
                              className="h-full bg-[var(--accent-primary)]"
                              style={{
                                width:
                                  w.completedActivities + w.evidenceEvents > 0 ? `${pctBar}%` : '0%',
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-2 pr-3 text-right font-mono-tabular text-[var(--text-secondary)]">
                        {w.completedActivities}
                      </td>
                      <td className="py-2 pr-3 text-right font-mono-tabular text-[var(--text-secondary)]">
                        {w.evidenceEvents}
                      </td>
                      <td className="py-2 text-right font-mono-tabular text-[var(--text-secondary)]">
                        {w.independentAccuracyPercent !== null
                          ? `${w.independentAccuracyPercent}% (n=${w.independentTotal})`
                          : 'No evidence'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Row 4: Historical Mastery Changes (Only where actual evidence exists) */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-4 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Historical Concept Mastery Changes
          </h3>
          <p className="text-xs text-[var(--text-muted)]">{denominators.historicalMastery}</p>
        </div>

        {historicalMasteryChanges.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 text-xs text-[var(--text-secondary)]">
            No dated question-level concept mastery trajectories exist in this filter window yet.
            SummitQuest never fabricates historical mastery curves from missing evidence.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-1.5 pr-3">Concept</th>
                  <th className="py-1.5 pr-3 text-right">Evidence Events</th>
                  <th className="py-1.5 pr-3 text-right">Initial Accuracy</th>
                  <th className="py-1.5 pr-3 text-right">Latest Mastery</th>
                  <th className="py-1.5 pr-3 text-right">Net Change</th>
                  <th className="py-1.5">Recorded Checkpoints</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {historicalMasteryChanges.slice(0, 12).map((row) => (
                  <tr key={row.conceptId}>
                    <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">
                      {row.conceptName}
                    </td>
                    <td className="py-2 pr-3 text-right font-mono-tabular text-[var(--text-secondary)]">
                      {row.eventCount}
                    </td>
                    <td className="py-2 pr-3 text-right font-mono-tabular text-[var(--text-secondary)]">
                      {row.initialAccuracyPercent}%
                    </td>
                    <td className="py-2 pr-3 text-right font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {row.latestMasteryPercent}%
                    </td>
                    <td className="py-2 pr-3 text-right font-mono-tabular text-[var(--text-secondary)]">
                      {row.deltaFromInitial > 0
                        ? `+${row.deltaFromInitial} pts`
                        : `${row.deltaFromInitial} pts`}
                    </td>
                    <td className="py-2 font-mono-tabular text-[var(--text-muted)]">
                      {row.points
                        .slice(-4)
                        .map((p) => `${formatShortDate(p.date)}: ${p.cumulativeAccuracyPercent}% (n=${p.sampleCount})`)
                        .join(' · ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
