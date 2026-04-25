import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface MouseButtonsProps {
  isVisible: boolean;
  onMouseButton: (btn: 'left' | 'right') => void;
}

export const MouseButtons: React.FC<MouseButtonsProps> = ({ isVisible, onMouseButton }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          className="fixed bottom-0 left-0 w-full flex gap-3 px-5 pb-5 z-30"
        >
          <button
            onMouseDown={() => onMouseButton('left')}
            onTouchStart={() => onMouseButton('left')}
            className="flex-1 h-[120px] bg-[#334155] border-2 border-[#3b82f6] rounded-xl shadow-[0_4px_0_0_#1e293b] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center font-bold text-white uppercase tracking-widest text-lg"
          >
            Click Izquierdo
          </button>
          <button
            onMouseDown={() => onMouseButton('right')}
            onTouchStart={() => onMouseButton('right')}
            className="flex-1 h-[120px] bg-[#334155] border-2 border-[#3b82f6] rounded-xl shadow-[0_4px_0_0_#1e293b] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center font-bold text-white uppercase tracking-widest text-lg"
          >
            Click Derecho
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
