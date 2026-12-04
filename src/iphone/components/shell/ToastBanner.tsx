import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { useOSStore } from '../../store/useOSStore';
import { IOS_SPRING_FAST } from '../../utils/motion';

/**
 * Lightweight confirmation HUD for in-app actions (share, save, add). Shares the
 * banner's glass treatment but no app icon or tap target, and it never steals
 * pointer events from the app underneath.
 */
export const ToastBanner: React.FC = () => {
  const { activeToast } = useOSStore();

  return (
    <AnimatePresence>
      {activeToast && (
        <motion.div
          key={activeToast.id}
          initial={{ y: -90, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -90, opacity: 0, scale: 0.98, transition: { duration: 0.2 } }}
          transition={IOS_SPRING_FAST}
          className="absolute left-3 right-3 z-[108] mx-auto max-w-[368px] rounded-[22px] border border-white/12 px-3.5 py-2.5 flex items-center gap-2.5 pointer-events-none select-none"
          style={{
            top: 'calc(var(--ios-statusbar-total, 3.4rem) + 48px)',
            background: 'rgba(28,28,30,0.86)',
            backdropFilter: 'blur(38px) saturate(180%)',
            WebkitBackdropFilter: 'blur(38px) saturate(180%)',
            boxShadow: '0 16px 36px rgba(0,0,0,0.45)'
          }}
          data-testid="ios-toast"
        >
          <div className="w-7 h-7 rounded-full bg-[#30d158]/20 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4 text-[#30d158]" />
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-[12px] font-semibold text-white truncate">{activeToast.title}</p>
            {activeToast.subtitle && (
              <p className="text-[11px] text-white/65 truncate">{activeToast.subtitle}</p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
