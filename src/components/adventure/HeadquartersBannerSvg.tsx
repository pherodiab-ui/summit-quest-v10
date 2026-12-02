import React from 'react';

export interface HeadquartersBannerSvgProps {
  completedStages: number;
  totalStages: number;
  calmFocusMode?: boolean;
}

export const HeadquartersBannerSvg: React.FC<HeadquartersBannerSvgProps> = ({
  completedStages,
  totalStages,
  calmFocusMode = false,
}) => {
  const ratio = totalStages > 0 ? Math.min(1, Math.max(0, completedStages / totalStages)) : 0;
  const percent = Math.round(ratio * 100);
  const beaconX = 152 + Math.round(ratio * 268);
  const beaconY = 205 - Math.round(ratio * 124);

  return (
    <div className="relative h-full min-h-[240px] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] shadow-2xs">
      <svg
        viewBox="0 0 560 280"
        role="img"
        aria-label="SummitQuest adventure headquarters scenic alpine expedition outpost overlooking mountain ridges"
        className="h-full w-full object-cover"
      >
        <defs>
          <linearGradient id="hq-sky" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="var(--accent-soft)" stopOpacity="0.95" />
            <stop offset="60%" stopColor="var(--bg-surface)" stopOpacity="0.92" />
            <stop offset="100%" stopColor="var(--bg-subtle)" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="hq-ridge-far" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--world-sound)" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="hq-ridge-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="hq-ridge-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.52" />
            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Alpine Sky */}
        <rect x="0" y="0" width="560" height="280" fill="url(#hq-sky)" />

        {/* Subtle geometric survey coordinates */}
        {!calmFocusMode ? (
          <g stroke="var(--border-subtle)" strokeWidth="1" opacity="0.5">
            <line x1="0" y1="68" x2="560" y2="68" />
            <line x1="0" y1="136" x2="560" y2="136" />
            <line x1="140" y1="0" x2="140" y2="280" />
            <line x1="280" y1="0" x2="280" y2="280" />
            <line x1="420" y1="0" x2="420" y2="280" />
          </g>
        ) : null}

        {/* Warm Sun / Horizon Halo behind Summit */}
        {!calmFocusMode ? (
          <g transform="translate(432, 66)">
            <circle cx="0" cy="0" r="52" fill="var(--accent-gold)" fillOpacity="0.12" />
            <circle cx="0" cy="0" r="30" fill="var(--accent-gold)" fillOpacity="0.16" />
          </g>
        ) : null}

        {/* Cartographic Compass Rose */}
        <g transform="translate(76, 68)" opacity={calmFocusMode ? 0.5 : 0.88}>
          <circle
            cx="0"
            cy="0"
            r="32"
            fill="var(--bg-surface)"
            fillOpacity="0.82"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
          <circle
            cx="0"
            cy="0"
            r="22"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <polygon points="0,-26 5.5,-5.5 0,-10 -5.5,-5.5" fill="var(--accent-primary)" />
          <polygon points="0,26 5.5,5.5 0,10 -5.5,5.5" fill="var(--border-strong)" />
          <polygon points="26,0 5.5,5.5 10,0 5.5,-5.5" fill="var(--border-strong)" />
          <polygon points="-26,0 -5.5,5.5 -10,0 -5.5,-5.5" fill="var(--border-strong)" />
          <circle cx="0" cy="0" r="2.8" fill="var(--accent-gold)" />
        </g>

        {/* Distant mountain range */}
        <path
          d="M0 218 L82 146 L165 186 L252 112 L338 164 L415 104 L495 152 L560 128 L560 280 L0 280 Z"
          fill="url(#hq-ridge-far)"
        />

        {/* Mid-ground pine foothills */}
        <path
          d="M0 236 L112 192 L205 224 L305 174 L390 212 L560 220 L560 280 L0 280 Z"
          fill="url(#hq-ridge-mid)"
        />

        {/* Math Mountain Hero Peak */}
        <path
          d="M148 256 L264 152 L344 190 L432 64 L538 256 Z"
          fill="url(#hq-ridge-front)"
          stroke="var(--accent-primary)"
          strokeWidth="2"
        />
        {/* Snow / highlight ridge cap */}
        <path
          d="M432 64 L396 116 L418 110 L432 126 L450 108 L466 116 Z"
          fill="var(--bg-surface)"
          fillOpacity="0.88"
        />

        {/* Right-triangle survey altitude marker */}
        <line
          x1="432"
          y1="64"
          x2="432"
          y2="240"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <rect
          x="419"
          y="227"
          width="13"
          height="13"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.4"
        />

        {/* Winding expedition trail path */}
        <path
          d="M72 242 C145 228, 198 196, 264 182 C328 168, 366 130, 432 68"
          fill="none"
          stroke="var(--bg-surface)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M72 242 C145 228, 198 196, 264 182 C328 168, 366 130, 432 68"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2.5"
          strokeDasharray="7 5"
          strokeLinecap="round"
        />

        {/* Trail milestone cairns */}
        <circle cx="152" cy="215" r="4.5" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2" />
        <circle cx="264" cy="182" r="4.5" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2" />
        <circle cx="352" cy="144" r="4.5" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="2" />

        {/* Basecamp Outpost Cabin & Expedition Lantern */}
        <g transform="translate(50, 204)">
          <rect
            x="0"
            y="14"
            width="48"
            height="30"
            rx="4"
            fill="var(--bg-surface)"
            stroke="var(--border-strong)"
            strokeWidth="2"
          />
          <polygon
            points="-5,16 24,-5 53,16"
            fill="var(--accent-primary)"
            stroke="var(--bg-surface)"
            strokeWidth="1.5"
          />
          <rect x="18" y="24" width="12" height="20" rx="2" fill="var(--accent-gold)" fillOpacity="0.72" />
          <circle cx="39" cy="26" r="3.5" fill="var(--accent-gold)" />
        </g>

        {/* Evergreen silhouettes near camp */}
        {!calmFocusMode ? (
          <g fill="var(--world-word)" fillOpacity="0.48">
            <polygon points="115,244 124,218 133,244" />
            <polygon points="129,246 136,226 143,246" />
          </g>
        ) : null}

        {/* Summit Beacon Pennant */}
        <g transform="translate(432, 64)">
          <line x1="0" y1="0" x2="0" y2="-30" stroke="var(--text-primary)" strokeWidth="2.2" />
          <polygon points="1,-30 26,-22 1,-14" fill="var(--accent-gold)" />
        </g>

        {/* Live Expedition Marker */}
        <g transform={`translate(${beaconX}, ${beaconY})`}>
          <circle cx="0" cy="0" r="11" fill="var(--accent-gold)" fillOpacity="0.22" />
          <circle
            cx="0"
            cy="0"
            r="6.5"
            fill="var(--bg-surface)"
            stroke="var(--accent-gold)"
            strokeWidth="3"
          />
        </g>

        {/* Ground contour */}
        <path
          d="M0 248 Q145 234 285 248 T560 244 L560 280 L0 280 Z"
          fill="var(--bg-surface)"
          fillOpacity="0.94"
        />
      </svg>

      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 px-3.5 py-2 text-xs shadow-xs">
        <span className="font-semibold text-[var(--text-primary)]">
          Basecamp Outpost · Expedition Horizon
        </span>
        <span className="font-mono-tabular text-[var(--text-secondary)]">
          {completedStages} / {totalStages} stages ({percent}%)
        </span>
      </div>
    </div>
  );
};
