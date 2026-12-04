import React, { useRef } from 'react';
import { APPS_REGISTRY } from '../../data/appsRegistry';
import { getFolderById } from '../../data/foldersRegistry';
import { HOME_COLS, HOME_ROWS, HomeSlot } from '../../data/homeLayout';
import { PlacedWidget } from '../../data/widgetsRegistry';
import { HomeIconAppearance } from '../../store/useOSStore';
import { AppDefinition } from '../../types';
import { WidgetTile } from '../widgets/WidgetTile';
import { HomeIcon } from './HomeIcon';
import { clamp } from '../../utils/motion';

interface HomePageProps {
  page: number;
  slots: HomeSlot[];
  widgets: PlacedWidget[];
  appearance: HomeIconAppearance;
  editing: boolean;
  isDark: boolean;
  onOpenApp: (id: AppDefinition['id']) => void;
  onOpenFolder: (id: string) => void;
  onLongPress: (app: AppDefinition) => void;
  onIconDragState: (dragging: boolean) => void;
  onDropSlot: (slotId: string, page: number, col: number, row: number) => void;
}

const findApp = (id: string) => APPS_REGISTRY.find((app) => app.id === id);

export const HomePage: React.FC<HomePageProps> = ({
  page,
  slots,
  widgets,
  appearance,
  editing,
  isDark,
  onOpenApp,
  onOpenFolder,
  onLongPress,
  onIconDragState,
  onDropSlot
}) => {
  const gridRef = useRef<HTMLDivElement | null>(null);

  // Snap a dropped icon by its centre onto the fixed 4 x 6 cell grid.
  const handleDrop = (slot: HomeSlot, el: HTMLElement) => {
    const grid = gridRef.current;
    if (!grid) return;
    const rect = grid.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const rowGap = Number.parseFloat(window.getComputedStyle(grid).rowGap) || 0;
    const pitchY = (rect.height + rowGap) / HOME_ROWS;
    const cellW = rect.width / HOME_COLS;
    const box = el.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const col = clamp(Math.floor((cx - rect.left) / cellW), 0, HOME_COLS - 1);
    const row = clamp(Math.floor((cy - rect.top) / pitchY), 0, HOME_ROWS - 1);
    if (col !== slot.col || row !== slot.row) onDropSlot(slot.id, page, col, row);
  };

  return (
    <div className="relative h-full min-w-0 flex-1 flex flex-col overflow-hidden" data-home-page={page}>
      <div className="flex-1 min-h-0 w-full flex flex-col justify-start" style={{ rowGap: 'var(--ios-home-gap)' }}>
        {widgets.length > 0 && (
          <div
            className="grid grid-cols-4 shrink-0"
            style={{ columnGap: 'var(--ios-widget-gap)', rowGap: 'var(--ios-widget-gap)' }}
          >
            {widgets.map((widget) => (
              <WidgetTile key={widget.instanceId} widget={widget} />
            ))}
          </div>
        )}

        <div
          ref={gridRef}
          className="ios-home-grid grid grid-cols-4 shrink-0"
          style={{
            gridTemplateRows: 'repeat(6, var(--ios-home-row-height, calc(var(--ios-icon-size, 60px) + 20px)))'
          }}
        >
          {slots.map((slot) => {
            if (slot.kind === 'folder') {
              const folder = getFolderById(slot.target);
              if (!folder) return null;
              return (
                <HomeIcon
                  key={slot.id}
                  slotId={slot.id}
                  folder={folder}
                  col={slot.col}
                  row={slot.row}
                  appearance={appearance}
                  editing={editing}
                  isDark={isDark}
                  onOpenApp={onOpenApp}
                  onOpenFolder={onOpenFolder}
                  onLongPress={onLongPress}
                  onDragState={onIconDragState}
                  onDrop={(_dx, _dy, el) => handleDrop(slot, el)}
                />
              );
            }
            const app = findApp(slot.target);
            if (!app) return null;
            return (
              <HomeIcon
                key={slot.id}
                slotId={slot.id}
                app={app}
                col={slot.col}
                row={slot.row}
                appearance={appearance}
                editing={editing}
                isDark={isDark}
                onOpenApp={onOpenApp}
                onOpenFolder={onOpenFolder}
                onLongPress={onLongPress}
                onDragState={onIconDragState}
                onDrop={(_dx, _dy, el) => handleDrop(slot, el)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
