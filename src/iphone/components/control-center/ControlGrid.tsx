import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Minus } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { CC_SIZE_SPAN, CcSize, CcTile as CcTileModel } from '../../data/ccControls';
import { CcTile, CcTileActions } from './CcTile';

const CELL = 74;
const GAP = 8;

interface Props {
  pageIndex: number;
  tiles: CcTileModel[];
  actions: CcTileActions;
}

export const ControlGrid: React.FC<Props> = ({ pageIndex, tiles, actions }) => {
  const {
    isControlCenterEditing,
    toggleControlCenterEdit,
    removeCCTile,
    resizeCCTile,
    moveCCTile
  } = useOSStore();

  const itemRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());
  const longPressRef = React.useRef<number | null>(null);
  const [resizing, setResizing] = React.useState<{ id: string; size: CcSize } | null>(null);

  React.useEffect(() => () => {
    if (longPressRef.current) window.clearTimeout(longPressRef.current);
  }, []);

  const clearLongPress = () => {
    if (longPressRef.current) {
      window.clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
  };

  const startLongPressOnEmpty = () => {
    if (isControlCenterEditing) return;
    clearLongPress();
    longPressRef.current = window.setTimeout(() => {
      longPressRef.current = null;
      toggleControlCenterEdit(true);
    }, 620);
  };

  const nearestIndex = (x: number, y: number, draggedId: string) => {
    let best = -1;
    let bestDistance = Number.POSITIVE_INFINITY;
    tiles.forEach((tile, index) => {
      if (tile.id === draggedId) return;
      const el = itemRefs.current.get(tile.id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = x - (rect.left + rect.width / 2);
      const dy = y - (rect.top + rect.height / 2);
      const distance = dx * dx + dy * dy;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    return best;
  };

  const startResize = (event: React.PointerEvent, tile: CcTileModel) => {
    event.stopPropagation();
    event.preventDefault();
    const originX = event.clientX;
    const originY = event.clientY;
    let chosen: CcSize = tile.size;
    setResizing({ id: tile.id, size: chosen });

    const onMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - originX;
      const dy = moveEvent.clientY - originY;
      chosen = dx > 44 && dy > 34 ? 'large' : dx > 44 ? 'medium' : dy > 34 ? 'tall' : 'small';
      setResizing((prev) => (prev?.id === tile.id && prev.size === chosen ? prev : { id: tile.id, size: chosen }));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setResizing(null);
      if (chosen !== tile.size) resizeCCTile(tile.id, chosen);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const rows = 7;

  // The resize handle is a drag control, so keyboard users need the same four
  // sizes without a pointer: Enter cycles, arrows pick a shape directly.
  const resizeByKey = (event: React.KeyboardEvent, tile: CcTileModel) => {
    const byArrow: Record<string, CcSize> = {
      ArrowLeft: 'small',
      ArrowRight: 'medium',
      ArrowDown: 'tall',
      ArrowUp: 'large'
    };
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const order: CcSize[] = ['small', 'medium', 'tall', 'large'];
      resizeCCTile(tile.id, order[(order.indexOf(tile.size) + 1) % order.length]);
      return;
    }
    const size = byArrow[event.key];
    if (!size) return;
    event.preventDefault();
    resizeCCTile(tile.id, size);
  };

  return (
    <div
      className="relative w-full flex flex-col items-center"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) startLongPressOnEmpty();
      }}
      onPointerMove={clearLongPress}
      onPointerUp={clearLongPress}
      onPointerCancel={clearLongPress}
    >
      <div
        className="relative"
        style={{ width: CELL * 4 + GAP * 3 }}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) startLongPressOnEmpty();
        }}
      >
        {isControlCenterEditing && (
          <div
            aria-hidden="true"
            className="absolute inset-0 grid pointer-events-none"
            style={{
              gridTemplateColumns: `repeat(4, ${CELL}px)`,
              gridAutoRows: `${CELL}px`,
              gap: GAP
            }}
          >
            {Array.from({ length: 4 * rows }).map((_, index) => (
              <div
                key={index}
                className="rounded-full border border-dashed border-white/[0.14] bg-white/[0.02]"
              />
            ))}
          </div>
        )}

        <div
          className="relative grid"
          style={{
            gridTemplateColumns: `repeat(4, ${CELL}px)`,
            gridAutoRows: `${CELL}px`,
            gap: GAP,
            gridAutoFlow: 'row dense'
          }}
        >
          <AnimatePresence initial={false}>
            {tiles.map((tile, index) => {
              const span = CC_SIZE_SPAN[resizing?.id === tile.id ? resizing.size : tile.size];
              return (
                <motion.div
                  key={tile.id}
                  layout
                  data-cc-tile={tile.id}
                  ref={(node) => {
                    if (node) itemRefs.current.set(tile.id, node);
                    else itemRefs.current.delete(tile.id);
                  }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.86 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className={`relative ${isControlCenterEditing ? 'animate-jiggle' : ''}`}
                  style={{
                    gridColumn: `span ${span.col}`,
                    gridRow: `span ${span.row}`,
                    zIndex: 1
                  }}
                >
                  {/* Draggable body is a sibling of the badges so the resize
                      handle never starts a tile drag. */}
                  <motion.div
                    drag={isControlCenterEditing}
                    dragSnapToOrigin
                    dragMomentum={false}
                    dragElastic={0.02}
                    whileDrag={{ scale: 1.08, zIndex: 40, opacity: 0.94 }}
                    onDragStart={clearLongPress}
                    onDragEnd={(_, info) => {
                      const target = nearestIndex(info.point.x, info.point.y, tile.id);
                      if (target >= 0 && target !== index) moveCCTile(index, target, pageIndex);
                    }}
                    className="relative w-full h-full"
                    style={{ touchAction: 'none' }}
                  >
                    <CcTile id={tile.id} size={tile.size} actions={actions} />
                  </motion.div>

                  {isControlCenterEditing && (
                    <>
                      <button
                        type="button"
                        aria-label={`Remove ${tile.id}`}
                        onPointerDown={(event) => event.stopPropagation()}
                        onClick={(event) => {
                          event.stopPropagation();
                          removeCCTile(tile.id, pageIndex);
                        }}
                        className="absolute -top-1.5 -left-1.5 w-[22px] h-[22px] rounded-full bg-[#3a3a3c] border border-white/50 text-white flex items-center justify-center shadow-lg active:scale-90"
                        style={{ zIndex: 30 }}
                      >
                        <Minus className="w-3 h-3" strokeWidth={3} />
                      </button>
                      <div
                        role="button"
                        tabIndex={0}
                        aria-label={`Resize ${tile.id}. Current size ${tile.size}. Enter changes to the next size, arrow keys pick small, wide, tall or large.`}
                        onPointerDown={(event) => startResize(event, tile)}
                        onKeyDown={(event) => resizeByKey(event, tile)}
                        className="absolute -bottom-1.5 -right-1.5 w-[22px] h-[22px] rounded-full border-2 border-white/80 bg-transparent"
                        style={{ zIndex: 30, touchAction: 'none' }}
                      />
                    </>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {tiles.length === 0 && (
          <div className="absolute inset-x-0 top-6 text-center text-[11px] text-white/55">
            No controls yet — tap + to add one
          </div>
        )}
      </div>
    </div>
  );
};
