import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, LayoutGrid, MinusCircle } from 'lucide-react';
import { AppDefinition } from '../../types';
import { HomeIconAppearance } from '../../store/useOSStore';
import { IconSurface } from './IconSurface';
import { IOS_SPRING, IOS_SPRING_FAST } from '../../utils/motion';

interface IconContextMenuProps {
  app: AppDefinition;
  appearance: HomeIconAppearance;
  onClose: () => void;
  onOpen: () => void;
  onEditHomeScreen: () => void;
  onRemove: () => void;
}

/** Long-press menu: blurred backdrop, enlarged icon, then the action list. */
export const IconContextMenu: React.FC<IconContextMenuProps> = ({
  app,
  appearance,
  onClose,
  onOpen,
  onEditHomeScreen,
  onRemove
}) => {
  const rows = [
    { id: 'ctx-open', label: 'Open', Icon: ArrowUpRight, run: onOpen },
    { id: 'ctx-edit', label: 'Edit Home Screen', Icon: LayoutGrid, run: onEditHomeScreen },
    { id: 'ctx-remove', label: 'Remove from Home Screen', Icon: MinusCircle, run: onRemove }
  ];

  return (
    <motion.div
      className="absolute inset-0 z-[60] flex flex-col items-center justify-center px-8 select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      data-testid="home-context-menu"
    >
      <div className="absolute inset-0 bg-black/35 backdrop-blur-2xl" onClick={onClose} />
      <motion.div
        className="relative flex flex-col items-center"
        initial={{ scale: 0.86, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={IOS_SPRING}
      >
        <IconSurface app={app} appearance={appearance} size="88px" radius="22px" />
        <p className="mt-3 text-[15px] font-semibold text-white" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
          {app.name}
        </p>
        <motion.div
          className="mt-5 w-[248px] rounded-[16px] overflow-hidden bg-[#2c2c2e]/78 backdrop-blur-2xl border border-white/12 shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={IOS_SPRING_FAST}
        >
          {rows.map(({ id, label, Icon, run }, index) => (
            <button
              key={id}
              data-testid={id}
              onClick={run}
              className={`w-full h-[46px] flex items-center justify-between px-4 text-[14px] text-white active:bg-white/12 ${
                index > 0 ? 'border-t border-white/10' : ''
              }`}
            >
              <span>{label}</span>
              <Icon className="w-[17px] h-[17px] text-white/70" strokeWidth={2} />
            </button>
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
