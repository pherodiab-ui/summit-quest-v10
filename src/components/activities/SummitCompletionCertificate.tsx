import React from 'react';
import { Award, CheckCircle2, Printer, Sparkles } from 'lucide-react';
import { SkillMasteryRecord } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { SummitLogo } from '../ui/SummitLogo';

export interface SummitCompletionCertificateProps {
  studentNickname: string;
  completionDateIso: string;
  scorePercent: number;
  skillMastery: SkillMasteryRecord[];
  onReturnToWorldMap: () => void;
}

export const SummitCompletionCertificate: React.FC<SummitCompletionCertificateProps> = ({
  studentNickname,
  completionDateIso,
  scorePercent,
  skillMastery,
  onReturnToWorldMap,
}) => {
  const mastered = skillMastery.filter((s) => s.masteryPercent >= 80);
  const reviewList = skillMastery.filter((s) => s.practiceCount > 0 && s.masteryPercent < 80);
  const formattedDate = new Date(completionDateIso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Card
      padding="lg"
      className="border-2 border-amber-400/70 dark:border-amber-600/60 bg-gradient-to-br from-amber-50/60 via-[var(--bg-surface)] to-emerald-50/50 dark:from-amber-950/20 dark:via-[var(--bg-surface)] dark:to-emerald-950/20 space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <SummitLogo size="lg" className="mt-0.5" />
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>In-Game Learning Achievement Certificate · Math Mountain Summit</span>
            </p>
            <h3 className="text-2xl font-bold text-[var(--text-primary)]">
              Certificate of Grade 8 Geometry Mastery
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Presented to <strong className="text-[var(--text-primary)]">{studentNickname}</strong> on{' '}
              <strong className="text-[var(--text-primary)]">{formattedDate}</strong>
            </p>
          </div>
        </div>

        <svg viewBox="0 0 90 90" className="h-20 w-20 shrink-0" role="img" aria-label="Math Mountain Summit Badge">
          <circle cx="45" cy="45" r="40" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
          <polygon points="45,16 70,62 20,62" fill="#0f766e" opacity="0.9" />
          <polygon points="45,16 53,33 37,33" fill="#ffffff" />
          <text x="45" y="76" textAnchor="middle" fontSize="9" fontWeight="700" fill="#92400e">
            SUMMIT 12/12
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            Demonstrated Strengths ({mastered.length})
          </p>
          {mastered.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              Summit Score: {scorePercent}% across all 6 Grade 8 Geometry chapters.
            </p>
          ) : (
            <ul className="space-y-1 text-xs text-[var(--text-primary)]">
              {mastered.slice(0, 8).map((s) => (
                <li key={s.skillId} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>{s.skillName}</span>
                  </span>
                  <span className="font-mono-tabular font-semibold">{s.masteryPercent}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
            Optional Review Focus ({reviewList.length})
          </p>
          {reviewList.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              All practiced concepts currently sit at 80%+ mastery—great consistency!
            </p>
          ) : (
            <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
              {reviewList.slice(0, 8).map((s) => (
                <li key={s.skillId} className="flex items-center justify-between gap-2">
                  <span>{s.skillName}</span>
                  <span className="font-mono-tabular font-semibold">{s.masteryPercent}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="text-xs text-[var(--text-muted)]">
        Note: This is an in-game SummitQuest achievement record celebrating completion of the Math Mountain Grade 8 curriculum—not an accredited school diploma.
      </p>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Button variant="secondary" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Print Certificate</span>
        </Button>
        <Button variant="primary" size="sm" onClick={onReturnToWorldMap}>
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Return to Math Mountain Summit Map</span>
        </Button>
      </div>
    </Card>
  );
};
