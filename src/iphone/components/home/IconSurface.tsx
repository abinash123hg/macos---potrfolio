import React from 'react';
import { AppDefinition } from '../../types';
import { HomeIconAppearance } from '../../store/useOSStore';
import { AppIconGlyph } from '../ui/AppIconGlyph';
import { APP_ICON_ART } from './AppIconArt';

/** Mix a hex colour toward black so tinted icons keep the iOS two-tone squircle. */
const shade = (hex: string, amount: number) => {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return hex;
  const r = Math.round(((num >> 16) & 255) * (1 - amount));
  const g = Math.round(((num >> 8) & 255) * (1 - amount));
  const b = Math.round((num & 255) * (1 - amount));
  return `rgb(${r}, ${g}, ${b})`;
};

export const TINT_SWATCHES = [
  { name: 'Blue', value: '#0A84FF' },
  { name: 'Purple', value: '#BF5AF2' },
  { name: 'Pink', value: '#FF375F' },
  { name: 'Orange', value: '#FF9F0A' },
  { name: 'Green', value: '#30D158' },
  { name: 'Graphite', value: '#8E8E93' }
];

// Apple's icon outline is a superellipse, not a rounded rectangle: the curvature
// runs continuously into the straight edges. A mask scales with the element, so
// one path gives every surface (60px home grid down to 36px library rows) the
// same silhouette instead of a fixed radius that reads boxier as icons shrink.
const SQUIRCLE_PATH =
  'M50 0C73 0 88.5 0 94.2 5.8 100 11.5 100 27 100 50 100 73 100 88.5 94.2 94.2 88.5 100 73 100 50 100 27 100 11.5 100 5.8 94.2 0 88.5 0 73 0 50 0 27 0 11.5 5.8 5.8 11.5 0 27 0 50 0Z';

export const SQUIRCLE_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${SQUIRCLE_PATH}" fill="#000"/></svg>`
)}")`;

export const SQUIRCLE_MASK_STYLE: React.CSSProperties = {
  maskImage: SQUIRCLE_MASK,
  WebkitMaskImage: SQUIRCLE_MASK,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat'
};

interface IconSurfaceProps {
  app: AppDefinition;
  appearance: HomeIconAppearance;
  size?: string;
  radius?: string;
  className?: string;
}

/**
 * The squircle itself. All three surfaces (home grid, App Library, context menu)
 * share it so Light / Dark / Tinted rendering stays identical everywhere.
 *
 * The outline is a mask on the inner layer, and a mask clips the element's own
 * box-shadow with it, so the drop shadow sits on an unmasked wrapper that
 * matches the same radius. Nothing is filtered, which keeps a full home grid of
 * icons cheap to composite while dragging.
 */
export const IconSurface: React.FC<IconSurfaceProps> = ({
  app,
  appearance,
  size = 'var(--ios-icon-size, 60px)',
  radius = 'var(--ios-icon-radius, 13.5px)',
  className = ''
}) => {
  const { mode, tint } = appearance;
  const tinted = mode === 'tinted';
  // Flat vector artwork (original per-app drawings) replaces the generic
  // gradient + glyph pair unless the user picked Tinted mode.
  const art = tinted ? undefined : APP_ICON_ART[app.id];
  const ArtSvg = art?.Svg;

  return (
    <div
      data-app-id={app.id}
      data-icon-mode={mode}
      className={`relative shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        // Home-screen icons sit almost flat on the wallpaper. The old
        // 0 4px 10px/0.32 shadow lifted every tile off the screen and made the
        // grid look like a floating sticker sheet.
        boxShadow: '0 1px 3px rgba(0,0,0,0.10)'
      }}
    >
      <div
        className={`ios-app-tile absolute inset-0 overflow-hidden flex items-center justify-center text-white ${
          tinted || art ? '' : `bg-gradient-to-b ${app.gradient}`
        }`}
        style={{
          // The home-screen CSS gives every .ios-app-tile the icon size, which
          // would blow the smaller library tiles back up to 60px: pin this one to
          // whatever the wrapper was asked for.
          width: '100%',
          height: '100%',
          borderRadius: radius,
          // The home-screen CSS sizes every glyph from this variable; percentage
          // keeps it proportional on the smaller library / menu surfaces too.
          ['--ios-icon-glyph' as string]: '52%',
          ...(tinted
            ? { backgroundImage: `linear-gradient(180deg, ${tint} 0%, ${shade(tint, 0.26)} 100%)` }
            : art
              ? { background: art.bg }
              : {}),
          ...SQUIRCLE_MASK_STYLE
        }}
      >
        {ArtSvg ? <ArtSvg /> : <AppIconGlyph name={app.iconName} className="text-white" />}
        {/*
          Dark mode darkens the icon artwork (iOS does this). Light mode does
          NOT wash it with a white film, the old 22%/8% overlay sat on every
          tile and was why the whole grid looked hazy next to a real iPhone.
        */}
        {mode === 'dark' && (
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.26), rgba(0,0,0,0.46))' }}
          />
        )}
      </div>
    </div>
  );
};
