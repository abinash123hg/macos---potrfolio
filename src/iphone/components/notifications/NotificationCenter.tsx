import React from 'react';
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
  useMotionValueEvent
} from 'motion/react';
import {
  Bell,
  BellOff,
  ChevronUp,
  Clock3,
  Settings2,
  SkipBack,
  SkipForward,
  Pause,
  Play,
  Trash2,
  X,
  CalendarCheck,
  CalendarX,
  Calendar as CalendarIcon
} from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { AppIconGlyph } from '../ui/AppIconGlyph';
import { APPS_REGISTRY } from '../../data/appsRegistry';
import type { OSNotification } from '../../data/notifications';
import type { AppId } from '../../types';
import { IOS_EASE, IOS_SPRING_FAST, IOS_SPRING_SNAP, clamp } from '../../utils/motion';

/* iOS notification material: a warm translucent fill over the blurred
   wallpaper, with no border. */
const CARD_STYLE: React.CSSProperties = {
  background: 'rgba(44, 44, 48, 0.68)',
  backdropFilter: 'blur(22px) saturate(180%)',
  WebkitBackdropFilter: 'blur(22px) saturate(180%)'
};

const SHEET_CLASS =
  'absolute inset-x-0 bottom-0 z-[108] rounded-t-[30px] border-t border-white/12 px-5 pt-3 pb-7 text-white select-none';
const SHEET_STYLE: React.CSSProperties = {
  background: 'rgba(28, 28, 30, 0.95)',
  backdropFilter: 'blur(40px) saturate(180%)',
  WebkitBackdropFilter: 'blur(40px) saturate(180%)'
};

const FALLBACK_APP = { id: 'recruiter' as AppId, name: 'Notification', iconName: 'Bell', gradient: 'from-slate-500 to-slate-700' };

const resolveApp = (app?: string) => {
  const query = (app || '').trim().toLowerCase();
  const found = APPS_REGISTRY.find(
    (entry) => entry.id === query || entry.name.toLowerCase() === query
  );
  return found ? { id: found.id, name: found.name, iconName: found.iconName, gradient: found.gradient } : FALLBACK_APP;
};

const RANDOM_TEMPLATES = [
  { app: 'calendar', title: 'Meeting in 10 minutes', body: 'Team catch-up on Google Meet at 10:30 AM.' },
  { app: 'music', title: 'Now Playing · Lo-Fi Focus', body: 'Abinash’s Deep Work mix, 42 min left.' },
  { app: 'mail', title: 'New email', body: 'A recruiter asked about your projects.' },
  { app: 'projects', title: 'Project update is live', body: 'A new demo is ready for you to watch.' },
  { app: 'recruiter', title: 'Recruiter viewed your profile', body: '3 new job matches this week.' }
];

let pushSequence = 0;

const buildNotification = (payload: {
  app?: string;
  title?: string;
  body?: string;
  time?: string;
}): OSNotification => {
  const app = resolveApp(payload.app);
  pushSequence += 1;
  return {
    id: `push-${Date.now()}-${pushSequence}`,
    appId: app.id,
    appName: app.name,
    iconName: app.iconName,
    gradient: app.gradient,
    title: payload.title || 'New notification',
    body: payload.body || 'Something just happened in this app.',
    time: payload.time || 'now',
    unread: true
  };
};

const muteUntilEndOfDay = () => {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return Math.max(60_000, end.getTime() - Date.now());
};

