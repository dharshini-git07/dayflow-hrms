import React from 'react';

/**
 * Custom Dayflow Logo Mark
 * Represents: People -> Work -> Flow -> Progress
 * Combines the letter 'D' with an upward workforce flow arc.
 */
export default function DayflowLogo({ className = "w-6 h-6", size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background Container Glow */}
      <rect x="2" y="2" width="32" height="32" rx="9" fill="currentColor" fillOpacity="0.12" />
      
      {/* Vertical Spine of 'D' (Foundation / Stability) */}
      <path
        d="M10 9V27"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      
      {/* Outer Flow Arc forming the 'D' (Flow / Progress) */}
      <path
        d="M10 9H18.5C23.1944 9 27 12.8056 27 17.5C27 22.1944 23.1944 26 18.5 26H10"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Inner Dynamic Wave Arc (Workforce / People Connection) */}
      <path
        d="M10 17.5C13.5 17.5 16 15 18.5 15C21 15 22.5 16.5 23.5 17.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />

      {/* Progress Node */}
      <circle cx="18.5" cy="15" r="1.75" fill="currentColor" />
    </svg>
  );
}
