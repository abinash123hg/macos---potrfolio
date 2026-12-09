import React, { useState } from 'react';
import { Sun, Wifi, Bluetooth, Info, Sliders, BellOff, Check } from 'lucide-react';
import { AppHeader } from '../components/ui/AppHeader';
import { IOSList, IOSListRow } from '../components/ui/IOSList';
import { IOSSwitch } from '../components/ui/IOSSwitch';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';
import { WALLPAPERS, getWallpaperById } from '../data/wallpapers';

/** UIKit segmented control: grey track, white pill, 13pt semibold labels. */
const Segmented: React.FC<{
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}> = ({ options, value, onChange, ariaLabel }) => (
  <div
    role="tablist"
    aria-label={ariaLabel}
    className="flex w-full rounded-[9px] p-[2px]"
    style={{ background: 'rgba(120, 120, 128, 0.24)' }}
  >
    {options.map((option) => {
      const active = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(option.value)}
          className="flex-1 rounded-[7px] py-[5px] text-[13px] transition-colors"
          style={
            active
              ? { background: '#ffffff', color: '#000000', fontWeight: 600, boxShadow: '0 3px 8px rgba(0,0,0,0.12)' }
              : { color: 'rgba(235,235,245,0.62)', fontWeight: 500 }
          }
        >
          {option.label}
        </button>
      );
    })}
  </div>
);

