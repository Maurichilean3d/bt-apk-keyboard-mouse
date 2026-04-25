import React from 'react';
import { Nipple } from './Nipple';
import { Maximize2 } from 'lucide-react';

interface KeyboardProps {
  onKeyPress: (key: string) => void;
  onNippleMove: (delta: { x: number; y: number }) => void;
  onNippleActive: (active: boolean) => void;
  onToggleTrackpad: () => void;
}

interface KeyProps {
  value: string;
  className?: string;
  onClick: (val: string) => void;
}

const Key: React.FC<KeyProps> = ({ value, className = "", onClick }) => (
  <button 
    className={`key-btn ${className}`}
    onClick={() => onClick(value)}
  >
    {value}
  </button>
);

export const Keyboard: React.FC<KeyboardProps> = ({ 
  onKeyPress, 
  onNippleMove, 
  onNippleActive, 
  onToggleTrackpad 
}) => {
  const row1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
  const row2Left = ['A', 'S', 'D', 'F', 'G'];
  const row2Right = ['H', 'J', 'K', 'L', 'Ñ'];
  const row3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '-'];

  return (
    <div className="flex flex-col gap-3 p-3 w-full max-w-full mx-auto keyboard-container">
      {/* Row 1 */}
      <div className="key-row">
        {row1.map(k => <Key key={k} value={k} onClick={onKeyPress} />)}
      </div>

      {/* Row 2 - Split by Nipple */}
      <div className="key-row">
        {row2Left.map(k => <Key key={k} value={k} onClick={onKeyPress} />)}
        <div className="relative w-10 flex items-center justify-center">
            <Nipple onMove={onNippleMove} onActiveChange={onNippleActive} />
        </div>
        {row2Right.map(k => <Key key={k} value={k} onClick={onKeyPress} />)}
      </div>

      {/* Row 3 */}
      <div className="key-row">
        <Key value="SHIFT" className="special-key flex-[1.5]" onClick={onKeyPress} />
        {row3.map(k => <Key key={k} value={k} onClick={onKeyPress} />)}
        <Key value="BKSP" className="special-key flex-[1.5]" onClick={onKeyPress} />
      </div>

      {/* Row 4 */}
      <div className="key-row">
        <Key value="CTRL" className="special-key" onClick={onKeyPress} />
        <Key value="ALT" className="special-key" onClick={onKeyPress} />
        <Key value="SPACE" className="flex-[4] !bg-[#1e293b]" onClick={onKeyPress} />
        <button 
          onClick={onToggleTrackpad}
          className="key-btn !bg-[#3b82f6] !text-white flex-[2] flex flex-col items-center justify-center gap-0.5"
        >
          <div className="font-bold text-sm">TRACKPAD</div>
          <div className="text-[10px] opacity-70 font-normal">CAMBIAR MODO</div>
        </button>
        <Key value="ENTER" className="special-key flex-[2]" onClick={onKeyPress} />
      </div>
    </div>
  );
};
