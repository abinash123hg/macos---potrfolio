import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useOSStore } from '../../store/useOSStore';
import { APPS_REGISTRY } from '../../data/appsRegistry';
import { AppId } from '../../types';
import { IOS_SPRING, IOS_SPRING_FAST, swallowNextClick } from '../../utils/motion';
import { sound } from '../../utils/audioHaptics';
import { AppIconGlyph } from '../ui/AppIconGlyph';

const CARD_WIDTH = 210;

/**
 * A real snapshot: the live window's DOM is cloned (not remounted), so the card
 * shows exactly what the app is displaying — its own text, images and scroll
 * position — without a second copy of its state, timers or media running.
 */
const buildSnapshot = (appId: AppId, live: HTMLElement, slot: HTMLElement): boolean => {
  const rect = live.getBoundingClientRect();
  if (!rect.width || !rect.height || !slot.clientWidth) return false;

  const clone = live.cloneNode(true) as HTMLElement;
  clone.setAttribute('data-switcher-snapshot', appId);
  clone.classList.add('ios-switcher-snapshot');
  clone.removeAttribute('data-app-window');
  clone.removeAttribute('data-testid');
  clone.removeAttribute('id');
  clone.removeAttribute('inert');
  clone.setAttribute('aria-hidden', 'true');
  clone.querySelectorAll('[id],[data-testid]').forEach((el) => {
    el.removeAttribute('id');
    el.removeAttribute('data-testid');
  });

  const scale = slot.clientWidth / rect.width;
  clone.style.position = 'absolute';
  clone.style.left = '0';
  clone.style.top = '0';
  clone.style.width = `${rect.width}px`;
  clone.style.height = `${rect.height}px`;
  clone.style.transform = `scale(${scale})`;
  clone.style.transformOrigin = 'top left';
  clone.style.opacity = '1';
  clone.style.borderRadius = '0';
  clone.style.pointerEvents = 'none';

  // A cloned <video autoplay> would start a second playback stream.
  clone.querySelectorAll('video,audio').forEach((node) => {
    node.removeAttribute('autoplay');
    (node as HTMLMediaElement).pause();
  });

  slot.appendChild(clone);
  return true;
};

/* Fallback for apps that are not mounted any more (evicted from the window
   cache): a small, deliberately abstract preview from the app's own identity. */
const CardPreview: React.FC<{ appId: AppId }> = ({ appId }) => {
  const app = APPS_REGISTRY.find((item) => item.id === appId);
  if (!app) return null;

  return (
    <div className="relative flex-1 min-h-0 overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-br ${app.gradient} opacity-90`} />
      <div className="absolute inset-0 bg-black/25" />
      <div
        className="absolute -right-16 -top-10 w-56 h-56 rounded-full blur-3xl opacity-40"
        style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.85), transparent 60%)' }}
      />
      <div className="relative h-full flex flex-col p-4 text-white">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-[7px] bg-white/20 backdrop-blur-md flex items-center justify-center">
            <AppIconGlyph name={app.iconName} className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-[11px] font-semibold tracking-wide text-white/85">{app.name}</span>
        </div>
        <div className="mt-auto space-y-2">
          <div className="h-2.5 w-3/4 rounded-full bg-white/35" />
          <div className="h-2.5 w-1/2 rounded-full bg-white/22" />
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="h-14 rounded-xl bg-white/14 border border-white/15" />
            <div className="h-14 rounded-xl bg-white/10 border border-white/12" />
          </div>
          <div className="h-2 w-2/3 rounded-full bg-white/20" />
        </div>
      </div>
    </div>
  );
};

