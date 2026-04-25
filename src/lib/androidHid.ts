export type HidConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

type AndroidHidBridge = {
  connect: () => boolean;
  disconnect: () => void;
  sendKey: (key: string) => void;
  moveMouse: (dx: number, dy: number) => void;
  clickMouse: (button: 'left' | 'right') => void;
  isConnected: () => boolean;
};

declare global {
  interface Window {
    AndroidHid?: AndroidHidBridge;
  }
}

export const isAndroidBridgeAvailable = (): boolean => {
  return typeof window !== 'undefined' && typeof window.AndroidHid !== 'undefined';
};

export const connectHid = (): boolean => {
  if (!isAndroidBridgeAvailable()) return false;
  return Boolean(window.AndroidHid?.connect());
};

export const disconnectHid = (): void => {
  if (!isAndroidBridgeAvailable()) return;
  window.AndroidHid?.disconnect();
};

export const sendHidKey = (key: string): void => {
  if (!isAndroidBridgeAvailable()) return;
  window.AndroidHid?.sendKey(key);
};

export const moveHidMouse = (dx: number, dy: number): void => {
  if (!isAndroidBridgeAvailable()) return;
  window.AndroidHid?.moveMouse(dx, dy);
};

export const clickHidMouse = (button: 'left' | 'right'): void => {
  if (!isAndroidBridgeAvailable()) return;
  window.AndroidHid?.clickMouse(button);
};

export const isHidConnected = (): boolean => {
  if (!isAndroidBridgeAvailable()) return false;
  return Boolean(window.AndroidHid?.isConnected?.());
};
