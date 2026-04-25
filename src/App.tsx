import React, { useState, useCallback } from 'react';
import { Keyboard } from './components/Keyboard';
import { Trackpad } from './components/Trackpad';
import { MouseButtons } from './components/MouseButtons';
import { motion, AnimatePresence } from 'motion/react';
import { clickHidMouse, connectHid, disconnectHid, isAndroidBridgeAvailable, isHidConnected, moveHidMouse, sendHidKey } from './lib/androidHid';

type Mode = 'keyboard' | 'trackpad';

export default function App() {
  const [mode, setMode] = useState<Mode>('keyboard');
  const [isNippleActive, setIsNippleActive] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [lastAction, setLastAction] = useState<string>('Esperando conexión...');

  const handleKeyPress = useCallback((key: string) => {
    setLastAction(`Key Sent: ${key}`);
    sendHidKey(key);
    console.log(`[HID] Sending Key: ${key}`);
  }, []);

  const handleMouseMove = useCallback((delta: { x: number; y: number }) => {
    setLastAction(`Mouse Move: x=${delta.x.toFixed(1)}, y=${delta.y.toFixed(1)}`);
    moveHidMouse(Math.round(delta.x), Math.round(delta.y));
  }, []);

  const handleMouseButton = useCallback((btn: 'left' | 'right') => {
    setLastAction(`Mouse Click: ${btn}`);
    clickHidMouse(btn);
    console.log(`[HID] Sending Click: ${btn}`);
  }, []);

  const handleConnectionToggle = useCallback(() => {
    if (isConnected) {
      disconnectHid();
      setIsConnected(false);
      setLastAction('Bluetooth HID desconectado');
      return;
    }

    if (!isAndroidBridgeAvailable()) {
      setLastAction('Abre esta UI dentro de la app Android para usar Bluetooth HID');
      return;
    }

    setLastAction('Solicitando conexión Bluetooth HID...');
    const requested = connectHid();
    if (!requested) {
      setIsConnected(false);
      setLastAction('No se pudo iniciar la conexión Bluetooth HID');
      return;
    }

    window.setTimeout(() => {
      const connected = isHidConnected();
      setIsConnected(connected);
      setLastAction(connected ? 'Bluetooth HID conectado' : 'Conexión iniciada. Empareja/acepta en el PC para completar.');
    }, 1200);
  }, [isConnected]);

  return (
    <div className="flex flex-col h-screen max-h-screen bg-[#0f172a] text-slate-200 font-sans overflow-hidden">
      <div className="flex items-center justify-between px-5 h-[40px] bg-[#020617] border-b border-slate-800/20 shadow-lg z-50">
        <div className="flex items-center gap-4">
          <span className="text-xs font-medium tracking-wide text-slate-400">
            {new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} • {isConnected ? 'HID Profile: Active' : 'HID Profile: Scanning'}
          </span>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-blue-500 animate-pulse' : 'bg-slate-600'}`} />
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-tighter">Bluetooth: {isConnected ? 'Connected' : 'Searching'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-tighter">Battery: 88%</span>
          </div>
        </div>
      </div>

      <div className="px-6 py-4 flex items-center justify-between bg-white/5 border-b border-white/5 mx-3 mt-3 rounded-xl backdrop-blur-sm">
        <div className="flex items-center gap-2 font-bold text-sm tracking-widest text-[#f8fafc]">
          <span className="text-[#3b82f6] text-xl">●</span> ESPAÑOL (ISO)
        </div>
        <div className="flex gap-3">
          <div
            className={`px-4 py-1.5 rounded-md text-[10px] font-bold tracking-widest transition-all ${mode === 'keyboard' ? 'bg-[#3b82f6] text-white shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'border border-slate-700 text-slate-500'}`}
          >
            TECLADO
          </div>
          <button
            onClick={handleConnectionToggle}
            className="px-4 py-1.5 rounded-md text-[10px] font-bold tracking-widest border border-slate-700 text-slate-400 hover:bg-slate-800 transition-all uppercase"
          >
            {isConnected ? 'Desconectar' : 'Vincular'}
          </button>
        </div>
      </div>

      <main className="flex-1 flex flex-col justify-center px-3 py-4 relative">
        <AnimatePresence mode="wait">
          {mode === 'keyboard' ? (
            <motion.div
              key="keyboard"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.05, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              <Keyboard
                onKeyPress={handleKeyPress}
                onNippleMove={handleMouseMove}
                onNippleActive={setIsNippleActive}
                onToggleTrackpad={() => setMode('trackpad')}
              />
            </motion.div>
          ) : (
            <motion.div
              key="trackpad"
              initial={{ scale: 1.05, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full flex justify-center"
            >
              <Trackpad
                onMove={handleMouseMove}
                onToggleKeyboard={() => setMode('keyboard')}
                onScroll={(d) => console.log('Scroll', d)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {mode === 'keyboard' && (
          <MouseButtons
            isVisible={isNippleActive}
            onMouseButton={handleMouseButton}
          />
        )}
      </main>

      <footer className="h-10 bg-[#0a0c10] border-t border-slate-800/50 flex items-center justify-center px-3">
        <p className="text-[9px] text-slate-500 font-medium tracking-widest uppercase text-center">
          {lastAction}
        </p>
      </footer>
    </div>
  );
}