export const SettingsApp: React.FC = () => {
  const {
    theme,
    toggleTheme,
    brightness,
    setBrightness,
    volume,
    setVolume,
    isWifiOn,
    toggleWifi,
    isBluetoothOn,
    toggleBluetooth,
    openApp,
    wallpaperId,
    lockWallpaperId,
    setWallpaper,
    perspectiveZoom,
    togglePerspectiveZoom,
    reduceMotion,
    toggleReduceMotion,
    silentMode,
    toggleSilentMode
  } = useOSStore();

  const [wallpaperTarget, setWallpaperTarget] = useState<'both' | 'lock' | 'home'>('both');

  const currentHomeWallpaper = getWallpaperById(wallpaperId);
  const currentLockWallpaper = getWallpaperById(lockWallpaperId);

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col overflow-y-auto no-scrollbar pb-20">
      <AppHeader title="Settings" />

      {/*
        Grouped inset lists, not bordered cards. The previous build wrapped every
        section in `rounded-3xl border border-white/10 shadow-sm` at 12px type —
        the clearest sign to a recruiter that this was a web app wearing an
        iPhone case.
      */}
      <div className="flex flex-col gap-6 px-4 pt-3">
        {/* Apple Account row */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => openApp('about')}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') openApp('about');
          }}
          className="ios-group flex items-center gap-3 px-4 py-3 active:bg-white/5"
        >
          <span
            className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full text-[22px] font-semibold text-white"
            style={{ background: 'linear-gradient(180deg, #0A84FF 0%, #0040DD 100%)' }}
          >
            AS
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[20px] font-normal leading-tight">
              {PORTFOLIO_DATA.personal.name}
            </span>
            <span className="block truncate text-[13px] text-white/50">
              Apple Account, iCloud, Portfolio OS 18
            </span>
          </span>
        </div>

        <IOSList>
          <IOSListRow
            title="Wi-Fi"
            icon={<Wifi className="h-[17px] w-[17px]" />}
            iconBackground="#0A84FF"
            value={isWifiOn ? 'Home' : 'Off'}
            trailing={<IOSSwitch checked={isWifiOn} onChange={toggleWifi} label="Wi-Fi" />}
            chevron={false}
          />
          <IOSListRow
            title="Bluetooth"
            icon={<Bluetooth className="h-[17px] w-[17px]" />}
            iconBackground="#0A84FF"
            value={isBluetoothOn ? 'On' : 'Off'}
            trailing={<IOSSwitch checked={isBluetoothOn} onChange={toggleBluetooth} label="Bluetooth" />}
            chevron={false}
          />
        </IOSList>

        <IOSList header="Display & Brightness">
          <div className="ios-row ios-row--inset flex-col items-stretch gap-3 py-3">
            <Segmented
              ariaLabel="Appearance"
              value={theme}
              onChange={(next) => {
                if (next !== theme) toggleTheme();
              }}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' }
              ]}
            />
          </div>

          <div className="ios-row ios-row--inset flex-col items-stretch gap-2 py-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[17px]">
                <Sun className="h-[17px] w-[17px] text-white/60" />
                Brightness
              </span>
              <span className="text-[17px] text-white/50">{brightness}%</span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              aria-label="Screen brightness"
              className="w-full accent-[#0A84FF]"
            />
          </div>

          <div className="ios-row ios-row--inset flex-col items-stretch gap-2 py-3">
            <div className="flex items-center justify-between">
              <span className="text-[17px]">Volume</span>
              <span className="text-[17px] text-white/50">{volume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="w-full accent-[#0A84FF]"
            />
          </div>

          <IOSListRow
            title="Silent Mode"
            icon={<BellOff className="h-[17px] w-[17px]" />}
            iconBackground="#FF453A"
            value={silentMode ? 'On' : 'Off'}
            trailing={<IOSSwitch checked={silentMode} onChange={toggleSilentMode} label="Silent mode" />}
            chevron={false}
          />
        </IOSList>

        <IOSList header="Wallpaper" footer="Perspective Zoom tilts the wallpaper as you move the phone.">
          <div className="ios-row ios-row--inset flex-col items-stretch gap-4 py-4">
            <div className="flex items-center justify-center gap-5">
              {[
                { label: 'Lock Screen', wallpaper: currentLockWallpaper, kind: 'lock' },
                { label: 'Home Screen', wallpaper: currentHomeWallpaper, kind: 'home' }
              ].map((preview) => (
                <figure key={preview.kind} className="flex flex-col items-center gap-1.5">
                  <div
                    className="relative h-[152px] w-[74px] overflow-hidden rounded-[13px]"
                    style={{ background: preview.wallpaper.thumbnailStyle }}
                  >
                    {preview.kind === 'lock' ? (
                      <div className="pt-4 text-center text-white">
                        <div className="text-[7px] opacity-90">Monday</div>
                        <div className="text-[19px] font-medium leading-none">9:41</div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-1 px-2 pt-4">
                        <span className="h-[13px] rounded-[3px] bg-white/25" />
                        <span className="h-[13px] rounded-[3px] bg-white/25" />
                        <span className="h-[13px] rounded-[3px] bg-white/25" />
                        <span className="h-[13px] rounded-[3px] bg-white/25" />
                      </div>
                    )}
                  </div>
                  <figcaption className="text-[11px] text-white/50">{preview.label}</figcaption>
                </figure>
              ))}
            </div>

            <Segmented
              ariaLabel="Wallpaper target"
              value={wallpaperTarget}
              onChange={(next) => setWallpaperTarget(next as 'both' | 'lock' | 'home')}
              options={[
                { value: 'both', label: 'Set Pair' },
                { value: 'lock', label: 'Lock' },
                { value: 'home', label: 'Home' }
              ]}
            />

            <div className="grid grid-cols-4 gap-2">
              {WALLPAPERS.map((wallpaper) => {
                const isSelected =
                  wallpaperTarget === 'lock'
                    ? lockWallpaperId === wallpaper.id
                    : wallpaperId === wallpaper.id;
                return (
                  <button
                    key={wallpaper.id}
                    type="button"
                    onClick={() => setWallpaper(wallpaper.id, wallpaperTarget)}
                    aria-label={`Use wallpaper ${wallpaper.name}`}
                    aria-pressed={isSelected}
                    className="relative aspect-[2/3] overflow-hidden rounded-[9px]"
                    style={{ background: wallpaper.thumbnailStyle }}
                  >
                    {isSelected && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#0A84FF] text-white">
                          <Check className="h-[13px] w-[13px]" strokeWidth={3} />
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <IOSListRow
            title="Perspective Zoom"
            trailing={
              <IOSSwitch checked={perspectiveZoom} onChange={togglePerspectiveZoom} label="Perspective zoom" />
            }
            chevron={false}
          />
        </IOSList>

        <IOSList header="Accessibility">
          <IOSListRow
            title="Reduce Motion"
            icon={<Sliders className="h-[17px] w-[17px]" />}
            iconBackground="#0A84FF"
            trailing={<IOSSwitch checked={reduceMotion} onChange={toggleReduceMotion} label="Reduce motion" />}
            chevron={false}
          />
        </IOSList>

        <IOSList header="General">
          <IOSListRow
            title="About"
            icon={<Info className="h-[17px] w-[17px]" />}
            iconBackground="rgba(120,120,128,0.9)"
            value="iPhone 15"
            onClick={() => openApp('systeminfo')}
          />
        </IOSList>

        <p className="pb-2 text-center text-[13px] text-white/35">
          {PORTFOLIO_DATA.personal.name} · Portfolio OS 18
        </p>
      </div>
    </div>
  );
};