const formatMuted = (until: number) =>
  new Date(until).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const AppBadge: React.FC<{ notif: OSNotification; size?: number }> = ({ notif, size = 34 }) => (
  <div
    className={`rounded-[9px] bg-gradient-to-tr ${notif.gradient} flex items-center justify-center shrink-0 text-white shadow-sm`}
    style={{ width: size, height: size }}
  >
    <AppIconGlyph name={notif.iconName} className={size > 30 ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
  </div>
);

const CardText: React.FC<{ notif: OSNotification; lines?: number; count?: number; muted?: boolean }> = ({
  notif,
  lines = 2,
  count = 0,
  muted
}) => (
  <div className="flex-1 min-w-0 text-left">
    <div className="flex items-center gap-1.5">
      {/* iOS runs 12pt app name, 15pt title, 15pt body. The previous 11/12.5/11
          pair was the single biggest reason the notifications read as a web
          card rather than an iOS banner. */}
      <span className="text-[12px] font-semibold text-white/60 truncate">{notif.appName}</span>
      {count > 1 && (
        <span className="text-[11px] font-semibold px-1.5 rounded-full bg-white/15 text-white/80">
          {count}
        </span>
      )}
      {muted && (
        <span className="text-[11px] font-semibold px-1.5 rounded-full bg-white/12 text-white/60 flex items-center gap-0.5">
          <BellOff className="w-3 h-3" />
          Muted
        </span>
      )}
      <span className="text-[12px] text-white/50 ml-auto shrink-0">{notif.time}</span>
    </div>
    <p className="text-[15px] font-semibold text-white truncate">{notif.title}</p>
    <p className="text-[11px] text-white/65 leading-snug" style={{ display: '-webkit-box', WebkitLineClamp: lines, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
      {notif.body}
    </p>
  </div>
);

/** Swipe-left row: reveals Options and Clear, long-press opens the rich sheet. */
const SwipeRow: React.FC<{
  onOptions: () => void;
  onClear: () => void;
  onTap: () => void;
  onLongPress?: () => void;
  optionsLabel: string;
  clearLabel: string;
  testId?: string;
  children: React.ReactNode;
}> = ({ onOptions, onClear, onTap, onLongPress, optionsLabel, clearLabel, testId, children }) => {
  const x = useMotionValue(0);
  // Cards are translucent, so the actions behind them must stay invisible
  // until the swipe exposes them, otherwise they ghost through the card.
  const actionsOpacity = useTransform(x, [-34, -6], [1, 0]);
  const [open, setOpen] = React.useState(false);
  const longTimer = React.useRef<number | null>(null);
  const longFired = React.useRef(false);
  const moved = React.useRef(false);
  // A drag still emits a trailing click; without this the row would open its
  // app (or expand its group) the moment the swipe ends.
  const dragged = React.useRef(false);

  const clearTimer = () => {
    if (longTimer.current) {
      window.clearTimeout(longTimer.current);
      longTimer.current = null;
    }
  };
  React.useEffect(() => clearTimer, []);

  const closeRow = () => {
    animate(x, 0, IOS_SPRING_SNAP);
    setOpen(false);
  };

  return (
    <div className="relative">
      <motion.div className="absolute inset-y-0 right-0 flex items-stretch gap-1.5" style={{ opacity: actionsOpacity }}>
        <button
          type="button"
          aria-label={optionsLabel}
          onClick={() => {
            closeRow();
            onOptions();
          }}
          className="w-[58px] rounded-[18px] bg-[#3a3a3c] text-white flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform"
        >
          <Settings2 className="w-4 h-4" />
          <span className="text-[9px] font-semibold">Options</span>
        </button>
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => {
            closeRow();
            onClear();
          }}
          className="w-[58px] rounded-[18px] bg-[#ff3b30] text-white flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform"
        >
          <Trash2 className="w-4 h-4" />
          <span className="text-[9px] font-semibold">Clear</span>
        </button>
      </motion.div>

      <motion.div
        drag="x"
        data-testid={testId}
        style={{ x, ...CARD_STYLE }}
        dragConstraints={{ left: -134, right: 0 }}
        dragElastic={0.06}
        dragMomentum={false}
        onDragStart={() => {
          moved.current = true;
          dragged.current = true;
          clearTimer();
        }}
        onDragEnd={(_, info) => {
          const shouldOpen = info.offset.x < -50 || info.velocity.x < -380;
          animate(x, shouldOpen ? -128 : 0, IOS_SPRING_SNAP);
          setOpen(shouldOpen);
        }}
        onPointerDown={() => {
          moved.current = false;
          dragged.current = false;
          longFired.current = false;
          clearTimer();
          if (!onLongPress) return;
          longTimer.current = window.setTimeout(() => {
            longTimer.current = null;
            if (moved.current) return;
            longFired.current = true;
            onLongPress();
          }, 520);
        }}
        onPointerUp={clearTimer}
        onPointerCancel={clearTimer}
        onPointerLeave={clearTimer}
        onClick={() => {
          if (dragged.current) {
            dragged.current = false;
            return;
          }
          if (open) return closeRow();
          if (longFired.current) {
            longFired.current = false;
            return;
          }
          onTap();
        }}
        className="relative rounded-[22px] border border-white/10 px-3 py-2.5 flex items-start gap-2.5 cursor-pointer"
      >
        {children}
      </motion.div>
    </div>
  );
};

const IconAction: React.FC<{
  icon: React.ElementType;
  label: string;
  detail?: string;
  tone?: 'default' | 'danger';
  onClick: () => void;
}> = ({ icon: Icon, label, detail, tone = 'default', onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl border text-left transition-colors active:scale-[0.99] ${
      tone === 'danger'
        ? 'bg-[#ff3b30]/12 border-[#ff3b30]/25 text-[#ff6961]'
        : 'bg-white/[0.07] border-white/10 text-white'
    }`}
  >
    <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0">
      <Icon className="w-3.5 h-3.5" />
    </span>
    <span className="flex-1 leading-tight">
      <span className="block text-[12px] font-semibold">{label}</span>
      {detail && <span className="block text-[10px] text-white/45">{detail}</span>}
    </span>
  </button>
);

export const NotificationCenter: React.FC = () => {
  const {
    isNotificationCenterOpen,
    toggleNotificationCenter,
    notifications,
    addNotification,
    dismissNotification,
    clearAllNotifications,
    openApp,
    notificationMuted,
    muteApp,
    unmuteApp,
    deliverQuietly,
    setDeliverQuietly
  } = useOSStore();

  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const offset = useMotionValue(0);
  const panelY = useTransform(offset, [0, 1], ['-100%', '0%']);
  const dimOpacity = useTransform(offset, [0, 1], [0, 0.6]);

  const [active, setActive] = React.useState(false);
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
  const [optionsFor, setOptionsFor] = React.useState<OSNotification | null>(null);
  const [richFor, setRichFor] = React.useState<OSNotification | null>(null);
  const [playing, setPlaying] = React.useState(true);
  const [rsvp, setRsvp] = React.useState<'none' | 'accepted' | 'declined'>('none');

  useMotionValueEvent(offset, 'change', (value) => {
    const next = value > 0.002;
    setActive((prev) => (prev === next ? prev : next));
  });

  React.useEffect(() => {
    if (isNotificationCenterOpen) {
      setActive(true);
      animate(offset, 1, IOS_SPRING_FAST);
    } else {
      animate(offset, 0, { duration: 0.26, ease: IOS_EASE }).then(() => setActive(false));
      setExpanded({});
      setOptionsFor(null);
      setRichFor(null);
    }
  }, [isNotificationCenterOpen, offset]);

  // Public hook for demos: window.pushNotification({ app, title, body, time })
  React.useEffect(() => {
    const push = (payload: { app?: string; title?: string; body?: string; time?: string } = {}) => {
      const notif = buildNotification(payload);
      addNotification(notif);
      return notif;
    };
    (window as unknown as { pushNotification?: typeof push }).pushNotification = push;
    return () => {
      const target = window as unknown as { pushNotification?: typeof push };
      if (target.pushNotification === push) delete target.pushNotification;
    };
  }, [addNotification]);

  const height = () => panelRef.current?.getBoundingClientRect().height || window.innerHeight;

  const startOpenDrag = (event: React.PointerEvent) => {
    if (isNotificationCenterOpen) return;
    event.preventDefault();
    const startY = event.clientY;
    const startedAt = performance.now();
    const panelHeight = height();
    let dy = 0;

    setActive(true);
    const onMove = (moveEvent: PointerEvent) => {
      dy = moveEvent.clientY - startY;
      const raw = dy / panelHeight;
      offset.set(raw <= 1 ? clamp(raw, 0, 1) : 1 + (raw - 1) * 0.16);
    };
    const finish = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      const velocity = dy / Math.max(1, performance.now() - startedAt);
      if (offset.get() > 0.3 || velocity > 0.5) toggleNotificationCenter(true);
      else animate(offset, 0, { duration: 0.2, ease: IOS_EASE }).then(() => setActive(false));
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  };

  // Swipe up anywhere on the panel to dismiss. The gesture only claims the
  // vertical drag when the notification list has nowhere left to scroll, so a
  // long list still scrolls normally under the finger.
  const startCloseDrag = (event: React.PointerEvent) => {
    if (!isNotificationCenterOpen) return;
    const target = event.target as HTMLElement;
    if (target.closest('button, input, textarea, a')) return;
    const list = target.closest('[data-testid="nc-list"]') as HTMLElement | null;
    const startY = event.clientY;
    const startedAt = performance.now();
    const panelHeight = height();
    const startOffset = offset.get();
    let last = startOffset;
    let dy = 0;
    let mode: 'pending' | 'panel' | 'scroll' = 'pending';

    const onMove = (moveEvent: PointerEvent) => {
      dy = moveEvent.clientY - startY;
      if (mode === 'pending') {
        if (Math.abs(dy) < 8) return;
        if (list) {
          const maxScroll = list.scrollHeight - list.clientHeight;
          // Finger up = scroll down the list; finger down = scroll back to top.
          const canScroll = dy < 0 ? list.scrollTop < maxScroll - 2 : list.scrollTop > 2;
          if (canScroll) {
            mode = 'scroll';
            return;
          }
        }
        mode = 'panel';
      }
      if (mode !== 'panel') return;
      last = clamp(startOffset + dy / panelHeight, 0, 1.02);
      offset.set(last);
    };
    const finish = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      if (mode !== 'panel') return;
      const velocity = (last - startOffset) / Math.max(1, performance.now() - startedAt);
      if (last < 0.88 || velocity < -0.35 || dy < -56) toggleNotificationCenter(false);
      else animate(offset, 1, IOS_SPRING_FAST);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  };

  const groups = React.useMemo(() => {
    const map = new Map<string, OSNotification[]>();
    notifications.forEach((notif) => {
      const list = map.get(notif.appId) || [];
      list.push(notif);
      map.set(notif.appId, list);
    });
    return Array.from(map.entries()).map(([appId, items]) => ({ appId, items }));
  }, [notifications]);

  const now = new Date();
  const timeString = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const dateString = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const isMuted = (appId: string) => (notificationMuted[appId] || 0) > Date.now();

  const openNotification = (notif: OSNotification) => {
    dismissNotification(notif.id);
    toggleNotificationCenter(false);
    openApp(notif.appId);
  };

  const sendTestNotification = () => {
    const template = RANDOM_TEMPLATES[Math.floor(Math.random() * RANDOM_TEMPLATES.length)];
    addNotification(buildNotification(template));
  };

  const optionsMuted = optionsFor ? isMuted(optionsFor.appId) : false;

  return (
    <>
      {/* Top-centre pull-down hotspot (Control Center owns the top-right corner) */}
      <div
        data-testid="nc-hotspot"
        onPointerDown={startOpenDrag}
        style={{ touchAction: 'none' }}
        className={`absolute top-0 left-0 z-[124] w-[58%] h-[58px] ${isNotificationCenterOpen ? 'pointer-events-none' : ''}`}
      />

      <div className={`absolute inset-0 z-[105] ${active ? '' : 'pointer-events-none'}`} aria-hidden={!active}>
        <motion.div
          style={{ opacity: dimOpacity, pointerEvents: active ? 'auto' : 'none' }}
          onClick={() => toggleNotificationCenter(false)}
          className="absolute inset-0 bg-black"
        />

        <motion.div
          ref={panelRef}
          data-testid="nc-panel"
          onPointerDown={startCloseDrag}
          style={{ y: panelY, pointerEvents: active ? 'auto' : 'none' }}
          className="absolute inset-0 flex flex-col overflow-hidden select-none"
        >
          <div
            className="absolute inset-0 -z-10"
            style={{
              background: 'linear-gradient(180deg, rgba(10,12,18,0.86) 0%, rgba(11,13,20,0.8) 55%, rgba(8,10,16,0.9) 100%)',
              backdropFilter: 'blur(46px) saturate(180%)',
              WebkitBackdropFilter: 'blur(46px) saturate(180%)'
            }}
          />

          {/* Header, drag anywhere on the panel dismisses; this is the grab area */}
          <div
            className="shrink-0 px-5 pt-11 pb-2"
            data-testid="nc-header"
            style={{ touchAction: 'none' }}
          >
            <div className="flex flex-col items-center">
              <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-white/55">
                {dateString}
              </span>
              <span className="text-[46px] leading-none font-light tracking-tight text-white mt-1">
                {timeString.replace(/\s?[AP]M/i, '')}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-white/60" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
                  Notifications
                </span>
                {notifications.length > 0 && (
                  <span className="text-[10px] font-bold px-1.5 rounded-full bg-white/15 text-white/85">
                    {notifications.length}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Send test notification"
                  data-testid="nc-test-notification"
                  onClick={sendTestNotification}
                  className="w-7 h-7 rounded-full bg-white/10 border border-white/12 flex items-center justify-center active:scale-90 transition-transform"
                >
                  <Bell className="w-3.5 h-3.5 text-white/80" />
                </button>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear all notifications"
                    onClick={clearAllNotifications}
                    className="w-7 h-7 rounded-full bg-white/10 border border-white/12 flex items-center justify-center active:scale-90 transition-transform"
                  >
                    <X className="w-3.5 h-3.5 text-white/80" strokeWidth={2.5} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Scrollable history */}
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-2 pb-6" data-testid="nc-list">
            {notifications.length === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center gap-2 text-white/40">
                <Bell className="w-7 h-7 opacity-60" />
                <span className="text-[11px] font-medium">No Notifications</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {groups.map((group) => {
                  const latest = group.items[0];
                  const isExpanded = !!expanded[group.appId];
                  const muted = isMuted(group.appId);

                  if (group.items.length === 1) {
                    return (
                      <SwipeRow
                        key={latest.id}
                        optionsLabel={`Options for ${latest.appName}`}
                        clearLabel={`Clear ${latest.appName}`}
                        testId={`nc-row-${latest.appId}`}
                        onOptions={() => setOptionsFor(latest)}
                        onClear={() => dismissNotification(latest.id)}
                        onTap={() => openNotification(latest)}
                        onLongPress={() => setRichFor(latest)}
                      >
                        <AppBadge notif={latest} />
                        <CardText notif={latest} muted={muted} />
                      </SwipeRow>
                    );
                  }

                  if (!isExpanded) {
                    return (
                      <div key={group.appId} className="relative pt-1.5">
                        <div className="absolute top-0 inset-x-3 h-3 rounded-t-[18px] bg-white/[0.09]" />
                        <div className="absolute top-[3px] inset-x-1.5 h-3 rounded-t-[20px] bg-white/[0.06]" />
                        <SwipeRow
                          optionsLabel={`Options for ${latest.appName}`}
                          clearLabel={`Clear ${latest.appName} group`}
                          testId={`nc-group-${group.appId}`}
                          onOptions={() => setOptionsFor(latest)}
                          onClear={() => group.items.forEach((item) => dismissNotification(item.id))}
                          onTap={() => setExpanded((prev) => ({ ...prev, [group.appId]: true }))}
                          onLongPress={() => setRichFor(latest)}
                        >
                          <AppBadge notif={latest} />
                          <CardText notif={latest} count={group.items.length} muted={muted} />
                        </SwipeRow>
                      </div>
                    );
                  }

                  return (
                    <div key={group.appId} className="rounded-[24px] border border-white/10 p-2 space-y-2" style={CARD_STYLE}>
                      <div className="flex items-center gap-2 px-1 pt-1">
                        <AppBadge notif={latest} size={26} />
                        <span className="text-[11px] font-semibold text-white/70">{latest.appName}</span>
                        <span className="text-[10px] text-white/40">{group.items.length} notifications</span>
                        {muted && (
                          <span className="text-[9px] font-semibold px-1.5 rounded-full bg-white/10 text-white/55 flex items-center gap-0.5">
                            <BellOff className="w-2.5 h-2.5" />
                            Muted
                          </span>
                        )}
                        <div className="ml-auto flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={`Clear ${latest.appName} group`}
                            onClick={() => group.items.forEach((item) => dismissNotification(item.id))}
                            className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center active:scale-90"
                          >
                            <Trash2 className="w-3 h-3 text-white/70" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpanded((prev) => ({ ...prev, [group.appId]: false }))}
                            className="px-2 py-1 rounded-full bg-white/10 text-[10px] font-semibold text-white/80"
                          >
                            Show Less
                          </button>
                        </div>
                      </div>

                      {group.items.map((notif) => (
                        <SwipeRow
                          key={notif.id}
                          optionsLabel={`Options for ${notif.appName}`}
                          clearLabel={`Clear ${notif.appName}`}
                          testId={`nc-item-${notif.id}`}
                          onOptions={() => setOptionsFor(notif)}
                          onClear={() => dismissNotification(notif.id)}
                          onTap={() => openNotification(notif)}
                          onLongPress={() => setRichFor(notif)}
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-white/30 mt-3 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-[12px] font-semibold text-white truncate">{notif.title}</p>
                              <span className="text-[10px] text-white/40 ml-auto shrink-0">{notif.time}</span>
                            </div>
                            <p className="text-[11px] text-white/65 leading-snug" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                              {notif.body}
                            </p>
                          </div>
                        </SwipeRow>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div
            className="shrink-0 pt-1.5 flex flex-col items-center gap-1 text-white/35"
            style={{ paddingBottom: 'calc(var(--home-indicator-h) + 4px)', touchAction: 'none' }}
            data-testid="nc-footer"
            onClick={() => toggleNotificationCenter(false)}
          >
            <span className="h-1 w-9 rounded-full bg-white/30" />
            <span className="text-[10px] font-medium flex items-center gap-1">
              <ChevronUp className="w-3 h-3" />
              Swipe up to close
            </span>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {optionsFor && (
          <motion.div
            key={`options-${optionsFor.id}`}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={IOS_SPRING_FAST}
            className={SHEET_CLASS}
            style={SHEET_STYLE}
            data-testid="nc-options-sheet"
          >
            <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-white/25" />
            <div className="flex items-center gap-2 pb-3">
              <AppBadge notif={optionsFor} size={30} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold truncate">{optionsFor.appName}</p>
                <p className="text-[10px] text-white/45">
                  {optionsMuted
                    ? `Muted until ${formatMuted(notificationMuted[optionsFor.appId])}`
                    : 'Notifications allowed'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close options"
                onClick={() => setOptionsFor(null)}
                className="w-7 h-7 rounded-full bg-white/12 flex items-center justify-center active:scale-90"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {optionsMuted ? (
                <IconAction
                  icon={Bell}
                  label="Unmute notifications"
                  detail="Resume banners and sounds for this app"
                  onClick={() => {
                    unmuteApp(optionsFor.appId);
                    setOptionsFor(null);
                  }}
                />
              ) : (
                <>
                  <IconAction
                    icon={Clock3}
                    label="Mute for 1 Hour"
                    detail="Banners stay quiet until then"
                    onClick={() => {
                      muteApp(optionsFor.appId, 60 * 60 * 1000);
                      setOptionsFor(null);
                    }}
                  />
                  <IconAction
                    icon={Clock3}
                    label="Mute for Today"
                    detail={`Until ${formatMuted(Date.now() + muteUntilEndOfDay())}`}
                    onClick={() => {
                      muteApp(optionsFor.appId, muteUntilEndOfDay());
                      setOptionsFor(null);
                    }}
                  />
                </>
              )}

              <IconAction
                icon={deliverQuietly ? Bell : BellOff}
                label="Deliver Quietly"
                detail={deliverQuietly ? 'On, banners suppressed everywhere' : 'Off, notifications arrive normally'}
                onClick={() => setDeliverQuietly(!deliverQuietly)}
              />

              <IconAction
                icon={Settings2}
                label="View Settings"
                detail="Open notification settings"
                onClick={() => {
                  setOptionsFor(null);
                  toggleNotificationCenter(false);
                  openApp('settings');
                }}
              />

              <IconAction
                icon={Trash2}
                label="Clear notification"
                tone="danger"
                onClick={() => {
                  dismissNotification(optionsFor.id);
                  setOptionsFor(null);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {richFor && (
          <motion.div
            key={`rich-${richFor.id}`}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={IOS_SPRING_FAST}
            className={SHEET_CLASS}
            style={SHEET_STYLE}
            data-testid="nc-rich-sheet"
          >
            <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-white/25" />
            <div className="flex items-center gap-2 pb-3">
              <AppBadge notif={richFor} size={30} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold truncate">{richFor.appName}</p>
                <p className="text-[10px] text-white/45">{richFor.time}</p>
              </div>
              <button
                type="button"
                aria-label="Close notification"
                onClick={() => setRichFor(null)}
                className="w-7 h-7 rounded-full bg-white/12 flex items-center justify-center active:scale-90"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-[14px] font-semibold">{richFor.title}</p>
            <p className="text-[12px] text-white/65 leading-snug mt-1">{richFor.body}</p>

            {richFor.appId === 'calendar' && (
              <div className="mt-3 space-y-2">
                <div className="rounded-2xl bg-white/[0.07] border border-white/10 px-3 py-2.5 flex items-center gap-2.5">
                  <CalendarIcon className="w-4 h-4 text-rose-400" />
                  <div className="text-[11px]">
                    <p className="font-semibold text-white">Today · 3:30 PM – 4:15 PM</p>
                    <p className="text-white/45">Google Meet · 4 invited</p>
                  </div>
                </div>
                {rsvp === 'none' ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRsvp('accepted');
                        dismissNotification(richFor.id);
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-full bg-[#30d158] text-black text-[12px] font-semibold py-2 active:scale-95 transition-transform"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRsvp('declined');
                        dismissNotification(richFor.id);
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-full bg-white/10 text-white text-[12px] font-semibold py-2 active:scale-95 transition-transform"
                    >
                      <CalendarX className="w-4 h-4" />
                      Decline
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] font-semibold text-[#30d158]">
                    {rsvp === 'accepted' ? 'Accepted, added to your calendar.' : 'Declined, the organiser was notified.'}
                  </p>
                )}
              </div>
            )}

            {richFor.appId === 'music' && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white/[0.07] border border-white/10 p-3">
                <div className="w-12 h-12 rounded-[12px] bg-gradient-to-tr from-fuchsia-500 via-rose-500 to-orange-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-semibold truncate">Deep Work · Lo-Fi Focus</p>
                  <p className="text-[10px] text-white/45">Abinash’s Mix</p>
                </div>
                <button type="button" aria-label="Previous track" className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center active:scale-90">
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={playing ? 'Pause' : 'Play'}
                  onClick={() => setPlaying((value) => !value)}
                  className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center active:scale-90 transition-transform"
                >
                  {playing ? <Pause className="w-4 h-4" fill="currentColor" /> : <Play className="w-4 h-4" fill="currentColor" />}
                </button>
                <button type="button" aria-label="Next track" className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center active:scale-90">
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  dismissNotification(richFor.id);
                  setRichFor(null);
                  toggleNotificationCenter(false);
                  openApp(richFor.appId);
                }}
                className="flex-1 rounded-full bg-white/12 border border-white/10 py-2 text-[12px] font-semibold active:scale-95 transition-transform"
              >
                Open {richFor.appName}
              </button>
              <button
                type="button"
                onClick={() => {
                  dismissNotification(richFor.id);
                  setRichFor(null);
                }}
                className="w-11 rounded-full bg-white/12 border border-white/10 flex items-center justify-center active:scale-95 transition-transform"
                aria-label="Clear notification"
              >
                <Trash2 className="w-4 h-4 text-white/75" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
