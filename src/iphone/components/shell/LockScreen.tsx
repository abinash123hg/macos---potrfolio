import React from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'motion/react';
import {
  Flashlight,
  Camera,
  Lock,
  Unlock,
  CheckCircle2,
  Battery,
  Calendar as CalendarIcon,
  Timer,
  FileText,
  Minus
} from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { getWallpaperById } from '../../data/wallpapers';
import { AppIconGlyph } from '../ui/AppIconGlyph';
import { LockDepthLayer } from '../lock/LockDepthLayer';
import { LockCustomizeSheet } from '../lock/LockCustomizeSheet';
import { PasscodePad } from '../lock/PasscodePad';
import { AppId } from '../../types';
import { IOS_EASE, IOS_SPRING, clamp } from '../../utils/motion';
import { useWeather } from '../../../utils/weather';

const DEMO_PASSCODE = '1234';

const RAINBOW =
  'linear-gradient(90deg, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #32ade6, #007aff, #5856d6, #af52de, #ff2d55)';

const FONT_STACKS: Record<string, string> = {
  default: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif',
  rounded: 'ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
  serif: '"New York", ui-serif, Georgia, "Times New Roman", serif',
  mono: '"SF Mono", ui-monospace, Menlo, Consolas, monospace'
};

const CORNER_ICONS: Record<string, typeof Flashlight> = {
  flashlight: Flashlight,
  camera: Camera,
  timer: Timer,
  notes: FileText
};

const useClock = () => {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
};

const CornerControl: React.FC<{
  id: string | null;
  customizing: boolean;
  active: boolean;
  onActivate: (id: string) => void;
  onRemove: () => void;
}> = ({ id, customizing, active, onActivate, onRemove }) => {
  const timer = React.useRef<number | null>(null);
  const fired = React.useRef(false);
  const clear = () => {
    if (timer.current) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };
  React.useEffect(() => clear, []);

  if (!id) return <span className="w-12 h-12" data-lock-control />;
  const Icon = CORNER_ICONS[id] || Flashlight;
  const label = id.charAt(0).toUpperCase() + id.slice(1);

  // iOS 18 lock-screen controls fire on press-and-hold; a quick tap is a
  // convenience shortcut that lands on the same action exactly once.
  const start = () => {
    fired.current = false;
    timer.current = window.setTimeout(() => {
      fired.current = true;
      timer.current = null;
      onActivate(id);
    }, 260);
  };
  const release = () => {
    const pending = timer.current !== null;
    clear();
    if (pending && !fired.current) onActivate(id);
  };

  return (
    <div className="relative" data-lock-control>
      <button
        type="button"
        data-lock-control
        aria-label={label}
        onClick={() => {
          if (customizing) return;
        }}
        onPointerDown={() => {
          if (customizing) return;
          start();
        }}
        onPointerUp={release}
        onPointerLeave={clear}
        onPointerCancel={clear}
        className={`w-12 h-12 rounded-full backdrop-blur-xl border flex items-center justify-center transition-all active:scale-95 ${
          active
            ? 'bg-white text-zinc-900 border-white shadow-[0_0_22px_rgba(255,255,255,0.8)]'
            : 'bg-black/45 text-white border-white/20 shadow-lg'
        }`}
      >
        <Icon className="w-5 h-5" />
      </button>

      {customizing && (
        <button
          type="button"
          aria-label={`Remove ${label} control`}
          onClick={onRemove}
          className="absolute -top-1.5 -right-1.5 w-[22px] h-[22px] rounded-full bg-zinc-700 border border-white/50 text-white flex items-center justify-center shadow-lg active:scale-90"
        >
          <Minus className="w-3 h-3" strokeWidth={3} />
        </button>
      )}
    </div>
  );
};

