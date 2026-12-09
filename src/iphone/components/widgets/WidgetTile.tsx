import React from 'react';
import { PlacedWidget, WIDGETS_REGISTRY } from '../../data/widgetsRegistry';
import { useOSStore } from '../../store/useOSStore';
import { ClockWidget } from './ClockWidget';
import { WeatherWidget } from './WeatherWidget';
import { CalendarWidget } from './CalendarWidget';
import { BatteryWidget } from './BatteryWidget';
import { NowBuildingWidget } from './NowBuildingWidget';
import { RecentProjectsWidget } from './RecentProjectsWidget';
import { RecruiterWidget } from './RecruiterWidget';
import { Minus } from 'lucide-react';

interface WidgetTileProps {
  widget: PlacedWidget;
}

export const WidgetTile: React.FC<WidgetTileProps> = ({ widget }) => {
  const { isHomeEditing, removeWidget, theme } = useOSStore();
  const isDark = theme === 'dark';

  const renderContent = () => {
    switch (widget.type) {
      case 'clock':
        return <ClockWidget size={widget.size} />;
      case 'weather':
        return <WeatherWidget size={widget.size} />;
      case 'calendar':
        return <CalendarWidget size={widget.size} />;
      case 'battery':
        return <BatteryWidget size={widget.size} />;
      case 'now_building':
        return <NowBuildingWidget size={widget.size} />;
      case 'recent_projects':
        return <RecentProjectsWidget size={widget.size} />;
      case 'recruiter_glance':
        return <RecruiterWidget size={widget.size} />;
      default:
        return <ClockWidget size={widget.size} />;
    }
  };

  // Heights come from the home-screen metric variables so widgets scale down with
  // the device height instead of overflowing (see .iphone-home-screen in index.css).
  const sizeClasses = widget.size === 'large' ? 'col-span-4' : widget.size === 'medium' ? 'col-span-4' : 'col-span-2';
  const isLarge = widget.size === 'large';
  const definition = WIDGETS_REGISTRY.find((item) => item.id === widget.widgetId);

  return (
    <div className={`min-w-0 ${sizeClasses} flex flex-col`}>
      <div
        className={`ios-home-widget ios-wallpaper-text relative min-w-0 rounded-[22px] overflow-hidden transition-transform duration-200 ${
          isDark ? 'ios-widget-dark' : 'ios-widget-light'
        } ${isHomeEditing ? 'animate-jiggle select-none' : 'ios-press-active'}`}
        /*
          iOS widgets sit flat on the wallpaper. The previous drop shadow plus a
          white inset highlight made every tile look like a raised glass panel,
          which is the single strongest web tell on this screen.
        */
        style={{ height: isLarge ? 'var(--ios-widget-height-lg)' : 'var(--ios-widget-height)' }}
      >
        {/* Remove Button in Edit Mode */}
        {isHomeEditing && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeWidget(widget.instanceId);
            }}
            className="absolute top-[6px] left-[6px] z-30 w-[22px] h-[22px] rounded-full bg-zinc-600/90 backdrop-blur-md text-white flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.35)] active:scale-95 transition-transform"
            title="Remove widget"
            aria-label="Remove widget"
          >
            <Minus className="w-3.5 h-3.5 stroke-[3]" />
          </button>
        )}

        {/* Actual Widget Content */}
        <div className={`w-full h-full ${isHomeEditing ? 'pointer-events-none' : ''}`}>
          {renderContent()}
        </div>
      </div>

      {/* iOS prints the owning app's name under a home-screen widget. */}
      {definition && (
        <span className="mt-[6px] text-center text-[11px] font-normal leading-none text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.28)]">
          {definition.homeLabel}
        </span>
      )}
    </div>
  );
};
