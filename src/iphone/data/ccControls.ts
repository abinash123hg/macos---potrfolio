// Control Center catalogue + layout model.
// Every control knows its default grid footprint; the layout itself lives in
// the OS store so it can be reordered, resized and persisted per page.

export type CcSize = 'small' | 'medium' | 'large' | 'tall';

export type CcCategory = 'Connectivity' | 'Display' | 'Media' | 'Utilities' | 'Smart Home' | 'Portfolio';

export interface CcControlDef {
  id: string;
  label: string;
  description: string;
  category: CcCategory;
  defaultSize: CcSize;
  /** Sliders keep their vertical footprint; everything else cycles square sizes. */
  kind: 'toggle' | 'slider' | 'cluster' | 'action' | 'button';
}

export const CC_SIZE_SPAN: Record<CcSize, { col: number; row: number; w: number; h: number }> = {
  small: { col: 1, row: 1, w: 74, h: 74 },
  medium: { col: 2, row: 1, w: 158, h: 74 },
  tall: { col: 1, row: 2, w: 74, h: 158 },
  large: { col: 2, row: 2, w: 158, h: 158 }
};

export const CC_CONTROLS: CcControlDef[] = [
  { id: 'connectivity', label: 'Connectivity', description: 'Airplane, Cellular, Wi-Fi and Bluetooth in one cluster', category: 'Connectivity', defaultSize: 'large', kind: 'cluster' },
  { id: 'media', label: 'Now Playing', description: 'Compact track playback controls and album art', category: 'Media', defaultSize: 'large', kind: 'cluster' },
  { id: 'dark_mode', label: 'Dark Mode', description: 'Switch the entire interface between light and dark', category: 'Display', defaultSize: 'small', kind: 'toggle' },
  { id: 'brightness', label: 'Brightness', description: 'Vertical screen brightness slider', category: 'Display', defaultSize: 'tall', kind: 'slider' },
  { id: 'volume', label: 'Volume', description: 'Vertical output volume slider', category: 'Display', defaultSize: 'tall', kind: 'slider' },
  { id: 'orientation', label: 'Orientation Lock', description: 'Lock the screen rotation', category: 'Display', defaultSize: 'small', kind: 'toggle' },
  { id: 'mirroring', label: 'Screen Mirroring', description: 'Mirror to an Apple TV or Mac', category: 'Display', defaultSize: 'small', kind: 'action' },
  { id: 'focus', label: 'Focus', description: 'Do Not Disturb, Work, Personal or Sleep', category: 'Display', defaultSize: 'small', kind: 'toggle' },
  { id: 'text_size', label: 'Text Size', description: 'Cycle the interface text size', category: 'Display', defaultSize: 'small', kind: 'button' },
  { id: 'flashlight', label: 'Flashlight', description: 'Four-level LED torch', category: 'Utilities', defaultSize: 'small', kind: 'toggle' },
  { id: 'timer', label: 'Timer', description: 'Countdown timer with presets', category: 'Utilities', defaultSize: 'small', kind: 'action' },
  { id: 'calculator', label: 'Calculator', description: 'Quick calculator pad', category: 'Utilities', defaultSize: 'small', kind: 'action' },
  { id: 'camera', label: 'Camera', description: 'Open the Camera app', category: 'Utilities', defaultSize: 'small', kind: 'action' },
  { id: 'notes', label: 'Notes', description: 'Open the Notes app', category: 'Utilities', defaultSize: 'small', kind: 'action' },
  { id: 'screen_recording', label: 'Screen Recording', description: 'Three second countdown capture', category: 'Utilities', defaultSize: 'small', kind: 'button' },
  { id: 'low_power', label: 'Low Power Mode', description: 'Turns the battery yellow and reduces work', category: 'Utilities', defaultSize: 'small', kind: 'toggle' },
  { id: 'voice_memos', label: 'Voice Memos', description: 'Quick audio note recorder', category: 'Utilities', defaultSize: 'small', kind: 'action' },
  { id: 'cellular_solo', label: 'Cellular Data', description: 'Direct 5G toggle', category: 'Connectivity', defaultSize: 'small', kind: 'toggle' },
  { id: 'airdrop_solo', label: 'AirDrop', description: 'Cycle AirDrop visibility', category: 'Connectivity', defaultSize: 'small', kind: 'button' },
  { id: 'vpn_solo', label: 'VPN', description: 'Toggle the WireGuard tunnel', category: 'Connectivity', defaultSize: 'small', kind: 'toggle' },
  { id: 'home', label: 'Home', description: 'Smart home scenes and accessories', category: 'Smart Home', defaultSize: 'small', kind: 'action' },
  { id: 'resume_shortcut', label: 'Resume PDF', description: 'Download the official resume', category: 'Portfolio', defaultSize: 'medium', kind: 'action' },
  { id: 'restart', label: 'Restart', description: 'Return to the portfolio landing page', category: 'Portfolio', defaultSize: 'medium', kind: 'action' }
];

export const CC_CONTROL_MAP: Record<string, CcControlDef> = Object.fromEntries(
  CC_CONTROLS.map((control) => [control.id, control])
);

export interface CcTile {
  id: string;
  size: CcSize;
}

export interface CcPage {
  id: string;
  name: string;
  /** Which surface the page renders. Built-in pages have dedicated views. */
  kind: 'controls' | 'music' | 'home' | 'connectivity';
  tiles: CcTile[];
}

const t = (id: string, size?: CcSize): CcTile => ({
  id,
  size: size || CC_CONTROL_MAP[id]?.defaultSize || 'small'
});

export const DEFAULT_CC_PAGES: CcPage[] = [
  {
    id: 'page-favorites',
    name: 'Favorites',
    kind: 'controls',
    tiles: [
      t('connectivity'),
      t('media'),
      t('orientation'),
      t('mirroring'),
      t('focus'),
      t('brightness'),
      t('volume'),
      t('dark_mode'),
      t('flashlight'),
      t('timer'),
      t('calculator'),
      t('camera'),
      t('low_power'),
      t('screen_recording'),
      t('home')
    ]
  },
  { id: 'page-music', name: 'Music', kind: 'music', tiles: [] },
  { id: 'page-home', name: 'Home', kind: 'home', tiles: [] },
  {
    id: 'page-connectivity',
    name: 'Connectivity',
    kind: 'connectivity',
    tiles: [t('cellular_solo'), t('airdrop_solo'), t('vpn_solo'), t('text_size')]
  }
];

export const MAX_CC_PAGES = 15;

export const nextPageId = (pages: CcPage[]) => {
  let index = pages.length + 1;
  while (pages.some((page) => page.id === `page-${index}`)) index += 1;
  return `page-${index}`;
};
