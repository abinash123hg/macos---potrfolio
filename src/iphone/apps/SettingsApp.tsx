import React, { useState } from 'react';
import { Check, Info, Moon, Sun, User, Wifi, Bluetooth, Volume2, BellOff, Image as ImageIcon } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioSection,
  StudioCard,
  StudioSegmented,
  StudioSwitch,
  StudioRow,
  StudioStatStrip,
  StudioTab
} from '../components/studio';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { useOSStore } from '../store/useOSStore';
import { WALLPAPERS, getWallpaperById } from '../data/wallpapers';

const TABS: StudioTab[] = [
  { id: 'account', label: 'Account', icon: <User /> },
  { id: 'display', label: 'Display', icon: <Moon /> },
  { id: 'wallpaper', label: 'Paper', icon: <ImageIcon /> }
];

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
    silentMode,
    toggleSilentMode,
    perspectiveZoom,
    togglePerspectiveZoom,
    reduceMotion,
    toggleReduceMotion,
    wallpaperId,
    lockWallpaperId,
    setWallpaper,
    openApp
  } = useOSStore();

  const [tab, setTab] = useState('account');
  const [target, setTarget] = useState<'both' | 'lock' | 'home'>('both');

  const homeWallpaper = getWallpaperById(wallpaperId);
  const lockWallpaper = getWallpaperById(lockWallpaperId);

  return (
    <StudioScreen tabs={TABS} activeTab={tab} onTabChange={setTab}>
      <StudioTopBar />

      {tab === 'account' && (
        <>
          <StudioHeadline title="Settings" caption="Portfolio OS 18 on iPhone 15. Everything here applies immediately." />

          <StudioCard className="flex items-center gap-3">
            <span
              className="flex items-center justify-center"
              style={{
                width: 54,
                height: 54,
                borderRadius: 999,
                background: 'var(--st-ink)',
                color: 'var(--st-bg)',
                fontSize: 19,
                fontWeight: 600,
                letterSpacing: '-0.02em',
                flex: '0 0 auto'
              }}
            >
              AS
            </span>
            <div className="flex flex-1 flex-col gap-0.5">
              <span className="st-row__title" style={{ fontSize: 17 }}>
                {PORTFOLIO_DATA.personal.name}
              </span>
              <span className="st-row__caption">{PORTFOLIO_DATA.personal.email}</span>
            </div>
          </StudioCard>

          <StudioSection title="Connection">
            <StudioCard padded={false}>
              <div className="st-row">
                <span className="st-row__lead">
                  <Wifi size={17} strokeWidth={1.8} />
                </span>
                <span className="st-row__body">
                  <span className="st-row__title">Wi-Fi</span>
                  <span className="st-row__caption">{isWifiOn ? 'Home network' : 'Off'}</span>
                </span>
                <StudioSwitch checked={isWifiOn} onChange={toggleWifi} label="Wi-Fi" />
              </div>
              <div className="st-row">
                <span className="st-row__lead">
                  <Bluetooth size={17} strokeWidth={1.8} />
                </span>
                <span className="st-row__body">
                  <span className="st-row__title">Bluetooth</span>
                  <span className="st-row__caption">{isBluetoothOn ? 'On' : 'Off'}</span>
                </span>
                <StudioSwitch checked={isBluetoothOn} onChange={toggleBluetooth} label="Bluetooth" />
              </div>
            </StudioCard>
          </StudioSection>

          <StudioSection title="About">
            <StudioCard padded={false}>
              <StudioRow
                title="Device"
                caption="iPhone 15, portfolio edition"
                leading={<Info size={17} strokeWidth={1.8} />}
                chevron
                onClick={() => openApp('systeminfo')}
              />
              <StudioRow
                title="Candidate profile"
                caption="Bio, focus areas and links"
                leading={<User size={17} strokeWidth={1.8} />}
                chevron
                onClick={() => openApp('about')}
              />
            </StudioCard>
          </StudioSection>

          <p className="st-caption" style={{ textAlign: 'center' }}>
            {PORTFOLIO_DATA.personal.name}, Portfolio OS 18
          </p>
        </>
      )}

      {tab === 'display' && (
        <>
          <StudioHeadline
            title="Display"
            caption={theme === 'dark' ? 'Dark appearance is on.' : 'Light appearance is the default.'}
          />

          <StudioSection title="Appearance">
            <StudioSegmented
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
          </StudioSection>

          <StudioSection title="Brightness">
            <StudioCard className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="st-row__title">
                  <Sun size={15} strokeWidth={1.9} style={{ display: 'inline', marginRight: 6 }} />
                  Screen
                </span>
                <span className="st-caption">{brightness}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={brightness}
                onChange={(event) => setBrightness(Number(event.target.value))}
                aria-label="Screen brightness"
                className="st-range"
              />
            </StudioCard>
          </StudioSection>

          <StudioSection title="Sound">
            <StudioCard className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="st-row__title">
                  <Volume2 size={15} strokeWidth={1.9} style={{ display: 'inline', marginRight: 6 }} />
                  Volume
                </span>
                <span className="st-caption">{volume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                aria-label="Volume"
                className="st-range"
              />
            </StudioCard>
          </StudioSection>

          <StudioSection title="Behaviour">
            <StudioCard padded={false}>
              <div className="st-row">
                <span className="st-row__lead">
                  <BellOff size={17} strokeWidth={1.8} />
                </span>
                <span className="st-row__body">
                  <span className="st-row__title">Silent mode</span>
                  <span className="st-row__caption">Mutes interface sounds</span>
                </span>
                <StudioSwitch checked={silentMode} onChange={toggleSilentMode} label="Silent mode" />
              </div>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Reduce motion</span>
                  <span className="st-row__caption">Shortens transitions across the OS</span>
                </span>
                <StudioSwitch checked={reduceMotion} onChange={toggleReduceMotion} label="Reduce motion" />
              </div>
            </StudioCard>
          </StudioSection>
        </>
      )}

      {tab === 'wallpaper' && (
        <>
          <StudioHeadline title="Wallpaper" caption="Choose one for both screens, or set them separately." />

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Lock Screen', wallpaper: lockWallpaper, kind: 'lock' },
              { label: 'Home Screen', wallpaper: homeWallpaper, kind: 'home' }
            ].map((preview) => (
              <div key={preview.kind} className="flex flex-col gap-1.5">
                <div
                  className="st-thumb"
                  style={{ height: 168, background: preview.wallpaper.thumbnailStyle }}
                >
                  {preview.kind === 'lock' ? (
                    <div className="flex flex-col items-center pt-5 text-white">
                      <span style={{ fontSize: 8, opacity: 0.85 }}>Monday</span>
                      <span style={{ fontSize: 22, fontWeight: 500, lineHeight: 1 }}>9:41</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-1 px-3 pt-6">
                      <span className="rounded-[4px]" style={{ height: 14, background: 'rgba(255,255,255,0.28)' }} />
                      <span className="rounded-[4px]" style={{ height: 14, background: 'rgba(255,255,255,0.28)' }} />
                      <span className="rounded-[4px]" style={{ height: 14, background: 'rgba(255,255,255,0.28)' }} />
                      <span className="rounded-[4px]" style={{ height: 14, background: 'rgba(255,255,255,0.28)' }} />
                    </div>
                  )}
                </div>
                <span className="st-caption">{preview.label}</span>
              </div>
            ))}
          </div>

          <StudioSegmented
            ariaLabel="Wallpaper target"
            value={target}
            onChange={(next) => setTarget(next as 'both' | 'lock' | 'home')}
            options={[
              { value: 'both', label: 'Both' },
              { value: 'lock', label: 'Lock' },
              { value: 'home', label: 'Home' }
            ]}
          />

          <div className="grid grid-cols-4 gap-2">
            {WALLPAPERS.map((wallpaper) => {
              const isSelected = target === 'lock' ? lockWallpaperId === wallpaper.id : wallpaperId === wallpaper.id;
              return (
                <button
                  key={wallpaper.id}
                  type="button"
                  onClick={() => setWallpaper(wallpaper.id, target)}
                  aria-label={`Use wallpaper ${wallpaper.name}`}
                  aria-pressed={isSelected}
                  className="st-thumb"
                  style={{ aspectRatio: '2 / 3', background: wallpaper.thumbnailStyle }}
                >
                  {isSelected ? (
                    <span className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.28)' }}>
                      <span
                        className="flex items-center justify-center rounded-full"
                        style={{ width: 22, height: 22, background: 'var(--st-ink)', color: 'var(--st-bg)' }}
                      >
                        <Check size={13} strokeWidth={3} />
                      </span>
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <StudioSection title="Motion">
            <StudioCard padded={false}>
              <div className="st-row">
                <span className="st-row__body">
                  <span className="st-row__title">Perspective zoom</span>
                  <span className="st-row__caption">Tilts the wallpaper as the home screen pages</span>
                </span>
                <StudioSwitch checked={perspectiveZoom} onChange={togglePerspectiveZoom} label="Perspective zoom" />
              </div>
            </StudioCard>
          </StudioSection>

          <StudioStatStrip
            stats={[
              { value: String(WALLPAPERS.length), label: 'Wallpapers' },
              { value: theme === 'dark' ? 'Dark' : 'Light', label: 'Appearance' },
              { value: `${brightness}%`, label: 'Brightness' }
            ]}
          />
        </>
      )}
    </StudioScreen>
  );
};
