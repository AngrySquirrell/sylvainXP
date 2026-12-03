import { useState, type MouseEvent } from 'react';
import {
  DESKTOP_SHORTCUTS,
  useWindowManager,
} from '../../context/WindowManagerContext';
import type { AppId, DesktopShortcut, ShortcutId } from '../../types/desktop';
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
  const [selectedId, setSelectedId] = useState<ShortcutId | null>(null);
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

  const launchShortcut = (item: DesktopShortcut) => {
    if (item.kind === 'external' && item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (item.kind === 'app') {
      openApp(item.id as AppId);
    }
  };

  return (
    <div
      className={styles.desktopRoot}
      onClick={handleDesktopClick}
      onContextMenu={handleContextMenu}
    >
      <div className={styles.blissWallpaper} aria-hidden="true" />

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
                launchShortcut(item);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  launchShortcut(item);
                }
              }}
              title={
                item.kind === 'external'
                  ? `Double-cliquer pour ouvrir ${item.label} (${item.externalUrl})`
                  : item.label
              }
            >
              <span className={styles.iconWrapper}>
                <AppIcon appId={item.id} size={36} />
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
