import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, BellOff } from 'lucide-react';
import { useOSStore, setOSState } from '../../store/useOSStore';
import { StatusBar } from './StatusBar';
import { DynamicIsland } from './DynamicIsland';
import { LockScreen } from './LockScreen';
import { ControlCenter } from './ControlCenter';
import { AppSwitcher } from './AppSwitcher';
import { Spotlight } from './Spotlight';
import { HomeIndicator } from './HomeIndicator';
import { IOSKeyboard } from './IOSKeyboard';
import { HomeScreen } from './HomeScreen';
import { NotificationCenter } from '../notifications/NotificationCenter';
import { NotificationBanner } from '../notifications/NotificationBanner';
import { ToastBanner } from './ToastBanner';
import { FolderModal } from './FolderModal';
import { WidgetGallery } from '../widgets/WidgetGallery';
import { getWallpaperById } from '../../data/wallpapers';
import { IOS_SPRING_FAST } from '../../utils/motion';

interface DeviceFrameProps {
  children: React.ReactNode;
}

// Natural titanium is a low-contrast warm grey. The old 96° gradient ran
// through eleven stops between 96 and 226 luminance, which reads as brushed
// foil; Apple's rail is almost flat, with one highlight where the polished
// chamfer catches the light and a soft vertical falloff down the rail.
const TITANIUM_BAND = [
  'linear-gradient(180deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.05) 3%, rgba(0,0,0,0.20) 100%)',
  'linear-gradient(90deg, #6d6963 0%, #8f8b84 7%, #9a968f 50%, #8f8b84 93%, #6d6963 100%)'
].join(', ');

const TITANIUM_BUTTON =
  'linear-gradient(180deg, #a5a19a 0%, #8b8781 50%, #6f6b65 100%)';

const SIDE_BUTTON_SHADOW =
  'inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.30), 1px 1px 3px rgba(0,0,0,0.45)';

type SideHud = 'volume' | 'silent' | null;

