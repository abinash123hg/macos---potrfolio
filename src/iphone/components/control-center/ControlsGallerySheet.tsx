import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Plus,
  Check,
  X,
  Sliders,
  Sun,
  Volume2,
  Wifi,
  Radio,
  Flame,
  Clock,
  Calculator,
  Camera,
  FileText,
  Video,
  Battery,
  Share2,
  ShieldCheck,
  Sparkles,
  Mic,
  RotateCw,
  Moon,
  Cast,
  Home,
  Music,
  Layers
} from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { CC_CONTROLS, MAX_CC_PAGES } from '../../data/ccControls';

interface Props {
  onClose: () => void;
}

const CONTROL_ICONS: Record<string, typeof Wifi> = {
  connectivity: Wifi,
  media: Music,
  dark_mode: Moon,
  brightness: Sun,
  volume: Volume2,
  orientation: RotateCw,
  mirroring: Cast,
  focus: Sparkles,
  text_size: Sliders,
  flashlight: Flame,
  timer: Clock,
  calculator: Calculator,
  camera: Camera,
  notes: FileText,
  screen_recording: Video,
  low_power: Battery,
  voice_memos: Mic,
  cellular_solo: Radio,
  airdrop_solo: Share2,
  vpn_solo: ShieldCheck,
  home: Home,
  resume_shortcut: FileText,
  restart: RotateCw
};

const CATEGORY_COLORS: Record<string, string> = {
  Connectivity: 'bg-blue-600',
  Display: 'bg-amber-500',
  Media: 'bg-pink-600',
  Utilities: 'bg-zinc-600',
  'Smart Home': 'bg-emerald-600',
  Portfolio: 'bg-indigo-600'
};

const CATEGORIES = ['All', 'Connectivity', 'Display', 'Media', 'Utilities', 'Smart Home', 'Portfolio'] as const;

export const ControlsGallerySheet: React.FC<Props> = ({ onClose }) => {
  const { ccPages, controlCenterPage, addCCTile, removeCCTile, resetCCTiles, addCCPage } = useOSStore();
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [search, setSearch] = useState('');

  const activeIndex = Math.min(controlCenterPage, ccPages.length - 1);
  const activePage = ccPages[activeIndex];
  // Music / Home / Connectivity are fixed surfaces; new controls land on Favorites.
  const targetIndex = activePage?.kind === 'controls' ? activeIndex : 0;
  const targetPage = ccPages[targetIndex];
  const pageTiles = useMemo(
    () => new Set((targetPage?.tiles || []).map((tile) => tile.id)),
    [targetPage]
  );

  const filtered = CC_CONTROLS.filter((control) => {
    const matchesCat = selectedCat === 'All' || control.category === selectedCat;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      control.label.toLowerCase().includes(query) ||
      control.description.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  const canAddPage = ccPages.length < MAX_CC_PAGES;

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      className="ios-keep-dark absolute inset-x-0 bottom-0 top-16 z-[150] rounded-t-[36px] bg-zinc-950/95 backdrop-blur-3xl border-t border-white/20 shadow-2xl p-4 flex flex-col text-white select-none overflow-hidden"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="mx-auto mb-2.5 h-1 w-9 shrink-0 rounded-full bg-white/25" />

      <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3 shrink-0">
        <div>
          <h2 className="text-sm font-bold tracking-tight">Controls Gallery</h2>
          <p className="text-[11px] text-zinc-400">
            Changes apply to <span className="text-zinc-200 font-medium">{targetPage?.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={resetCCTiles}
            className="text-[11px] font-semibold text-zinc-400 hover:text-zinc-200 px-2 py-1 rounded-lg bg-white/5 active:scale-95"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            aria-label="Close gallery"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-zinc-300 active:scale-95 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative mb-3 shrink-0">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search controls..."
          className="w-full bg-white/10 border border-white/10 rounded-2xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-all"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2.5 mb-2 shrink-0">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCat(cat)}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
              selectedCat === cat
                ? 'bg-white text-zinc-950 font-bold'
                : 'bg-white/10 text-zinc-400 hover:bg-white/15'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pb-3">
        {filtered.map((control) => {
          const isAdded = pageTiles.has(control.id);
          const Icon = CONTROL_ICONS[control.id] || Sliders;
          return (
            <div
              key={control.id}
              className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                isAdded ? 'bg-zinc-900/80 border-white/15' : 'bg-white/5 border-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-2xl ${CATEGORY_COLORS[control.category]} flex items-center justify-center text-white shadow-md shrink-0`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-white leading-tight">{control.label}</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5 line-clamp-1">{control.description}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  if (isAdded) removeCCTile(control.id, targetIndex);
                  else addCCTile(control.id, targetIndex);
                }}
                aria-label={isAdded ? `Remove ${control.label}` : `Add ${control.label}`}
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-bold text-xs transition-all active:scale-90 ${
                  isAdded
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/40'
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md'
                }`}
              >
                {isAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </button>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <p className="text-center text-[11px] text-zinc-500 py-8">No controls match “{search}”</p>
        )}
      </div>

      <button
        onClick={() => addCCPage()}
        disabled={!canAddPage}
        className="shrink-0 mb-1 w-full py-3 rounded-2xl bg-white/10 border border-white/15 text-xs font-semibold text-white flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-40"
      >
        <Layers className="w-4 h-4 text-blue-400" />
        <span>Add a Page</span>
        <span className="text-[10px] font-mono text-zinc-400 ml-1">
          {ccPages.length}/{MAX_CC_PAGES}
        </span>
      </button>
    </motion.div>
  );
};
