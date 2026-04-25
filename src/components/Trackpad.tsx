import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Keyboard as KeyboardIcon, Move } from 'lucide-react';

interface TrackpadProps {
  onMove: (delta: { x: number; y: number }) => void;
  onToggleKeyboard: () => void;
  onScroll: (deltaY: number) => void;
}

export const Trackpad: React.FC<TrackpadProps> = ({ onMove, onToggleKeyboard, onScroll }) => {
  const lastPos = useRef({ x: 0, y: 0 });

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    
    if (lastPos.current.x !== 0) {
      const dx = clientX - lastPos.current.x;
      const dy = clientY - lastPos.current.y;
      onMove({ x: dx, y: dy });
    }
    
    lastPos.current = { x: clientX, y: clientY };
  };

  const handleTouchEnd = () => {
    lastPos.current = { x: 0, y: 0 };
  };

  return (
    <div className="flex flex-col w-full h-[350px] gap-3 p-3 relative keyboard-container">
      <div 
        className="flex-1 bg-[#020617] rounded-xl border-2 border-slate-800 shadow-inner flex items-center justify-center relative overflow-hidden group touch-none"
        onMouseMove={handleTouchMove}
        onTouchMove={handleTouchMove}
        onMouseUp={handleTouchEnd}
        onMouseLeave={handleTouchEnd}
        onTouchEnd={handleTouchEnd}
      >
        <Move className="text-blue-500/20 group-hover:text-blue-500/40 transition-colors" size={64} />
        
        {/* Precision grid */}
        <div className="absolute inset-0 grid grid-cols-12 gap-0 opacity-[0.05] pointer-events-none">
          {Array.from({ length: 144 }).map((_, i) => (
            <div key={i} className="border-[0.5px] border-blue-400" />
          ))}
        </div>
      </div>

      <div className="flex gap-3 h-16">
        <button 
          onClick={onToggleKeyboard}
          className="bg-[#1e293b] hover:bg-[#334155] rounded-lg flex-[1] flex items-center justify-center gap-3 font-bold text-xs uppercase tracking-widest transition-colors shadow-md active:translate-y-0.5"
        >
          <KeyboardIcon size={18} className="text-blue-400" />
          TECLADO
        </button>
        <div className="bg-[#1e293b] rounded-lg flex-[2] flex items-center justify-around font-bold text-[10px] text-slate-500 uppercase tracking-[0.2em] border border-slate-800/50 shadow-inner">
            CLICK IZQ
            <div className="w-[1px] h-6 bg-slate-800" />
            CLICK DER
        </div>
      </div>
    </div>
  );
};
