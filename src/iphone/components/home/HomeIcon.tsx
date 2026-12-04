import React, { useRef } from 'react';
import { motion, useMotionValue } from 'motion/react';
import { AppDefinition } from '../../types';
import { FolderDefinition } from '../../data/foldersRegistry';
import { HomeIconAppearance } from '../../store/useOSStore';
import { IconSurface, SQUIRCLE_MASK_STYLE } from './IconSurface';
import { sound } from '../../utils/audioHaptics';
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
  onLongPress: (app: AppDefinition) => void;
  onDragState: (dragging: boolean) => void;
  onDrop: (dx: number, dy: number, el: HTMLElement) => void;
}

// iOS renders app names in white over the wallpaper with a subtle shadow.
const NAME_STYLE: React.CSSProperties = {
  color: '#ffffff',
  textShadow: '0 1px 2px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.55)'
};

const LONG_PRESS_MS = 460;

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
  onLongPress,
  onDragState,
  onDrop
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const timer = useRef<number | null>(null);
  const start = useRef({ x: 0, y: 0 });
  const moved = useRef(false);
  const longFired = useRef(false);
  const suppressClick = useRef(false);

  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    moved.current = false;
    longFired.current = false;
    if (editing) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
    clearTimer();
    timer.current = window.setTimeout(() => {
      if (moved.current || !app) return;
      longFired.current = true;
      sound.tap();
      onLongPress(app);
    }, LONG_PRESS_MS);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!timer.current) return;
    if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8) {
      moved.current = true;
      clearTimer();
    }
  };

  const handlePointerUp = () => {
    clearTimer();
    // A swipe that started on an icon must not also open it.
    if (moved.current) suppressClick.current = true;
  };

  const handleClick = () => {
    if (editing) return;
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    if (longFired.current) {
      longFired.current = false;
      return;
    }
    if (app) onOpenApp(app.id);
    if (folder) onOpenFolder(folder.id);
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
      whileTap={editing ? undefined : { scale: 0.96 }}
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