export const DeviceFrame: React.FC<DeviceFrameProps> = ({ children }) => {
  const {
    isLocked,
    toggleLock,
    brightness,
    activeApp,
    wallpaperId,
    perspectiveZoom,
    flashlight,
    flashlightLevel,
    reduceMotion,
    volume,
    setVolume,
    silentMode,
    toggleSilentMode
  } = useOSStore();

  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const [sideHud, setSideHud] = React.useState<SideHud>(null);
  const hudTimer = React.useRef<number | null>(null);

  // Hardware buttons have no screen of their own, so iOS answers every press
  // with an on-screen HUD. One transient slot serves both volume and ringer.
  const flashHud = React.useCallback((kind: Exclude<SideHud, null>, ms: number) => {
    setSideHud(kind);
    if (hudTimer.current) window.clearTimeout(hudTimer.current);
    hudTimer.current = window.setTimeout(() => setSideHud(null), ms);
  }, []);

  React.useEffect(() => () => {
    if (hudTimer.current) window.clearTimeout(hudTimer.current);
  }, []);

  const bumpVolume = (delta: number) => {
    setVolume(volume + delta);
    flashHud('volume', 1100);
  };

  const pressActionButton = () => {
    toggleSilentMode();
    flashHud('silent', 1500);
  };

  // Reduce Motion has a single source of truth: the store flag. It seeds from
  // the host's own preference on first run, and keeps tracking that preference
  // whenever the host changes it mid-visit.
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setOSState({ reduceMotion: query.matches });
    query.addEventListener?.('change', sync);
    return () => query.removeEventListener?.('change', sync);
  }, []);

  // The device viewport clips its content with overflow-hidden, but such an
  // element is still a scroll container. Any inner scrollIntoView()/focus()
  // could therefore scroll it and shift the whole iOS UI (broken home screen
  // layout after using an app). Keep it pinned to the origin.
  React.useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const reset = () => {
      if (el.scrollTop !== 0) el.scrollTop = 0;
      if (el.scrollLeft !== 0) el.scrollLeft = 0;
    };
    reset();
    const raf = requestAnimationFrame(reset);
    const timer = window.setTimeout(reset, 450);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [activeApp, isLocked]);

  // On a real phone the system keyboard shrinks the visual viewport instead of
  // the page. Mirroring that height into the shell lets an app reserve room for
  // its input bar, and pinning the scroll keeps iOS from panning the whole
  // fixed shell upward when the field is focused.
  React.useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const coarse = window.matchMedia('(pointer: coarse)');
    const sync = () => {
      if (!coarse.matches) return;
      const covered = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      const open = covered > 120;
      document.documentElement.style.setProperty(
        '--ios-keyboard-height',
        `${open ? Math.round(covered) : 272}px`
      );
      setOSState({ keyboardVisible: open });
      if (open) {
        const el = viewportRef.current;
        if (el) {
          if (el.scrollTop !== 0) el.scrollTop = 0;
          if (el.scrollLeft !== 0) el.scrollLeft = 0;
        }
        if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0);
      }
    };
    sync();
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
    };
  }, []);

  const wallpaper = getWallpaperById(wallpaperId);

  return (
    <div className={`iphone-shell${reduceMotion ? ' ios-reduce-motion' : ''} relative h-[100dvh] min-h-0 w-full flex items-center justify-center p-0 sm:p-4 md:p-6 bg-neutral-950 font-sans antialiased overflow-hidden`}>
      <div className="absolute inset-0 bg-radial from-neutral-900 via-black to-black opacity-90 pointer-events-none" />

      {/* The torch lives on the back of the device, so a browser cannot light
          the room. What it can do is spill that light onto the desk behind the
          phone, the layer sits under the frame, so the glow only reads around
          the hardware, exactly where a real torch would bleed. */}
      {flashlight && (
        <div
          data-torch-spill="true"
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(48% 38% at 50% 14%, rgba(255,240,190,${(0.08 + flashlightLevel * 0.07).toFixed(3)}) 0%, rgba(255,240,190,0.03) 45%, rgba(255,240,190,0) 72%)`,
            transition: 'opacity 180ms cubic-bezier(0.32, 0.72, 0, 1)'
          }}
        />
      )}

      {/* Hardware stack: band → bezel → screen. The buttons live on the outer
          wrapper, because the band clips its own overflow and a button that
          protrudes past it would simply disappear. */}
      <div className="iphone-frame relative w-full max-w-[430px] h-[100dvh] min-h-0 sm:h-[860px] sm:max-h-[96dvh]">
        {/*
          Real iPhone 15 Pro proportions at a 430px frame: display corner radius
          ≈53px, a ~6px black bezel, a ~3px metal rail. The previous build ran a
          42px display radius behind a 9px bezel, which read as a 2015 handset
          and left a visible black wedge in each corner where the clip and the
          silhouette disagreed.
        */}
        <div
          className="relative w-full h-full flex flex-col overflow-hidden p-0 sm:p-[3px] sm:rounded-[62px]"
          style={{
            background: TITANIUM_BAND,
            boxShadow:
              '0 2px 6px rgba(0,0,0,0.55), 0 18px 44px -18px rgba(0,0,0,0.85), inset 0 0 0 1px rgba(255,255,255,0.20), inset 0 0 0 2px rgba(0,0,0,0.30)'
          }}
        >
          <div className="relative flex-1 min-h-0 w-full flex flex-col bg-black sm:rounded-[59px] sm:p-[6px]">
            <div
              ref={viewportRef}
              className="ios-device-viewport relative flex-1 min-h-0 w-full sm:rounded-[53px] overflow-hidden flex flex-col bg-black text-white"
              style={{ touchAction: 'pan-y' }}
            >
              {/* Wallpaper sits on its own layer so home-screen paging can slide it
                  with parallax (--ios-home-parallax) without touching the 700ms
                  wallpaper cross-fade on the inner element. */}
              <div
                aria-hidden="true"
                className="ios-home-parallax-layer absolute inset-0 pointer-events-none"
                style={{ transform: 'translate3d(0px, 0px, 0px)', willChange: 'transform' }}
              >
                <div
                  className={`absolute inset-0 transition-all duration-700 ${wallpaper.className} ${
                    perspectiveZoom ? 'scale-105' : 'scale-100'
                  }`}
                  style={{ background: wallpaper.thumbnailStyle }}
                />
              </div>

              {/* Home / app content, below status bar. The Home Screen stays
                  mounted under the app windows: they cache against it, so tearing
                  it down on every close would also throw away the cached windows. */}
              <div className="relative z-10 flex-1 min-h-0 w-full overflow-hidden flex flex-col">
                <HomeScreen />
                {children}
              </div>

              {/* Status bar ABOVE content so time + battery are never overlapped */}
              <StatusBar />

              {/* The island lives outside the status bar's stacking context: the
                  Notification/Control Center drag hotspots (z 124/125) sit over the
                  entire top strip, so a nested island would never receive taps. */}
              {/* 11px from the top edge, matching a 15 Pro, at 5px the island
                  hugged the bezel and the status strip read as detached. */}
              <div className="absolute inset-x-0 top-[11px] z-[126] flex justify-center pointer-events-none">
                <div className="pointer-events-auto">
                  <DynamicIsland />
                </div>
              </div>

              {isLocked && <LockScreen />}
              <NotificationCenter />
              <NotificationBanner />
              <ToastBanner />
              <ControlCenter />
              <AppSwitcher />
              <Spotlight />
              <FolderModal />
              <WidgetGallery />
              <IOSKeyboard />
              <HomeIndicator />

              {/* Hardware buttons answer on screen, the way iOS does: a slim volume
                  bar on the left edge, a ringer pill under the island. */}
              <AnimatePresence>
                {sideHud === 'volume' && (
                  <motion.div
                    key="volume-hud"
                    data-testid="volume-hud"
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={IOS_SPRING_FAST}
                    className="absolute left-[9px] top-[26%] z-[190] w-[7px] h-[128px] rounded-full overflow-hidden pointer-events-none"
                    style={{
                      background: 'rgba(255,255,255,0.22)',
                      backdropFilter: 'blur(14px) saturate(160%)',
                      WebkitBackdropFilter: 'blur(14px) saturate(160%)'
                    }}
                  >
                    {/* ScaleY on a composited layer, never animate height. */}
                    <div
                      className="absolute inset-0 origin-bottom rounded-full bg-white"
                      style={{
                        transform: `scaleY(${Math.max(0, Math.min(1, volume / 100))})`,
                        transition: 'transform 160ms cubic-bezier(0.32, 0.72, 0, 1)'
                      }}
                    />
                  </motion.div>
                )}
                {sideHud === 'silent' && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2 z-[190] pointer-events-none"
                    style={{ top: 'calc(var(--ios-statusbar-total, 3.4rem) + 44px)' }}
                  >
                    <motion.div
                      key="silent-hud"
                      data-testid="silent-hud"
                      role="status"
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={IOS_SPRING_FAST}
                      className="flex items-center gap-2 rounded-full px-3.5 py-2 whitespace-nowrap"
                      style={{
                        background: 'rgba(20,20,22,0.82)',
                        backdropFilter: 'blur(28px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(28px) saturate(180%)',
                        boxShadow: '0 10px 26px rgba(0,0,0,0.45)'
                      }}
                    >
                      {silentMode ? (
                        <BellOff className="w-4 h-4 text-[#ff9f0a]" />
                      ) : (
                        <Bell className="w-4 h-4 text-[#30d158]" />
                      )}
                      <span className="text-[12px] font-semibold text-white">
                        {silentMode ? 'Silent mode on' : 'Silent mode off'}
                      </span>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              {/* Screen brightness. A CSS `filter` on the viewport would push the
                  whole tree through an offscreen buffer every frame and make the
                  app-open spring stutter, so dim with a composited black layer. */}
              <div
                aria-hidden="true"
                className="absolute inset-0 z-[200] pointer-events-none bg-black"
                style={{
                  opacity: Math.min(0.92, Math.max(0, 1 - brightness / 100)),
                  transition: 'opacity 140ms cubic-bezier(0.32, 0.72, 0, 1)'
                }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleLock()}
          data-testid="side-button"
          aria-label={isLocked ? 'Side button, wake the phone' : 'Side button, lock the phone'}
          title="Side Button (Lock / Power)"
          className="hidden sm:block absolute -right-[4px] top-[214px] w-[4px] h-[86px] rounded-r-md cursor-pointer transition-[filter] duration-100 active:brightness-70 focus:outline-none focus-visible:brightness-150"
          style={{ background: TITANIUM_BUTTON, boxShadow: SIDE_BUTTON_SHADOW }}
        />
        <button
          type="button"
          onClick={pressActionButton}
          data-testid="action-button"
          aria-pressed={silentMode}
          aria-label={`Action button, ${silentMode ? 'turn silent mode off' : 'turn silent mode on'}`}
          title="Action Button (Silent Mode)"
          className="hidden sm:block absolute -left-[4px] top-[132px] w-[4px] h-[32px] rounded-l-md cursor-pointer transition-[filter] duration-100 active:brightness-70 focus:outline-none focus-visible:brightness-150"
          style={{ background: TITANIUM_BUTTON, boxShadow: SIDE_BUTTON_SHADOW }}
        />
        <button
          type="button"
          onClick={() => bumpVolume(10)}
          data-testid="volume-up"
          aria-label="Volume up"
          title="Volume Up"
          className="hidden sm:block absolute -left-[4px] top-[192px] w-[4px] h-[54px] rounded-l-md cursor-pointer transition-[filter] duration-100 active:brightness-70 focus:outline-none focus-visible:brightness-150"
          style={{ background: TITANIUM_BUTTON, boxShadow: SIDE_BUTTON_SHADOW }}
        />
        <button
          type="button"
          onClick={() => bumpVolume(-10)}
          data-testid="volume-down"
          aria-label="Volume down"
          title="Volume Down"
          className="hidden sm:block absolute -left-[4px] top-[258px] w-[4px] h-[54px] rounded-l-md cursor-pointer transition-[filter] duration-100 active:brightness-70 focus:outline-none focus-visible:brightness-150"
          style={{ background: TITANIUM_BUTTON, boxShadow: SIDE_BUTTON_SHADOW }}
        />
      </div>
    </div>
  );
};
