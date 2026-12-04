import React from 'react';
import { useOSStore } from '../../store/useOSStore';

interface HomeGesture {
  startY: number;
  startT: number;
  hold: number | null;
  opened: boolean;
}

const HOLD_ARM_DISTANCE = 46;
const HOLD_PAUSE_MS = 140;

export const HomeIndicator: React.FC = () => {
  const {
    activeApp,
    closeApp,
    toggleAppSwitcher,
    isAppSwitcherOpen,
    isNotificationCenterOpen,
    isControlCenterOpen,
    toggleNotificationCenter,
    toggleControlCenter,
    theme
  } = useOSStore();
  const gesture = React.useRef<HomeGesture | null>(null);

  const isLight = theme === 'light' && !activeApp;

  const disarm = (g: HomeGesture | null) => {
    if (g?.hold) {
      window.clearTimeout(g.hold);
      g.hold = null;
    }
  };

  const openSwitcher = () => {
    const g = gesture.current;
    if (!g || g.opened) return;
    g.opened = true;
    disarm(g);
    if (isNotificationCenterOpen) {
      toggleNotificationCenter(false);
      return;
    }
    if (isControlCenterOpen) {
      toggleControlCenter(false);
      return;
    }
    if (!isAppSwitcherOpen) toggleAppSwitcher();
  };

  const handleDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      startY: event.clientY,
      startT: performance.now(),
      hold: null,
      opened: false
    };
  };

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || g.opened) return;
    const travelled = g.startY - event.clientY;
    if (travelled > HOLD_ARM_DISTANCE) {
      // The switcher only opens when the finger *stops* after travelling up.
      // Re-arming on every move keeps a continuous swipe a plain "go home",
      // even if the thumb takes a few hundred milliseconds to make it.
      disarm(g);
      g.hold = window.setTimeout(openSwitcher, HOLD_PAUSE_MS);
    } else if (travelled < 18) {
      disarm(g);
    }
  };

  const handleUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    const wasOpen = g.opened;
    disarm(g);
    if (wasOpen) return;

    const travelled = g.startY - event.clientY;
    const elapsed = performance.now() - g.startT;

    // The home bar is the one spot the panels cannot cover, so a swipe up (or a
    // tap) that starts here has to mean "dismiss the panel" first.
    if (isNotificationCenterOpen || isControlCenterOpen) {
      if (travelled > 24 || (Math.abs(travelled) < 10 && elapsed < 420)) {
        if (isNotificationCenterOpen) toggleNotificationCenter(false);
        if (isControlCenterOpen) toggleControlCenter(false);
        return;
      }
    }

    if (isAppSwitcherOpen) {
      // Swiping up from the switcher lands on the Home Screen.
      if (activeApp) closeApp();
      else toggleAppSwitcher();
      return;
    }

    if (travelled > 60) {
      if (activeApp) closeApp();
      else toggleAppSwitcher();
      return;
    }

    if (Math.abs(travelled) < 10 && elapsed < 420 && activeApp) {
      closeApp();
    }
  };

  const handleCancel = () => {
    disarm(gesture.current);
    gesture.current = null;
  };

  // Keyboard users get the same two gestures the bar offers to a finger:
  // Enter is swipe-up-to-Home, Shift+Enter is swipe-up-and-hold for the switcher.
  const press = (wantsSwitcher: boolean) => {
    if (isControlCenterOpen) {
      toggleControlCenter(false);
      return;
    }
    if (isNotificationCenterOpen) {
      toggleNotificationCenter(false);
      return;
    }
    if (wantsSwitcher) {
      if (!isAppSwitcherOpen) toggleAppSwitcher();
      return;
    }
    if (isAppSwitcherOpen) {
      if (activeApp) closeApp();
      else toggleAppSwitcher();
      return;
    }
    if (activeApp) closeApp();
  };

  const handleKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    event.stopPropagation();
    press(event.key === 'ArrowUp' || event.shiftKey);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className="absolute bottom-0 inset-x-0 h-[30px] flex items-end justify-center pb-[8px] cursor-pointer pointer-events-auto select-none"
      style={{
        touchAction: 'none',
        // Lift the bar over the App Switcher, which would otherwise cover the
        // only place a swipe-up-to-home can start.
        zIndex: isAppSwitcherOpen ? 116 : 110
      }}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleCancel}
      onKeyDown={handleKey}
      title="Swipe up for Home · Swipe up and hold for App Switcher"
      aria-label="Home indicator. Enter goes Home, Shift+Enter opens the App Switcher."
      data-testid="home-indicator"
    >
      <div
        className={`w-[139px] h-[5px] rounded-full transition-colors duration-200 ${
          isLight ? 'bg-zinc-900/80' : 'bg-white/85'
        }`}
        style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.28)' }}
      />
    </div>
  );
};
