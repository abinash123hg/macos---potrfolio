import React, { useState, useEffect } from 'react';
import { Flashlight } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';

/**
 * Apple draws its status glyphs as filled, tightly-spaced shapes with rounded
 * arc caps. Lucide's 2px outline set is the most obvious "web icon kit" tell on
 * the whole screen, so the three marks are drawn here instead.
 */
const WifiGlyph: React.FC = () => (
  <svg viewBox="0 0 16 12" width="15.5" height="11.6" fill="none" aria-hidden="true">
    <path d="M1.05 4.1a10.7 10.7 0 0 1 13.9 0" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
    <path d="M3.55 6.8a6.9 6.9 0 0 1 8.9 0" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
    <path d="M6.05 9.45a3.25 3.25 0 0 1 3.9 0" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
    <circle cx="8" cy="11.05" r="1.18" fill="currentColor" />
  </svg>
);

/** Four bars, 3.4px wide, 1.3px apart, baseline aligned, UIKit's exact marks. */
const CellularBars: React.FC = () => (
  <span className="flex items-end gap-[1.3px] h-[10.5px]" aria-hidden="true">
    {[4.6, 6.6, 8.6, 10.5].map((height) => (
      <span key={height} className="w-[3.4px] rounded-[0.7px] bg-current" style={{ height: `${height}px` }} />
    ))}
  </span>
);

const BatteryGlyph: React.FC<{ level: number; charging: boolean; tint: string }> = ({
  level,
  charging,
  tint
}) => (
  <span className="flex items-center" aria-hidden="true">
    <span className="relative block w-[25px] h-[12.5px]">
      <span
        className="absolute inset-0 rounded-[3.8px]"
        style={{ boxShadow: 'inset 0 0 0 1.1px currentColor', opacity: 0.4 }}
      />
      <span
        className="absolute"
        style={{
          top: 2.1,
          bottom: 2.1,
          left: 2.1,
          width: Math.max(3, (level / 100) * 18.4),
          borderRadius: 2,
          background: tint
        }}
      />
      {charging && (
        <span
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            width: 0,
            height: 0,
            borderLeft: '2.4px solid transparent',
            borderRight: '2.4px solid transparent',
            borderBottom: '5px solid #fff'
          }}
        />
      )}
    </span>
    {/*
      The terminal nub has to touch the body. Drawn as a separate span with a
      1px gap it reads as two shapes, which is why the old battery looked off.
    */}
    <span
      className="ml-[1px] block bg-current"
      style={{ width: 1.4, height: 4.6, borderRadius: '0 2px 2px 0', opacity: 0.4 }}
    />
  </span>
);

export const StatusBar: React.FC = () => {
  const {
    toggleControlCenter,
    toggleNotificationCenter,
    lowPowerMode,
    wifi,
    airplaneMode,
    flashlight,
    batteryLevel,
    isCharging,
    isOnline,
    theme,
    activeApp,
    wallpaperId,
    cellularData
  } = useOSStore();

  const [time, setTime] = useState<string>('9:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      setTime(`${hours % 12 || 12}:${minutes}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  const level = Math.max(0, Math.min(100, batteryLevel ?? 83));

  // In light theme the status bar text follows the surface behind it:
  // an open app paints its own (light) background up to the top edge,
  // so the clock flips dark there; on Home/Lock the wallpaper shows
  // through and white text (matching the wallpaper's textColor) is kept.
  /*
    Follow the surface actually behind the strip: an open app in light mode
    paints its own light background up to the top edge, so the clock flips dark
    there. On Home and Lock the wallpaper shows through and the text stays
    white, keying it off the wallpaper's own textColor made the clock dark on
    dark wallpapers, which is why it looked washed out.
  */
  const isDark = theme === 'dark';
  const darkTextInLightTheme = !isDark && Boolean(activeApp);

  const batteryTint = isCharging
    ? '#30d158'
    : lowPowerMode
      ? '#ffd60a'
      : level <= 20
        ? '#ff453a'
        : 'currentColor';

  return (
    <div
      className="iphone-status-bar ios-status-bar absolute top-0 left-0 right-0 z-[120] w-full select-none bg-transparent"
      style={{ pointerEvents: 'none', color: darkTextInLightTheme ? '#18181b' : '#ffffff' }}
    >
      {/* iOS keeps a lit torch honest with a yellow status-bar indicator. */}
      {flashlight && (
        <span
          className="absolute left-[10px] top-[16px] z-[121] flex items-center justify-center w-[17px] h-[17px] rounded-[5.5px]"
          style={{ background: '#ffd60a', color: '#000' }}
          role="status"
          aria-label="Flashlight is on"
          title="Flashlight is on"
        >
          <Flashlight className="w-[11px] h-[11px]" strokeWidth={2.4} />
        </span>
      )}

      {/*
        One 54pt strip with everything centred on a single axis. Previously the
        clock, the island and the right cluster each carried their own top
        offset, which left the strip visibly mis-aligned.
      */}
      <div className="relative w-full h-[54px]">
        {/* Notification Center, clock (left) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleNotificationCenter();
          }}
          className="ios-status-time absolute left-[30px] top-1/2 -translate-y-1/2 z-[121] flex items-center cursor-pointer active:opacity-50 transition-opacity bg-transparent border-0 p-0 text-inherit touch-manipulation"
          style={{ pointerEvents: 'auto' }}
          title="Notification Center"
          aria-label="Open Notification Center"
          data-status-hit="notification"
        >
          {time}
        </button>

        {/* Control Center, signal / wifi / battery (right) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleControlCenter();
          }}
          className="absolute right-[26px] top-1/2 -translate-y-1/2 z-[121] flex items-center gap-[5px] cursor-pointer active:opacity-50 transition-opacity bg-transparent border-0 p-0 text-inherit touch-manipulation"
          style={{ pointerEvents: 'auto' }}
          title="Control Center"
          aria-label="Open Control Center"
          data-status-hit="control"
        >
          {airplaneMode ? (
            <span className="text-[11px] font-semibold tracking-[0.02em] leading-none">SOS</span>
          ) : (
            <CellularBars />
          )}

          {/* Real iPhones label the radio next to the bars. */}
          {!airplaneMode && cellularData && (
            <span className="text-[10px] font-semibold leading-none tracking-[-0.2px]">5G</span>
          )}

          {wifi && isOnline && !airplaneMode && <WifiGlyph />}

          <BatteryGlyph level={level} charging={Boolean(isCharging)} tint={batteryTint} />
        </button>
      </div>
    </div>
  );
};