export const AppSwitcher: React.FC = () => {
  const { isAppSwitcherOpen, toggleAppSwitcher, runningApps, activeApp, openApp, killApp, closeApp } =
    useOSStore();
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const draggedRef = React.useRef(false);
  const slotsRef = React.useRef<Record<string, HTMLDivElement | null>>({});
  const [snapped, setSnapped] = React.useState<string[]>([]);

  // Snapshot after the cards have painted; the live windows are still in the
  // tree behind the switcher, so their DOM can be cloned straight into them.
  // Windows for background apps mount in the same frame, so a second pass
  // catches the ones that were not in the DOM yet.
  React.useEffect(() => {
    if (!isAppSwitcherOpen) {
      setSnapped([]);
      return;
    }
    const collected: string[] = [];
    const pass = () => {
      for (const appId of runningApps) {
        if (collected.includes(appId)) continue;
        const slot = slotsRef.current[appId];
        const live = document.querySelector<HTMLElement>(`[data-app-window="${appId}"]`);
        if (!slot || !live) continue;
        slot.replaceChildren();
        if (buildSnapshot(appId, live, slot)) collected.push(appId);
      }
      setSnapped([...collected]);
    };
    pass();
    const retry = window.setTimeout(pass, 260);
    return () => {
      window.clearTimeout(retry);
      for (const appId of Object.keys(slotsRef.current)) {
        slotsRef.current[appId]?.replaceChildren();
      }
    };
  }, [isAppSwitcherOpen, runningApps]);

  // Centre the card for the app the user came from without using scrollIntoView
  // (which can scroll the device viewport itself).
  React.useEffect(() => {
    if (!isAppSwitcherOpen) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const index = activeApp ? runningApps.indexOf(activeApp) : 0;
    const card = scroller.querySelector<HTMLElement>(`[data-switcher-card="${runningApps[index] ?? runningApps[0]}"]`);
    if (!card) return;
    scroller.scrollLeft = card.offsetLeft - (scroller.clientWidth - card.clientWidth) / 2;
  }, [isAppSwitcherOpen, activeApp, runningApps]);

  const dismissToHome = () => {
    if (activeApp) closeApp();
    else toggleAppSwitcher();
  };

  // The switcher covers the home bar, so the swipe up that goes home has to be
  // read here. Gestures that start on a card belong to that card.
  const swipe = React.useRef<{ y: number; x: number; t: number; onCard: boolean } | null>(null);

  const endSwipe = (event: React.PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || start.onCard) return;
    const travelled = start.y - event.clientY;
    const drift = Math.abs(event.clientX - start.x) + Math.abs(event.clientY - start.y);
    if (travelled > 40 || (drift < 8 && performance.now() - start.t < 500)) {
      // The tap/click that follows would toggle the switcher right back open.
      swallowNextClick();
      dismissToHome();
    }
  };

  return (
    <AnimatePresence>
      {isAppSwitcherOpen && (
      <motion.div
        key="app-switcher"
        data-testid="app-switcher"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="absolute inset-0 z-[115] flex flex-col justify-center select-none"
        style={{
          background: 'rgba(0,0,0,0.38)',
          backdropFilter: 'blur(30px) saturate(140%)',
          WebkitBackdropFilter: 'blur(30px) saturate(140%)'
        }}
        onPointerDown={(event) => {
          const target = event.target as HTMLElement;
          const onCard = !!target.closest('[data-switcher-card]');
          // Claim the gesture so the browser does not cancel it as a pan.
          if (!onCard) event.preventDefault();
          swipe.current = { y: event.clientY, x: event.clientX, t: performance.now(), onCard };
        }}
        onPointerUp={endSwipe}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        {runningApps.length === 0 ? (
          <div className="text-center text-white/55 text-[13px]">No apps open</div>
        ) : (
          <motion.div
            ref={scrollerRef}
            initial={{ y: 26, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={IOS_SPRING}
            className="flex items-stretch gap-3 overflow-x-auto overflow-y-hidden no-scrollbar snap-x snap-mandatory w-full"
            style={{
              touchAction: 'pan-x',
              paddingInline: `calc(50% - ${CARD_WIDTH / 2}px)`,
              paddingBlock: 12
            }}
          >
            <AnimatePresence initial={false}>
              {runningApps.map((appId) => {
                const app = APPS_REGISTRY.find((item) => item.id === appId);
                if (!app) return null;
                const isActive = activeApp === appId;
                return (
                  <motion.div
                    key={appId}
                    data-switcher-card={appId}
                    data-testid={`switcher-card-${appId}`}
                    layout
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ y: -620, opacity: 0, scale: 0.94 }}
                    transition={IOS_SPRING_FAST}
                    drag="y"
                    dragDirectionLock
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={{ top: 0.55, bottom: 0.04 }}
                    dragSnapToOrigin
                    onDragStart={() => {
                      draggedRef.current = false;
                    }}
                    onDrag={(_event, info) => {
                      if (Math.abs(info.offset.y) > 6) draggedRef.current = true;
                    }}
                    onDragEnd={(_event, info) => {
                      if (info.offset.y < -76 || info.velocity.y < -460) {
                        sound.tap();
                        killApp(appId);
                      }
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (draggedRef.current) {
                        draggedRef.current = false;
                        return;
                      }
                      openApp(appId);
                    }}
                    className={`snap-center shrink-0 relative flex flex-col overflow-hidden cursor-pointer ${
                      isActive ? 'ring-2 ring-white/55' : 'ring-1 ring-white/15'
                    }`}
                    style={{
                      touchAction: 'pan-x',
                      width: CARD_WIDTH,
                      height: 512,
                      borderRadius: 26,
                      background: '#101014',
                      boxShadow: '0 24px 60px rgba(0,0,0,0.55)'
                    }}
                  >
                    <div className="flex items-center gap-2 px-4 pt-3.5 pb-3">
                      <div
                        className={`w-[26px] h-[26px] rounded-[8px] bg-gradient-to-b ${app.gradient} flex items-center justify-center text-white`}
                      >
                        <AppIconGlyph name={app.iconName} className="w-4 h-4" />
                      </div>
                      <span className="text-[12px] font-semibold text-white/90 truncate">{app.name}</span>
                      {isActive && (
                        <span className="ml-auto text-[9px] font-semibold uppercase tracking-wider text-white/45">
                          Open
                        </span>
                      )}
                    </div>
                    <div className="relative flex-1 min-h-0 overflow-hidden">
                      <div
                        ref={(el) => {
                          slotsRef.current[appId] = el;
                        }}
                        className="absolute inset-0 pointer-events-none"
                        style={{ visibility: snapped.includes(appId) ? 'visible' : 'hidden' }}
                      />
                      {!snapped.includes(appId) && <CardPreview appId={appId} />}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        <div className="pointer-events-none text-center text-[11px] text-white/40 mt-1">
          Swipe up to close · Tap outside for Home
        </div>
      </motion.div>
      )}
    </AnimatePresence>
  );
};
