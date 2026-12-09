import React from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'motion/react';
import { Check, Plus } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { CcTileActions } from '../control-center/CcTile';
import { ControlGrid } from '../control-center/ControlGrid';
import { ControlCenterHomePage } from '../control-center/ControlCenterHomePage';
import { MediaPage } from '../control-center/MediaPage';
import { ConnectivityPage } from '../control-center/ConnectivityPage';
import { ExpandedConnectivitySheet } from '../control-center/ExpandedConnectivitySheet';
import { ExpandedBrightnessSheet } from '../control-center/ExpandedBrightnessSheet';
import { ExpandedVolumeSheet } from '../control-center/ExpandedVolumeSheet';
import { ExpandedFlashlightSheet } from '../control-center/ExpandedFlashlightSheet';
import { ExpandedFocusSheet } from '../control-center/ExpandedFocusSheet';
import { ExpandedTimerSheet } from '../control-center/ExpandedTimerSheet';
import { ExpandedCalculatorSheet } from '../control-center/ExpandedCalculatorSheet';
import { ControlsGallerySheet } from '../control-center/ControlsGallerySheet';
import { IOS_EASE, IOS_SPRING_FAST, clamp, swallowNextClick } from '../../utils/motion';

const OPEN_DISTANCE = 210;
const PAGE_STEP = 260;

