import React, { useState } from 'react';
import { Compass } from 'lucide-react';
import focusCityImg from '../../assets/images/world_focus_city_1795878486683.webp';
import mathMountainImg from '../../assets/images/world_math_mountain_1795878483551.webp';
import memoryValleyImg from '../../assets/images/world_memory_valley_1795878484947.webp';
import soundIslandImg from '../../assets/images/world_sound_island_1795878483255.webp';
import storyKingdomImg from '../../assets/images/world_story_kingdom_1795878485436.webp';
import wordForestImg from '../../assets/images/world_word_forest_1795878484314.webp';

const BUNDLED_WORLD_ASSETS: Record<string, string> = {
  '/src/assets/images/world_math_mountain_1795878483551.webp': mathMountainImg,
  '/src/assets/images/world_sound_island_1795878483255.webp': soundIslandImg,
  '/src/assets/images/world_word_forest_1795878484314.webp': wordForestImg,
  '/src/assets/images/world_memory_valley_1795878484947.webp': memoryValleyImg,
  '/src/assets/images/world_story_kingdom_1795878485436.webp': storyKingdomImg,
  '/src/assets/images/world_focus_city_1795878486683.webp': focusCityImg,
};

export interface WorldArtworkProps {
  src: string;
  alt: string;
  title: string;
  accentColor: string;
  className?: string;
  showScrim?: boolean;
}

export const WorldArtwork: React.FC<WorldArtworkProps> = ({
  src,
  alt,
  title,
  accentColor,
  className = 'aspect-video',
  showScrim = true,
}) => {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = BUNDLED_WORLD_ASSETS[src] ?? src;

  if (hasError) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] flex items-center justify-center ${className}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 400 225"
          className="absolute inset-0 h-full w-full opacity-25"
        >
          <defs>
            <pattern id={`grid-${title}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke={accentColor}
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="400" height="225" fill={`url(#grid-${title})`} />
          <polygon
            points="45,195 160,55 245,195"
            fill={accentColor}
            fillOpacity="0.14"
            stroke={accentColor}
            strokeWidth="2"
          />
          <polygon
            points="170,195 260,85 355,195"
            fill={accentColor}
            fillOpacity="0.1"
            stroke={accentColor}
            strokeWidth="1.5"
          />
        </svg>
        <div className="relative z-10 flex flex-col items-center gap-2 px-4 text-center">
          <Compass className="h-7 w-7" style={{ color: accentColor }} aria-hidden="true" />
          <span className="text-sm font-semibold text-[var(--text-primary)]">{title}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover"
      />
      {showScrim ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent"
        />
      ) : null}
    </div>
  );
};
