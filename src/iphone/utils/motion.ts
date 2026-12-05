// Shared motion language for the simulator: one spring, one easing curve.
// Everything gesture-driven reads from here so sheets and cards feel identical.
//
// Tuned for an iOS 18 / 120Hz ProMotion feel: system transitions settle in the
// ~0.38s range and are critically damped (no visible overshoot on containers),
// micro-interactions snap faster. Never `linear`, never `ease`.

export const IOS_SPRING = { type: 'spring', stiffness: 400, damping: 35, mass: 1 } as const;
export const IOS_SPRING_FAST = { type: 'spring', stiffness: 500, damping: 32, mass: 1 } as const;
export const IOS_SPRING_SNAP = { type: 'spring', stiffness: 560, damping: 38, mass: 1 } as const;
/** Sheets and full-height surfaces: a touch softer so the travel stays readable. */
export const IOS_SPRING_SHEET = { type: 'spring', stiffness: 380, damping: 34, mass: 1 } as const;
/** Interrupt-friendly spring for anything a finger can grab mid-flight. */
export const IOS_SPRING_DRAG = { type: 'spring', stiffness: 520, damping: 42, mass: 1 } as const;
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
 * Tracks pointer velocity while a finger is down, so a release can hand its
 * momentum to a spring instead of restarting the animation from zero.
 * Samples are weighted towards the most recent movement, the way UIKit does.
 */
export class VelocityMeter {
  private last = 0;
  private lastT = 0;
  private value = 0;

  reset(position: number, time = performance.now()) {
    this.last = position;
    this.lastT = time;
    this.value = 0;
  }

  sample(position: number, time = performance.now()) {
    const dt = time - this.lastT;
    if (dt < 0.5) return this.value;
    const instant = (position - this.last) / dt;
    this.value = this.value * 0.62 + instant * 0.38;
    this.last = position;
    this.lastT = time;
    return this.value;
  }

  /** px/ms — the unit framer's `velocity` option expects. */
  get velocity() {
    return this.value;
  }
}

/** Spring config carrying a release velocity, for momentum-matched settles. */
export const withVelocity = (base: { stiffness: number; damping: number; mass?: number }, velocity: number) => ({
  type: 'spring' as const,
  stiffness: base.stiffness,
  damping: base.damping,
  mass: base.mass ?? 1,
  velocity
});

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
