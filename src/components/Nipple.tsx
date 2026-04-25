import React, { useState, useRef, useEffect } from 'react';
import { motion, useAnimation } from 'motion/react';

interface NippleProps {
  onMove: (delta: { x: number; y: number }) => void;
  onActiveChange: (active: boolean) => void;
}

export const Nipple: React.FC<NippleProps> = ({ onMove, onActiveChange }) => {
  const [isDragging, setIsDragging] = useState(false);
  const nippleRef = useRef<HTMLDivElement>(null);
  const startPos = useRef({ x: 0, y: 0 });
  const controls = useAnimation();

  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    setIsDragging(true);
    onActiveChange(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    startPos.current = { x: clientX, y: clientY };
    
    // Feedback animation
    controls.start({ scale: 1.2 });
  };

  const handleTouchMove = (e: any) => {
    if (!isDragging) return;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const dx = clientX - startPos.current.x;
    const dy = clientY - startPos.current.y;
    
    // Normalize and send move event (sensitivity factor)
    onMove({ x: dx * 0.1, y: dy * 0.1 });
    
    // Visual tilt
    const maxTilt = 10;
    const tiltX = Math.max(Math.min(dx, maxTilt), -maxTilt);
    const tiltY = Math.max(Math.min(dy, maxTilt), -maxTilt);
    
    controls.set({ x: tiltX, y: tiltY });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    onActiveChange(false);
    controls.start({ scale: 1, x: 0, y: 0 });
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleTouchMove);
      window.addEventListener('mouseup', handleTouchEnd);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleTouchEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleTouchMove);
      window.removeEventListener('mouseup', handleTouchEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging]);

  return (
    <div className="relative w-12 h-12 flex items-center justify-center z-20">
      <motion.div
        ref={nippleRef}
        animate={controls}
        onMouseDown={handleTouchStart}
        onTouchStart={handleTouchStart}
        className="w-6 h-6 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(239,68,68,0.6),inset_0_0_5px_rgba(0,0,0,0.5)] border-2 border-rose-800 cursor-pointer flex items-center justify-center z-20"
      >
        <div className="w-2 h-2 rounded-full bg-rose-400/50 blur-[0.5px]" />
      </motion.div>
    </div>
  );
};
