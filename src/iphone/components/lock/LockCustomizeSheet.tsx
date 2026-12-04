import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Flashlight,
  Camera,
  Timer,
  FileText,
  X,
  Sparkles
} from 'lucide-react';
import { useOSStore, type LockClockStyle } from '../../store/useOSStore';

interface Props {
  onClose: () => void;
}

const FONT_OPTIONS: { id: LockClockStyle['font']; label: string; sample: string }[] = [
  { id: 'default', label: 'SF Pro', sample: 'SF Pro' },
  { id: 'rounded', label: 'Rounded', sample: 'Rounded' },
  { id: 'serif', label: 'Serif', sample: 'Serif' },
  { id: 'mono', label: 'Mono', sample: 'Mono' }
];

const COLORS = ['#ffffff', '#ffd60a', '#ff9f0a', '#ff375f', '#bf5af2', '#0a84ff', '#30d158', '#64d2ff'];

const CONTROL_OPTIONS: { id: string | null; label: string; icon: typeof Flashlight | null }[] = [
  { id: 'flashlight', label: 'Flashlight', icon: Flashlight },
  { id: 'camera', label: 'Camera', icon: Camera },
  { id: 'timer', label: 'Timer', icon: Timer },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: null, label: 'None', icon: null }
];

export const LockCustomizeSheet: React.FC<Props> = ({ onClose }) => {
  const {
    lockClockStyle,
    setLockClockStyle,
    lockCornerButtons,
    setLockCornerButtons,
    passcodeEnabled,
    setPasscodeEnabled
  } = useOSStore();
  const [hue, setHue] = React.useState(205);
  const [pickingSide, setPickingSide] = React.useState<'left' | 'right' | null>(null);

  const controlLabel = (value: string | null) =>
    CONTROL_OPTIONS.find((option) => option.id === value)?.label || 'None';

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      className="absolute inset-x-0 bottom-0 z-[70] max-h-[78%] overflow-y-auto no-scrollbar rounded-t-[30px] bg-neutral-900/92 backdrop-blur-3xl border-t border-white/15 px-5 pt-2.5 pb-[92px] text-white select-none"
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-white/25" />

      <div className="flex items-center justify-between pb-3">
        <h2 className="text-[15px] font-semibold">Customize</h2>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 rounded-full bg-white/12 text-[11px] font-semibold flex items-center gap-1 active:scale-95 transition-transform"
        >
          <Check className="w-3 h-3" strokeWidth={3} />
          Done
        </button>
      </div>

      <section className="mb-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45 mb-2">Clock Font</h3>
        <div className="grid grid-cols-4 gap-2">
          {FONT_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setLockClockStyle({ font: option.id })}
              className={`py-2.5 rounded-2xl border text-[11px] font-medium transition-all active:scale-[0.97] ${
                lockClockStyle.font === option.id
                  ? 'bg-white text-zinc-900 border-white'
                  : 'bg-white/[0.06] border-white/10 text-white/80'
              }`}
            >
              {option.sample}
            </button>
          ))}
        </div>
      </section>

      <section className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Clock Colour</h3>
          <button
            type="button"
            onClick={() => setLockClockStyle({ rainbow: !lockClockStyle.rainbow })}
            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 transition-all ${
              lockClockStyle.rainbow ? 'bg-white text-zinc-900' : 'bg-white/10 text-white/70'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            Rainbow
          </button>
        </div>

        <div className="flex items-center gap-2 mb-3">
          {COLORS.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Clock colour ${color}`}
              onClick={() => setLockClockStyle({ color, rainbow: false })}
              className={`w-7 h-7 rounded-full border-2 transition-transform active:scale-90 ${
                !lockClockStyle.rainbow && lockClockStyle.color.toLowerCase() === color
                  ? 'border-white scale-110'
                  : 'border-transparent'
              }`}
              style={{ background: color }}
            />
          ))}
        </div>

        <input
          type="range"
          min={0}
          max={360}
          value={hue}
          onChange={(event) => {
            const value = Number(event.target.value);
            setHue(value);
            setLockClockStyle({ color: `hsl(${value} 85% 70%)`, rainbow: false });
          }}
          aria-label="Clock hue"
          className="w-full h-1.5 rounded-full appearance-none"
          style={{
            background:
              'linear-gradient(90deg, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #32ade6, #007aff, #5856d6, #af52de, #ff2d55)'
          }}
        />
      </section>

      <section className="mb-4">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45 mb-2">
          Lock Screen Controls
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {(['left', 'right'] as const).map((side) => {
            const value = lockCornerButtons[side];
            const option = CONTROL_OPTIONS.find((item) => item.id === value);
            const Icon = option?.icon || X;
            return (
              <button
                key={side}
                type="button"
                onClick={() => setPickingSide(pickingSide === side ? null : side)}
                className="rounded-2xl bg-white/[0.06] border border-white/10 px-3 py-2.5 flex items-center gap-2 active:scale-[0.98] transition-transform"
              >
                <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-[9px] uppercase tracking-wide text-white/40">{side}</span>
                  <span className="block text-[11px] font-semibold">{option ? controlLabel(value) : 'None'}</span>
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence initial={false}>
          {pickingSide && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CONTROL_OPTIONS.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => {
                      setLockCornerButtons(
                        pickingSide === 'left' ? { left: option.id } : { right: option.id }
                      );
                      setPickingSide(null);
                    }}
                    className={`px-2.5 py-1.5 rounded-full text-[10px] font-semibold border transition-all ${
                      lockCornerButtons[pickingSide] === option.id
                        ? 'bg-white text-zinc-900 border-white'
                        : 'bg-white/[0.06] border-white/10 text-white/75'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section>
        <button
          type="button"
          onClick={() => setPasscodeEnabled(!passcodeEnabled)}
          className="w-full rounded-2xl bg-white/[0.06] border border-white/10 px-3 py-3 flex items-center justify-between"
        >
          <span className="text-left leading-tight">
            <span className="block text-[12px] font-semibold">Require Passcode</span>
            <span className="block text-[10px] text-white/45">Ask for 1234 after swiping up</span>
          </span>
          <span
            className={`w-11 h-6 rounded-full p-[2px] transition-colors ${
              passcodeEnabled ? 'bg-[#30d158]' : 'bg-white/20'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                passcodeEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </span>
        </button>
      </section>
    </motion.div>
  );
};
