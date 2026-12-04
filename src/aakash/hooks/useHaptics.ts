import { useEffect } from "react";
import { haptic, type HapticSound } from "@aakash/utils/haptics";

// Range inputs are excluded: sliders tick from their own onChange, so counting
// the pointer-down as a click as well produced two sounds for one drag.
const INTERACTIVE =
  'button, a, [role="button"], input:not([type="range"]), select, textarea, .cc-grid, [data-haptic]';

/**
 * One delegated listener gives the whole OS (menu bar, dock, Control Center,
 * system apps and every portfolio app) its press feedback, so new buttons get
 * haptics without wiring anything up. `data-haptic="open|close|toggle|..."` on
 * an element picks a specific sound.
 */
export function useGlobalHaptics(): void {
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target || typeof target.closest !== "function") return;

      const control = target.closest<HTMLElement>(INTERACTIVE);
      if (!control) return;
      if (control.hasAttribute("disabled") || control.getAttribute("aria-disabled") === "true") return;

      const sound = control.dataset.haptic as HapticSound | undefined;
      haptic(sound ?? "click");
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, []);
}
