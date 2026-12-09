import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, animate, useMotionValue } from 'motion/react';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import { APPS_REGISTRY } from '../../data/appsRegistry';
import { HOME_PAGES } from '../../data/homeLayout';
import { setOSState, useOSStore } from '../../store/useOSStore';
import { IOS_SPRING_FAST, IOS_SPRING_SNAP, clamp, rubberband } from '../../utils/motion';
import { sound } from '../../utils/audioHaptics';
import { HomePage } from '../home/HomePage';
import { AppLibrary } from '../home/AppLibrary';
import { CustomizeHomeSheet } from '../home/CustomizeHomeSheet';
import { IconSurface } from '../home/IconSurface';

const LIBRARY_PAGE = HOME_PAGES; // the App Library is the last page of the pager

interface PagerDrag {
  id: number;
  startX: number;
  startY: number;
  startTrack: number;
  axis: 'x' | 'y' | null;
  lastX: number;
  lastT: number;
  vx: number;
  emptyPress: number | null;
}

export const HomeScreen: React.FC = () => {
  const {
    openApp,
    theme,
    homePageIndex,
    isHomeEditing,
    toggleHomeEditing,
    toggleWidgetGallery,
    placedWidgets,
    setActiveFolderId,
    homeLayout,
    iconAppearance,
    setIconAppearance,
    moveHomeSlot,
    toggleSpotlight
  } = useOSStore();

  const isDark = theme === 'dark';
  const pagerRef = useRef<HTMLDivElement | null>(null);
  const trackX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const [pageWidth, setPageWidth] = useState(0);
  const [activePage, setActivePage] = useState(() => clamp(homePageIndex, 0, HOME_PAGES - 1));
  const activePageRef = useRef(activePage);
  const dragRef = useRef<PagerDrag | null>(null);
  const iconDragging = useRef(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const touchStart = useRef<{ x: number; y: number; at: number } | null>(null);
  const lastPullToggle = useRef(0);

  /**
   * True only while a horizontal page swipe is in flight. Blurred materials on
   * the dock and the App Library are swapped for flat translucency for its
   * duration: a live backdrop blur re-samples on every frame of the slide and
   * that, not the transform, is what made paging feel heavy on a phone.
   */
  const [paging, setPaging] = useState(false);
  const pagingRef = useRef(false);
  const pagingTimer = useRef<number | null>(null);

  const beginPaging = () => {
    if (pagingTimer.current) {
      window.clearTimeout(pagingTimer.current);
      pagingTimer.current = null;
    }
    if (pagingRef.current) return;
    pagingRef.current = true;
    setPaging(true);
  };

  const endPaging = () => {
    if (pagingTimer.current) window.clearTimeout(pagingTimer.current);
    pagingTimer.current = window.setTimeout(() => {
      pagingRef.current = false;
      setPaging(false);
    }, 220);
  };

  useEffect(() => () => {
    if (pagingTimer.current) window.clearTimeout(pagingTimer.current);
  }, []);

  const dockApps = APPS_REGISTRY.filter((app) => app.dock);

  const commitPage = (next: number, animateIt = true) => {
    const target = clamp(next, 0, LIBRARY_PAGE);
    activePageRef.current = target;
    setActivePage(target);
    const width = pagerRef.current?.clientWidth || pageWidth || 1;
    if (animateIt) animate(trackX, -target * width, IOS_SPRING_SNAP);
    else trackX.set(-target * width);
    if (target < HOME_PAGES) setOSState({ homePageIndex: target });
  };

  // Track width follows the device viewport (rotation, desktop resize).
  useEffect(() => {
    const el = pagerRef.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      if (!width) return;
      setPageWidth(width);
      trackX.set(-activePageRef.current * width);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Wallpaper parallax: one composited transform on the wallpaper layer.
  // Writing a CSS variable on `.ios-device-viewport` (the previous approach)
  // invalidated style for the entire device subtree on every pointermove, which
  // is what made the home swipe stutter.
  useEffect(() => {
    const viewport = pagerRef.current?.closest('.ios-device-viewport') as HTMLElement | null;
    const layer = viewport?.querySelector('.ios-home-parallax-layer') as HTMLElement | null;
    if (!layer) return;
    const unsubscribe = trackX.on('change', (value) => {
      const width = pagerRef.current?.clientWidth || 1;
      layer.style.transform = `translate3d(${((value / width) * 8).toFixed(2)}px, 0px, 0px)`;
    });
    return () => {
      unsubscribe();
      layer.style.transform = 'translate3d(0px, 0px, 0px)';
    };
  }, [trackX]);

  // External page changes (e.g. dot taps from other surfaces) stay in sync.
  useEffect(() => {
    if (activePageRef.current === LIBRARY_PAGE) return;
    if (homePageIndex === activePageRef.current) return;
    commitPage(clamp(homePageIndex, 0, HOME_PAGES - 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homePageIndex]);

  // iOS opens Spotlight on a downward pull. Both the pointer path and the
  // touch events call this; the timestamp keeps a double delivery from
  // opening and immediately closing the overlay.
  const openSpotlightFromPull = () => {
    if (Date.now() - lastPullToggle.current < 700) return;
    lastPullToggle.current = Date.now();
    sound.tap();
    toggleSpotlight();
  };

  // Under touch-action: pan-y the browser can cancel the pointer stream as
  // soon as it claims a vertical pan, so touch events are the reliable
  // fallback for the pull-down gesture.
  const handleTouchStart = (e: React.TouchEvent) => {
    const point = e.touches[0];
    if (!point) return;
    touchStart.current = { x: point.clientX, y: point.clientY, at: performance.now() };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const start = touchStart.current;
    const point = e.touches[0];
    if (!start || !point) return;
    const dy = point.clientY - start.y;
    const dx = point.clientX - start.x;
    if (dy > 0 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      pullY.set(rubberband(dy * 0.55, 260));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    animate(pullY, 0, IOS_SPRING_FAST);
    const point = e.changedTouches[0];
    if (!start || !point) return;
    const dy = point.clientY - start.y;
    const dx = point.clientX - start.x;
    if (dy > 64 && Math.abs(dy) > Math.abs(dx) * 1.2) openSpotlightFromPull();
  };

  const clearEmptyPress = (drag: PagerDrag) => {
    if (drag.emptyPress !== null) {
      window.clearTimeout(drag.emptyPress);
      drag.emptyPress = null;
    }
  };

  const beginDrag = (e: React.PointerEvent) => {
    if (iconDragging.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (isHomeEditing && target.closest('[data-home-icon]')) return;

    const drag: PagerDrag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTrack: trackX.get(),
      axis: null,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
      emptyPress: null
    };

    // Long-press on empty wallpaper enters jiggle mode (iOS 18 behaviour).
    if (!isHomeEditing && !target.closest('[data-home-icon]') && !target.closest('button')) {
      drag.emptyPress = window.setTimeout(() => {
        drag.emptyPress = null;
        sound.tap();
        toggleHomeEditing(true);
      }, 540);
    }
    dragRef.current = drag;

    /*
      Capture is deliberately NOT taken here. The pager wraps every home icon,
      so capturing on pointerdown retargets the pointerup (and the click derived
      from it) to the pager itself, the icon's onClick never fired and tapping
      an app did nothing. Capture is taken in moveDrag instead, once the gesture
      is confirmed as a horizontal page swipe.
    */
  };

  const moveDrag = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.axis) {
      if (Math.abs(dx) > 8 && Math.abs(dx) >= Math.abs(dy)) {
        drag.axis = 'x';
        clearEmptyPress(drag);
        beginPaging();
        // Take the pointer now that this is definitively a page swipe, so
        // lifting outside the pager still delivers pointerup and the page
        // settles instead of freezing mid-slide.
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* Older Safari: capture is best-effort. */
        }
      } else if (dy > 10 && Math.abs(dy) > Math.abs(dx)) {
        drag.axis = 'y';
        clearEmptyPress(drag);
      } else {
        if (Math.hypot(dx, dy) > 8) clearEmptyPress(drag);
        return;
      }
    }

    const width = pagerRef.current?.clientWidth || 1;
    const now = performance.now();
    const dt = now - drag.lastT;
    if (dt > 10) {
      drag.vx = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = now;
    }

    if (drag.axis === 'x') {
      let next = drag.startTrack + dx;
      const max = 0;
      const min = -LIBRARY_PAGE * width;
      if (next > max) next = max + rubberband(next - max, width);
      else if (next < min) next = min + rubberband(next - min, width);
      trackX.set(next);
    } else if (dy > 0) {
      pullY.set(rubberband(dy * 0.55, 260));
    }
  };

  const finishDrag = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    dragRef.current = null;
    clearEmptyPress(drag);
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      /* ignore */
    }
    const width = pagerRef.current?.clientWidth || 1;

    if (drag.axis === 'x') {
      const moved = trackX.get() - drag.startTrack;
      const velocity = drag.vx;
      let next = activePageRef.current;
      if (velocity < -0.5) next += 1;
      else if (velocity > 0.5) next -= 1;
      else if (moved < -width * 0.3) next += 1;
      else if (moved > width * 0.3) next -= 1;
      commitPage(next);
      endPaging();
    } else if (drag.axis === 'y') {
      const pulled = e.clientY - drag.startY;
      animate(pullY, 0, IOS_SPRING_FAST);
      if (pulled > 64) openSpotlightFromPull();
    }
    endPaging();
  };

  const openFolderById = (id: string) => setActiveFolderId(id);

  const slotsFor = (page: number) => homeLayout.filter((slot) => slot.page === page);
  const widgetsFor = (page: number) => placedWidgets.filter((widget) => widget.page === page);


  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault();
        toggleHomeEditing(!isHomeEditing);
      }}
      data-paging={paging ? 'true' : undefined}
      className="ios-wallpaper-text iphone-home-screen relative flex-1 min-h-0 w-full flex flex-col select-none overflow-hidden"
    >
      <h1 className="sr-only">Abinash Swain, AI/ML Portfolio</h1>

      {/* Edit-mode toolbar (jiggle mode) */}
      <AnimatePresence>
        {isHomeEditing && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={IOS_SPRING_FAST}
            data-testid="home-edit-toolbar"
            className="flex items-center justify-between px-0.5 h-[30px] mb-[2px] shrink-0 z-40"
          >
            <div className="flex items-center gap-1.5">
              <button
                data-testid="home-add-widget"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWidgetGallery(true);
                }}
                className="flex items-center gap-[5px] h-[28px] px-3 rounded-full bg-white/20 backdrop-blur-xl text-white text-[12px] font-semibold active:scale-95 transition-transform"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.6]" />
                <span>Add Widget</span>
              </button>
              <button
                data-testid="home-customize"
                onClick={(e) => {
                  e.stopPropagation();
                  setCustomizeOpen(true);
                }}
                className="flex items-center gap-[5px] h-[28px] px-3 rounded-full bg-white/20 backdrop-blur-xl text-white text-[12px] font-semibold active:scale-95 transition-transform"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 stroke-[2.4]" />
                <span>Customize</span>
              </button>
            </div>
            <button
              data-testid="home-done"
              onClick={(e) => {
                e.stopPropagation();
                toggleHomeEditing(false);
              }}
              className="h-[28px] px-3 rounded-full bg-white/20 backdrop-blur-xl text-white text-[13px] font-semibold active:scale-95 transition-transform"
            >
              Done
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Swipeable pager: three home pages + App Library */}
      <div
        ref={pagerRef}
        data-testid="home-pager"
        className="relative flex-1 min-h-0 w-full overflow-hidden"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={beginDrag}
        onPointerMove={moveDrag}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <motion.div
          data-testid="home-track"
          className="absolute inset-y-0 left-0 flex"
          style={{
            x: trackX,
            y: pullY,
            willChange: 'transform',
            width: pageWidth ? pageWidth * (HOME_PAGES + 1) : `${(HOME_PAGES + 1) * 100}%`
          }}
        >
          {Array.from({ length: HOME_PAGES }).map((_, page) => (
            <HomePage
              key={page}
              page={page}
              slots={slotsFor(page)}
              widgets={widgetsFor(page)}
              appearance={iconAppearance}
              editing={isHomeEditing}
              isDark={isDark}
              onOpenApp={openApp}
              onOpenFolder={openFolderById}
              onIconDragState={(dragging) => {
                iconDragging.current = dragging;
              }}
              onDropSlot={moveHomeSlot}
            />
          ))}
          <div className="relative h-full min-w-0 flex-1">
            <AppLibrary appearance={iconAppearance} onOpenApp={openApp} />
          </div>
        </motion.div>

        {/* iOS 18 Search pill */}
        {activePage < HOME_PAGES && (
          <button
            data-testid="home-search-pill"
            onClick={() => {
              sound.tap();
              toggleSpotlight();
            }}
            className="absolute left-1/2 -translate-x-1/2 z-[15] flex items-center gap-1 h-[24px] px-3 rounded-full bg-black/25 backdrop-blur-xl border border-white/15 text-white/85 text-[11px] font-medium active:scale-95 transition-transform"
            style={{
              // The pager already ends above the dots and dock, so the pill
              // hugs the pager's own bottom edge like iOS 18.
              bottom: '2px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
              backdropFilter: paging ? 'none' : undefined,
              WebkitBackdropFilter: paging ? 'none' : undefined
            }}
            aria-label="Search portfolio"
          >
            <Search className="w-[11px] h-[11px]" strokeWidth={2.6} />
            Search
          </button>
        )}
      </div>

      {/* Page dots (the App Library has none, exactly like iOS) */}
      <div
        data-testid="home-dots"
        className={`shrink-0 flex items-center justify-center transition-opacity duration-200 ${
          activePage === LIBRARY_PAGE ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        style={{ height: 'var(--ios-dots-row,24px)', gap: 'var(--ios-dots-gap,9px)' }}
      >
        {Array.from({ length: HOME_PAGES }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => commitPage(i)}
            aria-label={`Go to home screen page ${i + 1}`}
            aria-current={i === activePage}
            className={`w-[7px] h-[7px] rounded-full transition-colors ${
              i === activePage ? 'bg-white' : 'bg-white/35'
            }`}
          />
        ))}
      </div>

      {/* Space reserved for the dock */}
      <div style={{ height: 'var(--ios-dock-reserve)' }} className="shrink-0" aria-hidden="true" />

      {/* Dock */}
      <div
        data-testid="home-dock"
        /*
          `ios-home-dock-surface` carries the real material: blur plus a
          saturation boost. A bare `backdrop-blur-2xl` with no saturate() desaturates
          the wallpaper behind the dock and reads as a frosted box, not glass.
        */
        className="absolute left-[8px] right-[8px] ios-home-dock-surface flex items-center justify-around px-[10px] ios-wallpaper-text"
        style={{
          bottom: 'var(--ios-dock-bottom)',
          height: 'var(--ios-dock-height)',
          borderRadius: 'var(--ios-dock-radius)',
          backdropFilter: paging ? 'none' : undefined,
          WebkitBackdropFilter: paging ? 'none' : undefined,
          backgroundColor: paging ? 'rgba(255,255,255,0.28)' : undefined
        }}
      >
        {dockApps.map((app) => (
          <motion.div
            key={app.id}
            /* Dock icons dim on press and open on pointerup, the same contract
               as the grid: a click derived from mousedown/mouseup can be
               retargeted to an ancestor and vanish. */
            whileTap={{ opacity: 0.6 }}
            onPointerUp={() => {
              if (!isHomeEditing) openApp(app.id);
            }}
            className={`flex flex-col items-center cursor-pointer ${isHomeEditing ? 'animate-jiggle' : ''}`}
          >
            <div className="relative">
              <IconSurface app={app} appearance={iconAppearance} />
              {!isHomeEditing && app.badge != null && (
                <span className="absolute -top-[5px] -right-[5px] min-w-[20px] h-[20px] px-[5px] flex items-center justify-center rounded-full bg-[#ff3b30] text-white text-[12px] font-semibold leading-none shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
                  {app.badge}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <CustomizeHomeSheet
        open={customizeOpen}
        appearance={iconAppearance}
        isDark={isDark}
        onChange={setIconAppearance}
        onClose={() => setCustomizeOpen(false)}
      />
    </div>
  );
};