export const ControlCenter: React.FC = () => {
  const {
    isControlCenterOpen,
    toggleControlCenter,
    controlCenterPage,
    setControlCenterPage,
    ccPages,
    isControlCenterEditing,
    toggleControlCenterEdit,
    isHomeEditing
  } = useOSStore();

  const [activeSheet, setActiveSheet] = React.useState<string | null>(null);
  const [isGalleryOpen, setIsGalleryOpen] = React.useState(false);
  const [visible, setVisible] = React.useState(isControlCenterOpen);
  const [previewPage, setPreviewPage] = React.useState(controlCenterPage);
  const [pageWidth, setPageWidth] = React.useState(0);
  const phase = React.useRef<'closed' | 'drag' | 'open' | 'closing'>('closed');
  const pageAreaRef = React.useRef<HTMLDivElement | null>(null);

  const progress = useMotionValue(isControlCenterOpen ? 1 : 0);
  const dragY = useMotionValue(0);
  const scale = useTransform(progress, [0, 1], [0.86, 1]);
  // The open spring and the follow-the-finger dismiss share one transform, so
  // an interrupted swipe-up continues smoothly from wherever it was released.
  const panelY = useTransform(() => (1 - progress.get()) * -34 + dragY.get());
  const radius = useTransform(progress, [0, 1], [46, 0]);
  const dim = useTransform(() => progress.get() * 0.55 * (1 - Math.min(1, Math.max(0, -dragY.get()) / 320)));

  const pageCount = ccPages.length;
  const page = clamp(previewPage, 0, pageCount - 1);

  // Track the pager viewport width so pages can sit side by side and slide.
  React.useLayoutEffect(() => {
    const measure = () => {
      const width = pageAreaRef.current?.clientWidth || 0;
      setPageWidth(width);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (pageAreaRef.current) observer.observe(pageAreaRef.current);
    return () => observer.disconnect();
  }, [visible]);

  React.useEffect(() => {
    if (isControlCenterOpen) {
      setPreviewPage(controlCenterPage);
      if (phase.current === 'closed' || phase.current === 'closing') {
        phase.current = 'open';
        dragY.set(0);
        setVisible(true);
        animate(progress, 1, IOS_SPRING_FAST);
      }
    } else if (phase.current === 'open') {
      phase.current = 'closing';
      animate(progress, 0, { duration: 0.2, ease: IOS_EASE }).then(() => {
        phase.current = 'closed';
        setVisible(false);
        setActiveSheet(null);
        setIsGalleryOpen(false);
        toggleControlCenterEdit(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isControlCenterOpen]);

  const finishOpen = (targetPage: number) => {
    phase.current = 'open';
    dragY.set(0);
    setPreviewPage(targetPage);
    setControlCenterPage(targetPage);
    toggleControlCenter(true);
    animate(progress, 1, IOS_SPRING_FAST);
  };

  const close = () => {
    if (phase.current === 'closing') return;
    phase.current = 'closing';
    animate(progress, 0, { duration: 0.2, ease: IOS_EASE }).then(() => {
      phase.current = 'closed';
      dragY.set(0);
      setVisible(false);
      setActiveSheet(null);
      setIsGalleryOpen(false);
      toggleControlCenterEdit(false);
      toggleControlCenter(false);
    });
    // Let the panel glide off-screen with the finger's momentum instead of
    // snapping back to rest before the close animation starts.
    animate(dragY, -window.innerHeight * 0.6, { duration: 0.22, ease: IOS_EASE });
  };

  // ---- open from the top-right corner, following the finger -----------------
  // Listeners live on window: the panel mounts as soon as the drag starts, so
  // the hotspot itself is unmounted mid-gesture and cannot hold capture.
  const handleOpenPointerDown = (event: React.PointerEvent) => {
    if (isControlCenterOpen || phase.current === 'drag') return;
    event.preventDefault();
    const startY = event.clientY;
    const startX = event.clientX;
    const startTime = performance.now();
    let dy = 0;
    let dx = 0;
    let targetPage = 0;

    phase.current = 'drag';
    setVisible(true);
    progress.set(0);

    const onMove = (moveEvent: PointerEvent) => {
      dy = Math.max(0, moveEvent.clientY - startY);
      dx = moveEvent.clientX - startX;
      progress.set(clamp(dy / OPEN_DISTANCE, 0, 1));
      targetPage =
        dy > OPEN_DISTANCE * 0.9
          ? clamp(Math.round((dy - OPEN_DISTANCE) / PAGE_STEP), 0, pageCount - 1)
          : 0;
      setPreviewPage(targetPage);
    };

    const finish = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      const elapsed = Math.max(1, performance.now() - startTime);
      const velocity = dy / elapsed;
      const isTap = dy < 6 && Math.abs(dx) < 6 && elapsed < 400;
      if (isTap || dy > OPEN_DISTANCE * 0.3 || velocity > 0.55) {
        finishOpen(targetPage);
      } else {
        phase.current = 'closing';
        animate(progress, 0, { duration: 0.18, ease: IOS_EASE }).then(() => {
          phase.current = 'closed';
          setVisible(false);
        });
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  };

  // ---- page navigation + swipe-up-to-close on the open panel ---------------
  // Vertical swipes dismiss from anywhere (iOS only accepts them from the
  // bottom strip, which is why a normal swipe-up felt dead); horizontal swipes
  // switch pages, and the right-edge dots still jump straight to a page.
  const navRef = React.useRef<{
    startY: number;
    startX: number;
    startTime: number;
    base: number;
    mode: 'vertical' | 'horizontal' | null;
  } | null>(null);
  const [dragOffset, setDragOffset] = React.useState(0);

  const handlePanelPointerDown = (event: React.PointerEvent) => {
    if (isControlCenterEditing) return;
    const target = event.target as HTMLElement;
    // Sliders own the vertical axis of their own tile; everything else,
    // including the tiles themselves, can start a dismiss swipe.
    if (target.closest('[data-cc-slider]') || target.closest('input, a')) return;
    navRef.current = {
      startY: event.clientY,
      startX: event.clientX,
      startTime: performance.now(),
      base: page,
      mode: null
    };
  };

  const handlePanelPointerMove = (event: React.PointerEvent) => {
    const nav = navRef.current;
    if (!nav) return;
    const dy = event.clientY - nav.startY;
    const dx = event.clientX - nav.startX;
    if (!nav.mode) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      nav.mode = Math.abs(dy) >= Math.abs(dx) * 1.1 ? 'vertical' : 'horizontal';
      // Capture only once the gesture has a direction, so a tap still reaches
      // the control under the finger.
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {}
    }
    if (nav.mode === 'vertical') {
      // Up follows the finger; down rubber-bands so it never looks stuck.
      dragY.set(dy < 0 ? dy : dy * 0.12);
      return;
    }
    const atEdge =
      (nav.base === 0 && dx > 0) || (nav.base === pageCount - 1 && dx < 0);
    setDragOffset(atEdge ? dx * 0.28 : dx);
  };

  const handlePanelPointerUp = (event: React.PointerEvent) => {
    const nav = navRef.current;
    navRef.current = null;
    if (!nav) return;
    const dy = event.clientY - nav.startY;
    const dx = event.clientX - nav.startX;
    const elapsed = Math.max(1, performance.now() - nav.startTime);
    const velocity = dy / elapsed;
    const velocityX = dx / elapsed;
    setDragOffset(0);

    // A dismiss swipe can start on a tile; swallow the click it would leave
    // behind so the gesture does not also toggle that control.
    if (nav.mode === 'vertical' && Math.abs(dy) > 8) swallowNextClick();

    // A plain tap on empty space dismisses Control Center, like iOS.
    if (Math.abs(dy) < 6 && Math.abs(dx) < 6 && elapsed < 450) {
      close();
      return;
    }

    if (nav.mode === 'vertical' || Math.abs(dy) > Math.abs(dx)) {
      // Any real upward swipe dismisses, from any page.
      if (dy < -54 || velocity < -0.4) {
        close();
        return;
      }
      animate(dragY, 0, IOS_SPRING_FAST);
      return;
    }

    if (dx < -70 || velocityX < -0.45) {
      const next = Math.min(pageCount - 1, nav.base + 1);
      setControlCenterPage(next);
      setPreviewPage(next);
      return;
    }
    if (dx > 70 || velocityX > 0.45) {
      const next = Math.max(0, nav.base - 1);
      setControlCenterPage(next);
      setPreviewPage(next);
    }
  };

  React.useEffect(() => {
    setPreviewPage(controlCenterPage);
  }, [controlCenterPage]);

  const openPage = (kind: 'music' | 'home' | 'connectivity') => {
    const index = ccPages.findIndex((item) => item.kind === kind);
    if (index >= 0) {
      setControlCenterPage(index);
      setPreviewPage(index);
    }
  };

  const tileActions: CcTileActions = {
    openSheet: (sheet) => setActiveSheet(sheet),
    openPage
  };

  const renderPage = (index: number) => {
    const item = ccPages[index];
    if (!item) return null;
    if (item.kind === 'music') return <MediaPage onOpenVolumeSheet={() => setActiveSheet('volume')} />;
    if (item.kind === 'home') return <ControlCenterHomePage />;
    if (item.kind === 'connectivity') return <ConnectivityPage />;
    return (
      <ControlGrid
        pageIndex={index}
        tiles={item.tiles}
        actions={tileActions}
      />
    );
  };

  return (
    <>
      {/* Corner hotspot: pull down from the top-right to reveal Control Center.
          Suppressed in home jiggle mode, where the edit toolbar's Done button
          sits just under this strip and its taps were being swallowed. */}
      {!visible && !isHomeEditing && (
        <div
          aria-hidden="true"
          data-testid="cc-hotspot"
          className="absolute top-0 right-0 z-[125] w-[42%] h-[58px]"
          style={{ touchAction: 'none' }}
          onPointerDown={handleOpenPointerDown}
        />
      )}

      {visible && (
        <div className="ios-keep-dark absolute inset-0 z-[130]">
          <motion.div
            aria-hidden="true"
            onClick={() => {
              if (isControlCenterEditing) return;
              if (activeSheet) setActiveSheet(null);
              else if (isGalleryOpen) setIsGalleryOpen(false);
              else close();
            }}
            className="absolute inset-0 bg-black"
            style={{ opacity: dim }}
          />

          <motion.div
            data-testid="cc-panel"
            className="absolute inset-0 flex flex-col overflow-hidden"
            style={{
              scale,
              y: panelY,
              borderRadius: radius,
              transformOrigin: 'top right',
              // The panel owns both axes: without this the browser claims a
              // vertical drag as a scroll and cancels the gesture (pointercancel)
              // before it can dismiss.
              touchAction: 'none',
              willChange: 'transform',
              /*
                iOS 18 Control Center is the wallpaper itself, blurred. There is
                no inner highlight and no drop shadow, those two layers turned
                a full-bleed surface into a floating card.
              */
              background: 'rgba(12, 14, 20, 0.42)',
              backdropFilter: 'blur(30px) saturate(170%)',
              WebkitBackdropFilter: 'blur(30px) saturate(170%)',
              boxShadow: 'none'
            }}
            onPointerDown={handlePanelPointerDown}
            onPointerMove={handlePanelPointerMove}
            onPointerUp={handlePanelPointerUp}
          >
            {/* Top bar */}
            <div
              className="relative z-30 shrink-0 flex items-center justify-between px-5 pt-3 pb-1"
              onPointerDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setIsGalleryOpen(true)}
                aria-label="Add a control"
                className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center active:scale-95 transition-transform"
                style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)' }}
              >
                <Plus className="w-4 h-4" strokeWidth={2.6} />
              </button>

              <button
                type="button"
                onClick={() => toggleControlCenterEdit()}
                className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1 active:scale-95 transition-all ${
                  isControlCenterEditing ? 'bg-[#0a84ff] text-white' : 'bg-white/15 text-white'
                }`}
              >
                {isControlCenterEditing ? (
                  <>
                    <Check className="w-3 h-3" strokeWidth={3} />
                    <span>Done</span>
                  </>
                ) : (
                  <span>Edit</span>
                )}
              </button>
            </div>

            {/* Pages, horizontal track, so the vertical axis is free for dismiss */}
            <div
              ref={pageAreaRef}
              data-testid="cc-pages"
              className="relative flex-1 min-h-0 w-full overflow-hidden"
            >
              <motion.div
                className="absolute inset-0 flex"
                animate={{ x: -page * pageWidth + dragOffset }}
                transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              >
                {ccPages.map((item, index) => (
                  <div key={item.id} className="shrink-0 w-full h-full px-4 flex justify-center">
                    <div
                      className="w-full pt-2 pb-3 overflow-y-auto no-scrollbar flex justify-center"
                      style={{ touchAction: 'none' }}
                    >
                      {renderPage(index)}
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right-edge page dots */}
            {pageCount > 1 && (
              <div
                className="absolute right-1.5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-1.5"
                onPointerDown={(event) => event.stopPropagation()}
              >
                {ccPages.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Control Center page ${index + 1}, ${item.name}`}
                    onClick={() => {
                      setControlCenterPage(index);
                      setPreviewPage(index);
                    }}
                    /*
                      iOS keeps every page dot the same size and only brightens
                      the current one; stretching the active dot into an 18px
                      pill is a web carousel convention.
                    */
                    className={`w-[5px] h-[5px] rounded-full transition-colors ${
                      index === page ? 'bg-white' : 'bg-white/35'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Page name, shown while switching, with no grabber pill. */}
            <div
              data-testid="cc-page-name"
              className="shrink-0 pb-3 flex items-center justify-center text-[11px] font-medium text-white/35"
            >
              {ccPages[page]?.name}
            </div>
          </motion.div>
        </div>
      )}

      <AnimatePresence>
        {activeSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: IOS_EASE }}
            className="ios-keep-dark absolute inset-0 z-[140] bg-black/55 backdrop-blur-xl flex items-center justify-center p-4"
            onClick={() => setActiveSheet(null)}
          >
            {activeSheet === 'connectivity' && (
              <ExpandedConnectivitySheet onClose={() => setActiveSheet(null)} />
            )}
            {activeSheet === 'brightness' && (
              <ExpandedBrightnessSheet onClose={() => setActiveSheet(null)} />
            )}
            {activeSheet === 'volume' && <ExpandedVolumeSheet onClose={() => setActiveSheet(null)} />}
            {activeSheet === 'flashlight' && (
              <ExpandedFlashlightSheet onClose={() => setActiveSheet(null)} />
            )}
            {activeSheet === 'focus' && <ExpandedFocusSheet onClose={() => setActiveSheet(null)} />}
            {activeSheet === 'timer' && <ExpandedTimerSheet onClose={() => setActiveSheet(null)} />}
            {activeSheet === 'calculator' && (
              <ExpandedCalculatorSheet onClose={() => setActiveSheet(null)} />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isGalleryOpen && <ControlsGallerySheet onClose={() => setIsGalleryOpen(false)} />}
      </AnimatePresence>
    </>
  );
};
