/**
 * macOS-style UI haptics.
 *
 * The sounds are synthesised with the Web Audio API instead of shipping audio
 * files: a few milliseconds of oscillator + envelope gives the short "tick" a
 * Mac makes when a control is pressed, with no download and almost no latency.
 *
 * The level follows the Control Center "Sound" slider, so muting the Mac mutes
 * the interface sounds too.
 */
import { useStore } from "@aakash/stores";

export type HapticSound = "click" | "toggle" | "open" | "close" | "tick" | "success";

let audio: AudioContext | null = null;
let master: GainNode | null = null;
let lastAt = 0;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!audio) {
    audio = new Ctor();
    master = audio.createGain();
    master.gain.value = 1;
    master.connect(audio.destination);
  }
  // Browsers start the context suspended until the first gesture.
  if (audio.state === "suspended") void audio.resume();
  return audio;
}

function outputLevel(): number {
  const volume = useStore.getState().volume;
  if (!Number.isFinite(volume)) return 0.6;
  return Math.max(0, Math.min(1, volume / 100));
}

/** One short tone with a click-like envelope. */
function blip(
  ac: AudioContext,
  from: number,
  to: number,
  duration: number,
  peak: number,
  type: OscillatorType = "sine"
): void {
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(from, now);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(master!);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/**
 * Play one interface sound. Safe to call from anywhere: it is a no-op when
 * audio is unavailable, when the Mac is muted, or for rapid repeat events.
 */
export function haptic(sound: HapticSound = "click"): void {
  if (typeof performance === "undefined") return;

  const now = performance.now();
  if (now - lastAt < 16) return;
  lastAt = now;

  const level = outputLevel();
  if (level <= 0) return;

  const ac = context();
  if (!ac || !master) return;

  // Physical tap where the platform supports it (phone / tablet).
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(sound === "open" || sound === "close" ? 8 : 4);
  }

  const gain = level * 0.7;

  switch (sound) {
    case "open":
      blip(ac, 380, 860, 0.11, 0.1 * gain, "sine");
      blip(ac, 1900, 2400, 0.03, 0.05 * gain, "triangle");
      break;
    case "close":
      blip(ac, 780, 360, 0.1, 0.09 * gain, "sine");
      break;
    case "toggle":
      blip(ac, 1520, 1180, 0.05, 0.13 * gain, "sine");
      break;
    case "tick":
      blip(ac, 3200, 3050, 0.014, 0.07 * gain, "square");
      break;
    case "success":
      blip(ac, 900, 1300, 0.08, 0.1 * gain, "sine");
      blip(ac, 1300, 1800, 0.1, 0.08 * gain, "sine");
      break;
    case "click":
    default:
      blip(ac, 2600, 2050, 0.035, 0.15 * gain, "sine");
      blip(ac, 1150, 900, 0.022, 0.06 * gain, "triangle");
      break;
  }
}
