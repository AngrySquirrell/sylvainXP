import { useState, type MouseEvent } from 'react';
import {
  DESKTOP_SHORTCUTS,
  useWindowManager,
} from '../../context/WindowManagerContext';
import type { AppId } from '../../types/desktop';
import { AppIcon } from '../icons/XpIcons';
import { NotepadApp } from '../apps/NotepadApp';
import { PdfViewerApp } from '../apps/PdfViewerApp';
import { InternetExplorerApp } from '../apps/InternetExplorerApp';
import { KeepPushingApp } from '../apps/KeepPushingApp';
import { XpWindow } from '../window/XpWindow';
import { Taskbar } from '../taskbar/Taskbar';
import styles from './Desktop.module.scss';

interface DesktopProps {
  onLogout: () => void;
}

export function Desktop({ onLogout }: DesktopProps) {
  const { windows, openApp, minimizeWindow } = useWindowManager();
  const [selectedId, setSelectedId] = useState<AppId | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  const handleDesktopClick = () => {
    setSelectedId(null);
    setContextMenu(null);
  };

  const handleContextMenu = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-xp-window="true"]')) {
      return;
    }
    e.preventDefault();
    setContextMenu({
      x: Math.min(e.clientX, window.innerWidth - 190),
      y: Math.min(e.clientY, window.innerHeight - 130),
    });
  };

  const handleMinimizeAll = () => {
    (Object.keys(windows) as AppId[]).forEach((id) => {
      if (windows[id].isOpen && !windows[id].isMinimized) {
        minimizeWindow(id);
      }
    });
    setContextMenu(null);
  };

  return (
    <div
      className={styles.desktopRoot}
      onClick={handleDesktopClick}
      onContextMenu={handleContextMenu}
    >
      {/* Fond d'écran inspiré de Windows XP Bliss */}
      <div className={styles.blissWallpaper} aria-hidden="true">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className={styles.blissSvg}>
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2664D1" />
              <stop offset="55%" stopColor="#6AAFF5" />
              <stop offset="100%" stopColor="#CBE7FF" />
            </linearGradient>
            <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#72C434" />
              <stop offset="100%" stopColor="#3B8918" />
            </linearGradient>
            <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8EE246" />
              <stop offset="50%" stopColor="#58B722" />
              <stop offset="100%" stopColor="#2D7810" />
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#skyGrad)" />
          <g fill="#FFFFFF" opacity="0.82">
            <ellipse cx="260" cy="175" rx="140" ry="38" />
            <ellipse cx="320" cy="155" rx="95" ry="36" />
            <ellipse cx="760" cy="130" rx="170" ry="42" />
            <ellipse cx="835" cy="112" rx="105" ry="38" />
            <ellipse cx="1290" cy="195" rx="155" ry="36" />
            <ellipse cx="1220" cy="175" rx="85" ry="30" />
          </g>
          <path d="M0 575 Q 420 420 920 530 T 1600 470 L 1600 900 L 0 900 Z" fill="url(#hillBack)" />
          <path d="M0 640 Q 480 495 1020 620 T 1600 560 L 1600 900 L 0 900 Z" fill="url(#hillFront)" />
        </svg>
      </div>

      {/* Grille des icônes du bureau */}
      <div className={styles.iconGrid} role="list" aria-label="Icônes du bureau">
        {DESKTOP_SHORTCUTS.map((item) => {
          const isSelected = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="listitem"
              className={`${styles.desktopIcon} ${isSelected ? styles.selected : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedId(item.id);
                setContextMenu(null);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openApp(item.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  openApp(item.id);
                }
              }}
            >
              <span className={styles.iconWrapper}>
                <AppIcon appId={item.id} size={38} />
              </span>
              <span className={styles.iconLabel}>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Fenêtres actives */}
      <div className={styles.windowsLayer} data-xp-window="true">
        <XpWindow win={windows.motivation}>
          <NotepadApp filePath="/files/motivation.txt" fileName="motivation.txt" />
        </XpWindow>

        <XpWindow win={windows.credits}>
          <NotepadApp filePath="/files/Credits.txt" fileName="Credits.txt" />
        </XpWindow>

        <XpWindow win={windows.cv}>
          <PdfViewerApp filePath="/files/curriculum_vitae.pdf" fileName="curriculum_vitae.pdf" />
        </XpWindow>

        <XpWindow win={windows.ie}>
          <InternetExplorerApp />
        </XpWindow>

        <XpWindow win={windows['keep-pushing']}>
          <KeepPushingApp />
        </XpWindow>
      </div>

      {/* Menu contextuel du bureau */}
      {contextMenu && (
        <div
          className={styles.contextMenu}
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className={styles.contextItem}
            onClick={() => setContextMenu(null)}
          >
            Actualiser
          </button>
          <button
            type="button"
            className={styles.contextItem}
            onClick={handleMinimizeAll}
          >
            Afficher le Bureau
          </button>
          <div className={styles.contextDivider} />
          <button
            type="button"
            className={styles.contextItem}
            onClick={() => {
              openApp('credits');
              setContextMenu(null);
            }}
          >
            Crédits & Licences
          </button>
          <button
            type="button"
            className={styles.contextItem}
            onClick={() => {
              setContextMenu(null);
              onLogout();
            }}
          >
            Verrouiller la session
          </button>
        </div>
      )}

      <Taskbar onLogout={onLogout} />
    </div>
  );
}
