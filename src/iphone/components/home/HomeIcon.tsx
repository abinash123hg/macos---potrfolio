import React, { useRef } from 'react';
import { motion, useMotionValue } from 'motion/react';
import { AppDefinition } from '../../types';
import { FolderDefinition } from '../../data/foldersRegistry';
import { HomeIconAppearance } from '../../store/useOSStore';
import { IconSurface, SQUIRCLE_MASK_STYLE } from './IconSurface';
import { APPS_REGISTRY } from '../../data/appsRegistry';

const APP_GRADIENTS: Record<string, string> = Object.fromEntries(
  APPS_REGISTRY.map((app) => [app.id, app.gradient])
);

interface HomeIconProps {
  slotId: string;
  app?: AppDefinition;
  folder?: FolderDefinition;
  col: number;
  row: number;
  appearance: HomeIconAppearance;
  editing: boolean;
  isDark: boolean;
  onOpenApp: (id: AppDefinition['id']) => void;
  onOpenFolder: (id: string) => void;
  onDragState: (dragging: boolean) => void;
  onDrop: (dx: number, dy: number, el: HTMLElement) => void;
}

// iOS renders app names at 11pt regular in white. The previous pair of
// rgba(0,0,0,.85)/.55 shadows stamped every label into the wallpaper and was
// the single strongest "cheap" tell on the home screen.
const NAME_STYLE: React.CSSProperties = {
  color: '#ffffff',
  textShadow: '0 1px 2px rgba(0,0,0,0.28)'
};

export const HomeIcon: React.FC<HomeIconProps> = ({
  slotId,
  app,
  folder,
  col,
  row,
  appearance,
  editing,
  isDark,
  onOpenApp,
  onOpenFolder,
  onDragState,
  onDrop
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const start = useRef({ x: 0, y: 0 });
  const moved = useRef(false);
  const suppressClick = useRef(false);

  // Home-screen icons open on tap. iOS keeps its long-press menu on the real
  // phone; this portfolio does not imitate it, so a hold does nothing.
  /** Pointer travel beyond this is a drag, not a tap. */
  const TAP_SLOP = 16;

  const openTarget = () => {
    if (app) onOpenApp(app.id);
    if (folder) onOpenFolder(folder.id);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    moved.current = false;
    suppressClick.current = false;
    if (editing) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
    // No setPointerCapture here. Capturing on an icon that React may re-render
    // (badge, appearance, editing) sends the pointerup to a detached node, and
    // the derived click then lands on an ancestor, the tap silently did
    // nothing, which is exactly why icons felt dead.
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (moved.current) return;
    if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > TAP_SLOP) {
      moved.current = true;
    }
  };

  /*
    Open on pointerup rather than trusting the synthetic click. A click is only
    dispatched when mousedown and mouseup resolve to the same element; with a
    mouse or trackpad, a couple of pixels of drift or a mid-gesture re-render is
    enough for the browser to retarget it to the grid, and the icon does
    nothing. Firing on pointerup makes a tap reliable and lets the following
    click be swallowed so it cannot double-open.
  */
  const handlePointerUp = () => {
    if (editing) return;
    if (moved.current) {
      // A swipe that started on an icon must not also open it.
      suppressClick.current = true;
      return;
    }
    suppressClick.current = true;
    openTarget();
  };

  const handleClick = () => {
    if (editing) return;
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    openTarget();
  };

  const colors = (folder?.appIds || [])
    .map((id) => APP_GRADIENTS[id])
    .filter(Boolean)
    .slice(0, 4);

  return (
    <motion.div
      ref={rootRef}
      data-home-icon
      data-home-slot={slotId}
      style={{ gridColumn: col + 1, gridRow: row + 1, x, y, zIndex: editing ? 30 : 1 }}
      drag={editing}
      dragMomentum={false}
      dragElastic={0.02}
      /* iOS dims an icon under a finger; it does not scale it. Scaling is the
         drag affordance, so a tap that also shrinks the tile reads as a web
         button rather than a home-screen icon. */
      whileTap={editing ? undefined : { opacity: 0.55 }}
      onDragStart={() => {
        suppressClick.current = true;
        onDragState(true);
      }}
      onDragEnd={(_event, info) => {
        onDragState(false);
        // The native event's currentTarget is already null inside this callback,
        // so measure the persisted node instead of the event target.
        const node = rootRef.current;
        if (node) onDrop(info.offset.x, info.offset.y, node);
        x.set(0);
        y.set(0);
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={handleClick}
      className="relative w-full flex justify-center cursor-pointer"
    >
      <div className={`flex flex-col items-center gap-[5px] ${editing ? 'animate-jiggle' : ''}`}>
        <div className="relative">
          {app && <IconSurface app={app} appearance={appearance} />}
          {folder && (
            <div
              className="ios-app-tile relative"
              style={{
                borderRadius: 'var(--ios-icon-radius, 13.5px)',
                boxShadow: '0 4px 10px rgba(0,0,0,0.35)'
              }}
            >
              {/* Same split as IconSurface: the mask shapes the glass, an
                  unmasked wrapper carries the shadow the mask would clip. */}
              <div
                className={`ios-app-folder absolute inset-0 grid grid-cols-2 place-items-center overflow-hidden backdrop-blur-xl ${
                  isDark ? 'bg-white/20' : 'bg-white/70'
                } ${appearance.mode === 'dark' ? 'brightness-[0.72]' : ''}`}
                style={{
                  borderRadius: 'var(--ios-icon-radius, 13.5px)',
                  ...(appearance.mode === 'tinted'
                    ? { background: `linear-gradient(180deg, ${appearance.tint}, rgba(0,0,0,0.35))` }
                    : {}),
                  ...SQUIRCLE_MASK_STYLE
                }}
              >
                {colors.map((c, i) => (
                  <span
                    key={i}
                    className={`bg-gradient-to-br ${c}`}
                    style={
                      appearance.mode === 'tinted'
                        ? { backgroundImage: 'none', background: 'rgba(255,255,255,0.55)' }
                        : undefined
                    }
                  />
                ))}
              </div>
            </div>
          )}
          {!editing && app?.badge != null && (
            <span className="absolute -top-[5px] -right-[5px] min-w-[20px] h-[20px] px-[5px] flex items-center justify-center rounded-full bg-[#ff3b30] text-white text-[12px] font-semibold leading-none shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
              {app.badge}
            </span>
          )}
        </div>
        {!appearance.hideLabels && (
          <span className="ios-app-label font-normal tracking-tight truncate max-w-[76px] text-center" style={NAME_STYLE}>
            {app ? app.name : folder?.name}
          </span>
        )}
      </div>
    </motion.div>
  );
};