export const LockScreen: React.FC = () => {
  const {
    toggleLock,
    openApp,
    toggleControlCenter,
    lockWallpaperId,
    notifications,
    theme,
    toggleNotificationCenter,
    toggleFlashlight,
    flashlight,
    lockClockStyle,
    lockCornerButtons,
    setLockCornerButtons,
    isLockCustomizing,
    setLockCustomizing,
    passcodeEnabled,
    perspectiveZoom,
    batteryLevel
  } = useOSStore();

  const lockWallpaper = getWallpaperById(lockWallpaperId);
  const now = useClock();
  const wx = useWeather();
  const WeatherIcon = wx.cond.icon;

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const movedRef = React.useRef(false);
  const [faceId, setFaceId] = React.useState(false);
  const [passcodeOpen, setPasscodeOpen] = React.useState(false);
  const [passcodeError, setPasscodeError] = React.useState(0);
  const [pendingApp, setPendingApp] = React.useState<AppId | null>(null);
  const pendingAfterRef = React.useRef<(() => void) | null>(null);
  const [hintVisible, setHintVisible] = React.useState(true);

  const progress = useMotionValue(0);
  const wallpaperScale = useTransform(progress, [0, 1], [1, 1.1]);
  const wallpaperBlur = useTransform(progress, [0, 1], [0, 14]);
  const wallpaperFilter = useTransform(wallpaperBlur, (blur) => `blur(${blur}px)`);
  const contentY = useTransform(progress, [0, 1], [0, -170]);
  const contentOpacity = useTransform(progress, [0, 0.7], [1, 0.1]);
  const ncOffset = useMotionValue(0);

  const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
  const monthDay = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const timeString = `${now.getHours() % 12 || 12}:${now.getMinutes().toString().padStart(2, '0')}`;

  // Group the newest notifications by app, iOS stacks repeats into one card.
  const groups = React.useMemo(() => {
    const map = new Map<string, typeof notifications>();
    notifications.forEach((notif) => {
      const list = map.get(notif.appId) || [];
      list.push(notif);
      map.set(notif.appId, list);
    });
    return Array.from(map.values()).slice(0, 3);
  }, [notifications]);

  const runUnlockAnimation = React.useCallback(
    (targetApp?: AppId | null, after?: () => void) => {
      setFaceId(true);
      animate(progress, 1, { type: 'spring', stiffness: 280, damping: 30 });
      window.setTimeout(() => {
        toggleLock(false);
        if (targetApp) openApp(targetApp);
        after?.();
      }, 320);
    },
    [openApp, progress, toggleLock]
  );

  const requestUnlock = React.useCallback(
    (targetApp?: AppId | null, after?: () => void) => {
      if (isLockCustomizing) return;
      if (passcodeEnabled) {
        setPendingApp(targetApp ?? null);
        pendingAfterRef.current = after ?? null;
        setPasscodeOpen(true);
        return;
      }
      runUnlockAnimation(targetApp, after);
    },
    [isLockCustomizing, passcodeEnabled, runUnlockAnimation]
  );

  // ---- gestures: swipe up from the bottom unlocks, from the middle opens NC --
  const handlePointerDown = (event: React.PointerEvent) => {
    if (isLockCustomizing || passcodeOpen) return;
    const target = event.target as HTMLElement;
    if (target.closest('[data-lock-control]')) return;

    const rect = rootRef.current?.getBoundingClientRect();
    const height = rect?.height || window.innerHeight;
    const top = rect?.top || 0;
    const relY = event.clientY - top;
    const zone: 'unlock' | 'nc' = relY > height * 0.72 ? 'unlock' : 'nc';

    const startY = event.clientY;
    const startX = event.clientX;
    const startTime = performance.now();
    let lastY = startY;
    let moved = false;
    movedRef.current = false;

    const longPress = window.setTimeout(() => {
      if (!moved) setLockCustomizing(true);
    }, 650);

    const clearLongPress = () => window.clearTimeout(longPress);

    const onMove = (moveEvent: PointerEvent) => {
      const dy = moveEvent.clientY - startY;
      const dx = moveEvent.clientX - startX;
      lastY = moveEvent.clientY;
      if (Math.abs(dy) > 8 || Math.abs(dx) > 8) {
        moved = true;
        movedRef.current = true;
        clearLongPress();
      }
      if (zone === 'unlock') {
        if (dy < 0) {
          progress.set(clamp(-dy / (height * 0.5), 0, 1));
          setHintVisible(false);
        } else {
          progress.set(clamp(-dy * 0.0004, -0.04, 0));
        }
      } else if (dy < 0) {
        ncOffset.set(dy * 0.35);
      }
    };

    const finish = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      clearLongPress();

      const dy = lastY - startY;
      const elapsed = Math.max(1, performance.now() - startTime);
      const velocity = dy / elapsed;

      if (zone === 'nc') {
        animate(ncOffset, 0, IOS_SPRING);
        if (dy < -48 || velocity < -0.55) toggleNotificationCenter(true);
        return;
      }
      const current = progress.get();
      if (current > 0.28 || velocity < -0.65 || dy < -140) {
        requestUnlock();
      } else {
        animate(progress, 0, IOS_SPRING);
        setHintVisible(true);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  };

  /*
    iOS draws the lock clock at ~96pt in a medium weight with an almost
    invisible shadow. The old 86px weight-300 setting plus a 26px blur shadow
    read as a poster headline rather than a system clock.
  */
  const clockStyle: React.CSSProperties = lockClockStyle.rainbow
    ? {
        fontFamily: FONT_STACKS[lockClockStyle.font],
        fontWeight: 500,
        backgroundImage: RAINBOW,
        backgroundSize: '220% 100%',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent'
      }
    : {
        fontFamily: FONT_STACKS[lockClockStyle.font],
        fontWeight: 500,
        color: lockClockStyle.color,
        textShadow: '0 2px 10px rgba(0,0,0,0.18)'
      };

  const activateCorner = (id: string) => {
    if (id === 'flashlight') toggleFlashlight();
    else if (id === 'timer') requestUnlock(null, () => toggleControlCenter(true));
    else requestUnlock(id as AppId);
  };

  return (
    <motion.div
      ref={rootRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`ios-wallpaper-text absolute inset-0 z-40 flex flex-col overflow-hidden select-none ${
        theme === 'light' ? 'ios-lock-light text-zinc-900' : 'text-white'
      }`}
      style={{ touchAction: 'none' }}
      onPointerDown={handlePointerDown}
    >
      {/* Wallpaper, scales and blurs as you pull up */}
      <motion.div
        aria-hidden="true"
        className={`absolute inset-0 ${lockWallpaper.className}`}
        style={{
          background: lockWallpaper.thumbnailStyle,
          scale: wallpaperScale,
          filter: wallpaperFilter
        }}
      />
      {/* A permanent 35% scrim flattened every wallpaper. iOS relies on the
          image itself plus a gentle vignette. */}
      <div className="absolute inset-0 bg-black/15 pointer-events-none" />

      {/* Depth background: ridgelines behind the clock and cards */}
      <motion.div style={{ opacity: contentOpacity }} className="absolute inset-0 z-10 pointer-events-none">
        <LockDepthLayer part="ridges" zoom={perspectiveZoom} />
      </motion.div>

      <motion.div
        className="absolute inset-0 z-30 flex flex-col items-center px-6 pt-[58px] pb-7"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <div className="h-7 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {faceId ? (
              <motion.div key="faceid" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                {/* iOS swaps the padlock for an open one. It has no green
                    "Face ID" status pill. */}
                <Unlock className="w-4 h-4 text-white/85" />
              </motion.div>
            ) : (
              <motion.div key="lock" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Lock className="w-4 h-4 text-white/85 drop-shadow" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* iOS sets the date at 15pt semibold, sentence case. The old 12px
            uppercase version read as an editorial kicker. */}
        <div className="mt-1 text-[15px] font-semibold tracking-[-0.2px] text-white/90">
          {dayName}, {monthDay}
        </div>

        <div
          data-testid="lock-clock"
          className={`leading-none mt-1 ${lockClockStyle.rainbow ? 'lock-rainbow pr-2' : ''}`}
          style={{ ...clockStyle, fontSize: '96px', letterSpacing: '-2px' }}
        >
          {timeString}
        </div>

        {/* Widgets under the clock */}
        <div className="mt-2 flex items-center gap-2" data-lock-control data-testid="lock-widgets">
          <div
            data-testid="lock-weather-chip"
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 backdrop-blur-xl text-[13px] text-white"
          >
            <WeatherIcon className={`w-3.5 h-3.5 ${wx.isDay ? 'text-amber-400' : 'text-indigo-300'}`} />
            <span className="font-semibold">{wx.temp === null ? '—°' : `${wx.temp}°`}</span>
            <span className="text-[10px] text-white/65">{wx.place}</span>
          </div>

          <button
            type="button"
            onClick={() => requestUnlock('systeminfo')}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 backdrop-blur-xl text-[13px] text-white active:scale-95 transition-transform"
          >
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-semibold">{Math.round(batteryLevel ?? 83)}%</span>
          </button>

          <button
            type="button"
            onClick={() => requestUnlock('calendar')}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 backdrop-blur-xl text-[13px] text-white active:scale-95 transition-transform"
          >
            <CalendarIcon className="w-3.5 h-3.5 text-rose-400" />
            <span className="font-semibold">AI Review</span>
          </button>
        </div>

        {/* Foreground subject paints over the digits for the depth effect */}
        <div className="absolute inset-0 z-[5] pointer-events-none">
          <LockDepthLayer part="foreground" zoom={perspectiveZoom} />
        </div>

        {/* Notification groups */}
        <motion.div
          style={{ y: ncOffset }}
          className="relative z-10 mt-4 w-full max-w-[344px] flex-1 min-h-0 flex flex-col gap-2 overflow-hidden"
          data-testid="lock-notifications"
        >
          {groups.map((group, groupIndex) => {
            const latest = group[0];
            return (
              <motion.button
                key={latest.appId}
                type="button"
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.05 * groupIndex }}
                onClick={() => {
                  if (movedRef.current) return;
                  requestUnlock(latest.appId);
                }}
                /* iOS notification cards: ~24px radius, no border, no shadow. */
                className={`w-full p-3.5 rounded-[24px] flex items-start gap-2.5 text-left shrink-0 ${
                  theme === 'light' ? 'bg-white/85' : 'bg-[#2c2c2e]/70'
                }`}
                style={{ backdropFilter: 'blur(18px) saturate(140%)', WebkitBackdropFilter: 'blur(18px) saturate(140%)' }}
              >
                <div
                  className={`w-8 h-8 rounded-[9px] bg-gradient-to-tr ${latest.gradient} flex items-center justify-center shrink-0 text-white shadow-sm`}
                >
                  <AppIconGlyph name={latest.iconName} className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {/* iOS: app name 12pt, title 15pt semibold, body 15pt. */}
                    <span className="text-[12px] font-semibold truncate text-white/60">{latest.appName}</span>
                    {group.length > 1 && (
                      <span className="text-[11px] font-semibold text-white/60 bg-white/15 rounded-full px-1.5">
                        {group.length}
                      </span>
                    )}
                    <span className="text-[12px] shrink-0 ml-auto text-white/50">{latest.time}</span>
                  </div>
                  <p className="text-[15px] font-semibold truncate text-white">{latest.title}</p>
                  <p className="text-[15px] leading-snug line-clamp-2 text-white/85">{latest.body}</p>
                </div>
              </motion.button>
            );
          })}

          {notifications.length > 0 && (
            <button
              type="button"
              onClick={() => toggleNotificationCenter(true)}
              className="self-center shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white/12 border border-white/15 text-white/80"
            >
              Show all notifications
            </button>
          )}
        </motion.div>
      </motion.div>

      {/* Unlock hint + corner controls (stay above the customize sheet) */}
      <motion.div
        className="absolute inset-x-0 bottom-0 z-[80] px-7 pb-6 flex flex-col items-center gap-3"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        {/* iOS prints no unlock instruction, the home bar invites the gesture.
            "Swipe up to unlock" with a bouncing arrow was the cheapest-looking
            element on the lock screen. */}

        <div className="w-full flex items-center justify-between" data-testid="lock-corner-controls">
          <CornerControl
            id={lockCornerButtons.left}
            customizing={isLockCustomizing}
            active={lockCornerButtons.left === 'flashlight' && flashlight}
            onActivate={activateCorner}
            onRemove={() => setLockCornerButtons({ left: null })}
          />
          <CornerControl
            id={lockCornerButtons.right}
            customizing={isLockCustomizing}
            active={lockCornerButtons.right === 'flashlight' && flashlight}
            onActivate={activateCorner}
            onRemove={() => setLockCornerButtons({ right: null })}
          />
        </div>
      </motion.div>

      <AnimatePresence>
        {passcodeOpen && (
          <PasscodePad
            errorKey={passcodeError}
            onCancel={() => {
              setPasscodeOpen(false);
              setPendingApp(null);
              pendingAfterRef.current = null;
              animate(progress, 0, { duration: 0.25, ease: IOS_EASE });
            }}
            onComplete={(code) => {
              if (code === DEMO_PASSCODE) {
                setPasscodeOpen(false);
                const after = pendingAfterRef.current;
                pendingAfterRef.current = null;
                runUnlockAnimation(pendingApp, after ?? undefined);
              } else {
                setPasscodeError((value) => value + 1);
              }
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isLockCustomizing && <LockCustomizeSheet onClose={() => setLockCustomizing(false)} />}
      </AnimatePresence>
    </motion.div>
  );
};
