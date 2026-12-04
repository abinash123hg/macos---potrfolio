import React, { useState, useEffect } from 'react';
import { Wifi, Flashlight } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { getWallpaperById } from '../../data/wallpapers';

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
    wallpaperId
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
  const isDark = theme === 'dark';
  const wallpaper = getWallpaperById(wallpaperId);
  const darkTextInLightTheme = !isDark && (activeApp ? true : wallpaper.textColor === 'dark');

  const batteryFill = isCharging
    ? 'bg-emerald-400'
    : lowPowerMode
      ? 'bg-amber-400'
      : level <= 20
        ? 'bg-red-500'
        : 'bg-current';

  return (
    <div
      className={`iphone-status-bar absolute top-0 left-0 right-0 z-[120] w-full select-none text-white bg-transparent ${
        darkTextInLightTheme ? 'ios-statusbar-on-light' : ''
      }`}
      style={{ pointerEvents: 'none' }}
    >
      {/* iOS keeps a lit torch honest with a yellow status-bar indicator. */}
      {flashlight && (
        <span
          className="absolute left-[12px] top-[12px] z-[121] flex items-center justify-center w-[17px] h-[17px] rounded-[5px] bg-amber-400 text-black"
          role="status"
          aria-label="Flashlight is on"
          title="Flashlight is on"
        >
          <Flashlight className="w-[11px] h-[11px] stroke-[2.4]" />
        </span>
      )}

      {/* Notification Center — clock (left) */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleNotificationCenter();
        }}
        className="absolute left-[30px] top-[11px] z-[121] flex items-center cursor-pointer active:opacity-70 transition-opacity bg-transparent border-0 p-0 text-inherit touch-manipulation"
        style={{ pointerEvents: 'auto' }}
        title="Tap to open Notification Center"
        aria-label="Open Notification Center"
        data-status-hit="notification"
      >
        <span className="text-[16px] font-semibold tracking-tight tabular-nums leading-none">{time}</span>
      </button>

      {/* Control Center — signal / wifi / battery (right) */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleControlCenter();
        }}
        className="absolute right-[30px] top-[13px] z-[121] flex items-center gap-[5px] cursor-pointer active:opacity-70 transition-opacity bg-transparent border-0 p-0 text-inherit touch-manipulation"
        style={{ pointerEvents: 'auto' }}
        title="Tap to open Control Center"
        aria-label="Open Control Center"
        data-status-hit="control"
      >
        {!airplaneMode ? (
          <div className="flex items-end gap-[1.5px] h-[11px] leading-none" aria-label="Cellular signal">
            <span className="w-[3px] h-[4px] bg-current rounded-[0.5px]" />
            <span className="w-[3px] h-[6px] bg-current rounded-[0.5px]" />
            <span className="w-[3px] h-[8px] bg-current rounded-[0.5px]" />
            <span className="w-[3px] h-[11px] bg-current rounded-[0.5px]" />
          </div>
        ) : (
          <span className="text-[11px] font-semibold uppercase tracking-wider leading-none">SOS</span>
        )}

        {wifi && isOnline && !airplaneMode && (
          <Wifi className="w-[15px] h-[15px] stroke-[2.6]" aria-label="Wi-Fi" />
        )}

        {/* iOS battery glyph: outline + fill + terminal nub */}
        <div className="flex items-center leading-none" aria-label={`Battery ${level}%`}>
          <div className="relative w-[25px] h-[12px]">
            <span className="absolute inset-0 rounded-[4px] border border-current opacity-40" />
            <span
              className={`absolute top-[2.5px] bottom-[2.5px] left-[2.5px] rounded-[2px] ${batteryFill}`}
              style={{ width: `${Math.max(2, level * 0.2)}px` }}
            />
          </div>
          <span className="w-[1.5px] h-[4.5px] rounded-r-[2px] bg-current opacity-40 ml-[1px]" />
        </div>
      </button>
    </div>
  );
};
