import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useOSStore } from '../../store/useOSStore';
import { AppIconGlyph } from '../ui/AppIconGlyph';
import { IOS_SPRING_FAST } from '../../utils/motion';

/**
 * Incoming banners drop out of the Dynamic Island, sit for ~4 seconds and can be
 * flicked away upwards. Tapping opens the source app.
 */
export const NotificationBanner: React.FC = () => {
  const { banner, pushBanner, openApp } = useOSStore();

  React.useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => pushBanner(null), 4000);
    return () => window.clearTimeout(timer);
  }, [banner, pushBanner]);

  return (
    <AnimatePresence>
      {banner && (
        <motion.div
          key={banner.id}
          initial={{ y: -110, opacity: 0, scale: 0.94 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -120, opacity: 0, scale: 0.96, transition: { duration: 0.22, ease: [0.32, 0.72, 0, 1] } }}
          transition={IOS_SPRING_FAST}
          drag="y"
          dragConstraints={{ top: -120, bottom: 0 }}
          dragElastic={0.16}
          dragMomentum={false}
          onDragEnd={(_, info) => {
            if (info.offset.y < -28 || info.velocity.y < -350) pushBanner(null);
          }}
          onClick={() => {
            openApp(banner.appId);
            pushBanner(null);
          }}
          className="absolute left-2 right-2 top-[46px] z-[107] mx-auto max-w-[366px] rounded-[24px] border border-white/15 px-3 py-2.5 flex items-start gap-2.5 cursor-pointer select-none"
          style={{
            background: 'rgba(28,28,30,0.82)',
            backdropFilter: 'blur(38px) saturate(180%)',
            WebkitBackdropFilter: 'blur(38px) saturate(180%)',
            boxShadow: '0 18px 40px rgba(0,0,0,0.45)'
          }}
          data-testid="notification-banner"
        >
          <div className={`w-8 h-8 rounded-[9px] bg-gradient-to-tr ${banner.gradient} flex items-center justify-center shrink-0 text-white`}>
            <AppIconGlyph name={banner.iconName} className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0 text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-white/70 truncate">{banner.appName}</span>
              <span className="text-[10px] text-white/45 ml-auto shrink-0">{banner.time}</span>
            </div>
            <p className="text-[12px] font-semibold text-white truncate">{banner.title}</p>
            <p className="text-[11px] text-white/70 leading-snug line-clamp-2">{banner.body}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
