import React from 'react';
import { motion, animate } from 'motion/react';
import { Delete, X } from 'lucide-react';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

interface Props {
  onComplete: (code: string) => void;
  errorKey: number;
  onCancel: () => void;
}

export const PasscodePad: React.FC<Props> = ({ onComplete, errorKey, onCancel }) => {
  const [digits, setDigits] = React.useState('');
  const shakeRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (errorKey === 0) return;
    setDigits('');
    const node = shakeRef.current;
    if (node) animate(node, { x: [0, -10, 9, -7, 6, -3, 0] }, { duration: 0.38, ease: 'easeOut' });
  }, [errorKey]);

  const press = (key: string) => {
    if (key === 'del') {
      setDigits((prev) => prev.slice(0, -1));
      return;
    }
    if (!key || digits.length >= 4) return;
    const next = digits + key;
    setDigits(next);
    if (next.length === 4) {
      window.setTimeout(() => onComplete(next), 90);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      className="absolute inset-0 z-[95] flex flex-col items-center justify-between bg-black/72 backdrop-blur-2xl px-8 pt-16 pb-9 text-white select-none"
    >
      <div className="w-full flex justify-end">
        <button
          type="button"
          aria-label="Cancel passcode"
          onClick={onCancel}
          className="w-9 h-9 rounded-full bg-white/12 flex items-center justify-center active:scale-95 transition-transform"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div ref={shakeRef} className="flex flex-col items-center gap-4">
        <p className="text-[15px] font-medium text-white/85">Enter Passcode</p>
        <div className="flex items-center gap-4">
          {[0, 1, 2, 3].map((index) => (
            <span
              key={index}
              className={`w-3 h-3 rounded-full border transition-all ${
                index < digits.length ? 'bg-white border-white' : 'border-white/50 bg-transparent'
              }`}
            />
          ))}
        </div>
        <p className="text-[11px] text-white/40">Demo passcode 1234</p>
      </div>

      <div className="grid grid-cols-3 gap-x-6 gap-y-4 w-full max-w-[280px]">
        {KEYS.map((key, index) => {
          if (!key) return <span key={`empty-${index}`} />;
          const isDelete = key === 'del';
          return (
            <button
              key={key}
              type="button"
              aria-label={isDelete ? 'Delete digit' : `Digit ${key}`}
              onClick={() => press(key)}
              className={`mx-auto w-[68px] h-[68px] rounded-full flex items-center justify-center text-[28px] font-light active:scale-[0.92] transition-transform ${
                isDelete ? 'bg-transparent text-white' : 'bg-white/14 text-white'
              }`}
              style={{ backdropFilter: 'blur(14px)' }}
            >
              {isDelete ? <Delete className="w-6 h-6" /> : key}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
};
