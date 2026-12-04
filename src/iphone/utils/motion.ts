// Shared motion language for the simulator: one spring, one easing curve.
// Everything gesture-driven reads from here so sheets and cards feel identical.

export const IOS_SPRING = { type: 'spring', stiffness: 300, damping: 30, mass: 1 } as const;
export const IOS_SPRING_FAST = { type: 'spring', stiffness: 420, damping: 34, mass: 1 } as const;
export const IOS_SPRING_SNAP = { type: 'spring', stiffness: 520, damping: 40, mass: 1 } as const;
export const IOS_EASE = [0.32, 0.72, 0, 1] as const;

export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** iOS rubber-band: resistance grows as the drag goes past the boundary. */
export const rubberband = (distance: number, dimension: number, constant = 0.55) => {
  if (dimension <= 0) return distance;
  const sign = Math.sign(distance);
  const x = Math.abs(distance);
  return sign * (1 - 1 / ((x * constant) / dimension + 1)) * dimension;
};

/** Past this fraction of the travel distance, the gesture completes on release. */
export const shouldComplete = (progress: number, velocity: number, threshold = 0.35) =>
  progress > threshold || velocity > 0.55;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Linear interpolation used by drag-driven transforms. */
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/**
 * A drag that starts on a control still ends with a click on it. Swallow that
 * one click so the gesture only moves the surface it was aimed at.
 */
export const swallowNextClick = () => {
  if (typeof window === 'undefined') return;
  const stop = (event: MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    window.removeEventListener('click', stop, true);
  };
  window.addEventListener('click', stop, true);
  window.setTimeout(() => window.removeEventListener('click', stop, true), 320);
};
