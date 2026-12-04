import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';
import { HomeIconAppearance } from '../../store/useOSStore';
import { APPS_REGISTRY } from '../../data/appsRegistry';
import { IconSurface, TINT_SWATCHES } from './IconSurface';
import { IOS_SPRING, IOS_SPRING_FAST } from '../../utils/motion';

type Mode = HomeIconAppearance['mode'];

const MODES: { key: Mode; label: string }[] = [
  { key: 'auto', label: 'Automatic' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
  { key: 'tinted', label: 'Tinted' }
];

interface CustomizeHomeSheetProps {
  open: boolean;
  appearance: HomeIconAppearance;
  isDark: boolean;
  onChange: (patch: Partial<HomeIconAppearance>) => void;
  onClose: () => void;
}

const SAMPLE = APPS_REGISTRY.find((app) => app.id === 'recruiter') || APPS_REGISTRY[0];

export const CustomizeHomeSheet: React.FC<CustomizeHomeSheetProps> = ({
  open,
  appearance,
  isDark,
  onChange,
  onClose
}) => {
  const sheetBg = isDark ? 'rgba(28,28,30,0.92)' : 'rgba(242,242,247,0.94)';
  const text = isDark ? 'text-white' : 'text-black';
  const subText = isDark ? 'text-white/60' : 'text-black/55';
  const panel = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-0 z-[70] flex flex-col justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          data-testid="home-customize-sheet"
        >
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={IOS_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="relative rounded-t-[28px] border-t border-white/12 px-4 pt-2 pb-7"
            style={{ background: sheetBg, backdropFilter: 'blur(40px) saturate(180%)' }}
          >
            <div className={`mx-auto w-9 h-[4px] rounded-full mb-3 ${isDark ? 'bg-white/25' : 'bg-black/20'}`} />
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-[19px] font-bold tracking-tight ${text}`}>Customize</h2>
              <button
                onClick={onClose}
                data-testid="home-customize-done"
                className="h-[30px] px-3.5 rounded-full bg-[#0a84ff] text-white text-[13px] font-semibold active:scale-95 transition-transform"
              >
                Done
              </button>
            </div>

            <p className={`text-[11px] uppercase tracking-wide mb-2 ${subText}`}>App Icon</p>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {MODES.map((mode) => {
                const selected = appearance.mode === mode.key;
                return (
                  <button
                    key={mode.key}
                    data-testid={`icon-mode-${mode.key}`}
                    aria-pressed={selected}
                    onClick={() => onChange({ mode: mode.key })}
                    className="flex flex-col items-center gap-1.5 py-2 rounded-[16px] transition-colors"
                    style={{ background: selected ? (isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)') : 'transparent' }}
                  >
                    <IconSurface
                      app={SAMPLE}
                      appearance={{ mode: mode.key, tint: appearance.tint, hideLabels: false }}
                      size="38px"
                      radius="10px"
                    />
                    <span className={`text-[10px] font-medium ${selected ? text : subText}`}>{mode.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence initial={false}>
              {appearance.mode === 'tinted' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={IOS_SPRING_FAST}
                  className="overflow-hidden"
                >
                  <p className={`text-[11px] uppercase tracking-wide mb-2 ${subText}`}>Tint Colour</p>
                  <div className="flex items-center justify-between mb-4">
                    {TINT_SWATCHES.map((swatch) => {
                      const selected = appearance.tint.toLowerCase() === swatch.value.toLowerCase();
                      return (
                        <button
                          key={swatch.value}
                          data-testid={`icon-tint-${swatch.name.toLowerCase()}`}
                          aria-label={swatch.name}
                          aria-pressed={selected}
                          onClick={() => onChange({ tint: swatch.value })}
                          className="w-[38px] h-[38px] rounded-full flex items-center justify-center active:scale-95 transition-transform"
                          style={{ background: swatch.value, boxShadow: selected ? '0 0 0 3px rgba(255,255,255,0.85)' : 'none' }}
                        >
                          {selected && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div
              className="flex items-center justify-between rounded-[14px] px-3.5 h-[48px]"
              style={{ background: panel }}
            >
              <span className={`text-[14px] ${text}`}>Hide App Labels</span>
              <button
                role="switch"
                aria-checked={appearance.hideLabels}
                aria-label="Hide app labels"
                data-testid="icon-hide-labels"
                onClick={() => onChange({ hideLabels: !appearance.hideLabels })}
                className="relative w-[51px] h-[31px] rounded-full transition-colors"
                style={{ background: appearance.hideLabels ? '#30d158' : isDark ? 'rgba(120,120,128,0.4)' : 'rgba(120,120,128,0.32)' }}
              >
                <motion.span
                  layout
                  transition={IOS_SPRING_FAST}
                  className="absolute top-[2px] w-[27px] h-[27px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.25)]"
                  style={{ left: appearance.hideLabels ? 22 : 2 }}
                />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
