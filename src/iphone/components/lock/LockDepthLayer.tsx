import React from 'react';

/**
 * Original SVG "subject" for the lock screen depth effect. `ridges` sits behind
 * the clock as a background shape; `foreground` renders above the clock digits
 * so the time appears tucked behind the orb and aurora ribbon.
 */
export const LockDepthLayer: React.FC<{ part: 'ridges' | 'foreground'; zoom: boolean }> = ({
  part,
  zoom
}) => {
  const fg = part === 'foreground';
  return (
    <div
      aria-hidden="true"
      className={`absolute inset-0 z-20 pointer-events-none overflow-hidden transition-transform duration-700 ${
        zoom ? 'scale-110' : 'scale-105'
      }`}
    >
      <svg viewBox="0 0 393 852" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <radialGradient id="lock-orb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.75" />
            <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lock-ribbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#67e8f9" stopOpacity="0" />
            <stop offset="38%" stopColor="#67e8f9" stopOpacity="0.26" />
            <stop offset="62%" stopColor="#c084fc" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lock-ridge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#020617" stopOpacity="0" />
            <stop offset="40%" stopColor="#020617" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.9" />
          </linearGradient>
          <filter id="lock-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>

        {fg ? (
          <>
            {/* Planet disc overlapping the right edge of the clock */}
            <circle cx="306" cy="196" r="78" fill="url(#lock-orb)" />
            <circle cx="312" cy="188" r="30" fill="#f8fafc" opacity="0.14" />

            {/* Aurora ribbon sweeping across the clock band */}
            <path
              d="M-40 128 C 80 62, 208 214, 430 118 L 430 214 C 258 300, 116 168, -40 246 Z"
              fill="url(#lock-ribbon)"
              filter="url(#lock-soft)"
              opacity="0.9"
            />
          </>
        ) : (
          <>
            {/* Ridgelines rising from the bottom edge behind the notification stack */}
            <path
              d="M0 706 C 74 648, 132 694, 204 658 C 264 628, 322 692, 393 642 L 393 852 L 0 852 Z"
              fill="url(#lock-ridge)"
            />
            <path
              d="M0 766 C 82 726, 158 776, 242 740 C 302 714, 352 764, 393 738 L 393 852 L 0 852 Z"
              fill="#020617"
              opacity="0.5"
            />
          </>
        )}
      </svg>
    </div>
  );
};
