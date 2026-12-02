import React from 'react';

export interface SummitLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_PX: Record<'sm' | 'md' | 'lg', number> = {
  sm: 26,
  md: 32,
  lg: 48,
};

export const SummitLogo: React.FC<SummitLogoProps> = ({ size = 'md', className = '' }) => {
  const px = SIZE_PX[size];
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Shield / Compass Horizon Frame */}
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill="var(--accent-primary)"
      />
      <rect
        x="3.5"
        y="3.5"
        width="33"
        height="33"
        rx="8.5"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      {/* Twin Alpine Ridges & Primary Summit Peak */}
      <path
        d="M8 29L16.5 14.5L22 23.5L26 17.5L32.5 29H8Z"
        fill="white"
        fillOpacity="0.94"
      />
      <path
        d="M16.5 14.5L19.4 19.4L16.5 21L13.6 19.4L16.5 14.5Z"
        fill="var(--accent-primary)"
        fillOpacity="0.28"
      />
      {/* North Compass Star Above Summit */}
      <path
        d="M27.5 8.5L28.6 11.4L31.5 12.5L28.6 13.6L27.5 16.5L26.4 13.6L23.5 12.5L26.4 11.4L27.5 8.5Z"
        fill="#FBBF24"
      />
    </svg>
  );
};
