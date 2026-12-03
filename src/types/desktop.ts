export type AppId =
  | 'motivation'
  | 'cv'
  | 'ie'
  | 'keep-pushing'
  | 'credits';

export interface WindowPosition {
  x: number;
  y: number;
}

export interface WindowSize {
  width: number;
  height: number;
}

export interface WindowState {
  id: AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: WindowPosition;
  size: WindowSize;
}

export interface DesktopShortcut {
  id: AppId;
  label: string;
  subtitle?: string;
}
