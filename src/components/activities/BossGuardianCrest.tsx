import React from 'react';
import { BossEncounterMeta } from '../../types';

export interface BossGuardianCrestProps {
  crestKind: BossEncounterMeta['crestKind'];
  bossName: string;
}

export const BossGuardianCrest: React.FC<BossGuardianCrestProps> = ({
  crestKind,
  bossName,
}) => {
  return (
    <svg
      viewBox="0 0 88 88"
      className="h-18 w-18 shrink-0"
      role="img"
      aria-label={`${bossName} guardian emblem`}
    >
      {/* Outer Shield Ring */}
      <polygon
        points="44,4 78,24 78,64 44,84 10,64 10,24"
        fill="var(--accent-soft)"
        stroke="var(--accent-primary)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle
        cx="44"
        cy="44"
        r="28"
        fill="var(--bg-surface)"
        stroke="var(--accent-gold)"
        strokeWidth="1.75"
        strokeDasharray="4 2.5"
      />

      {crestKind === 'angles' ? (
        <path
          d="M25 56 L63 56 M25 56 L51 25 M37 56 A13 13 0 0 0 34 45"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      ) : crestKind === 'triangle' || crestKind === 'compass' ? (
        <>
          <polygon
            points="44,21 63,58 25,58"
            fill="var(--accent-soft)"
            stroke="var(--accent-primary)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="46" r="3" fill="var(--accent-gold)" />
        </>
      ) : crestKind === 'prism' || crestKind === 'scale' ? (
        <>
          <polygon points="44,20 62,59 26,59" fill="none" stroke="var(--accent-primary)" strokeWidth="2.4" />
          <polygon points="44,32 54,54 34,54" fill="var(--accent-soft)" stroke="var(--accent-gold)" strokeWidth="2" />
        </>
      ) : crestKind === 'pythagoras' ? (
        <>
          <polygon points="27,57 60,57 27,26" fill="var(--accent-soft)" stroke="var(--accent-primary)" strokeWidth="2.5" />
          <rect x="27" y="47" width="10" height="10" fill="var(--bg-surface)" stroke="var(--accent-gold)" strokeWidth="2" />
        </>
      ) : crestKind === 'quad' ? (
        <polygon
          points="30,27 62,27 54,59 22,59"
          fill="var(--accent-soft)"
          stroke="var(--accent-primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ) : crestKind === 'proof' ? (
        <>
          <rect x="25" y="23" width="38" height="42" rx="4" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2.3" />
          <line x1="44" y1="23" x2="44" y2="65" stroke="var(--accent-primary)" strokeWidth="2" />
          <line x1="29" y1="35" x2="59" y2="35" stroke="var(--accent-gold)" strokeWidth="2" />
        </>
      ) : (
        <>
          <polygon points="44,18 66,60 22,60" fill="var(--accent-soft)" stroke="var(--accent-primary)" strokeWidth="2.5" />
          <circle cx="44" cy="45" r="8" fill="var(--bg-surface)" stroke="var(--accent-gold)" strokeWidth="2.2" />
          <path d="M44 12 L46 16 L42 16 Z" fill="var(--accent-gold)" />
        </>
      )}
    </svg>
  );
};
