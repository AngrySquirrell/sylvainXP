import { useRef, type PointerEvent, type ReactNode } from 'react';
import { useWindowManager } from '../../context/WindowManagerContext';
import type { WindowState } from '../../types/desktop';
import { AppIcon } from '../icons/XpIcons';
import styles from './XpWindow.module.scss';

interface XpWindowProps {
  win: WindowState;
  children: ReactNode;
}

const MIN_WIDTH = 320;
const MIN_HEIGHT = 220;
const TASKBAR_HEIGHT = 34;

export function XpWindow({ win, children }: XpWindowProps) {
  const {
    activeWindowId,
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    updateWindowBounds,
  } = useWindowManager();

  const isActive = activeWindowId === win.id;
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const resizeRef = useRef<{
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  if (!win.isOpen || win.isMinimized) {
    return null;
  }

  const handleTitlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    focusWindow(win.id);
    if (win.isMaximized) {
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: win.position.x,
      origY: win.position.y,
    };
  };

  const handleTitlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxX = Math.max(0, window.innerWidth - 120);
    const maxY = Math.max(0, window.innerHeight - TASKBAR_HEIGHT - 34);
    const nextX = Math.min(maxX, Math.max(-win.size.width + 120, dragRef.current.origX + dx));
    const nextY = Math.min(maxY, Math.max(0, dragRef.current.origY + dy));
    updateWindowBounds(win.id, { x: nextX, y: nextY }, win.size);
  };

  const handleTitlePointerUp = () => {
    dragRef.current = null;
  };

  const handleResizePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (win.isMaximized) return;
    e.stopPropagation();
    focusWindow(win.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: win.size.width,
      origH: win.size.height,
    };
  };

  const handleResizePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current) return;
    const dx = e.clientX - resizeRef.current.startX;
    const dy = e.clientY - resizeRef.current.startY;
    const maxW = Math.max(MIN_WIDTH, window.innerWidth - win.position.x);
    const maxH = Math.max(MIN_HEIGHT, window.innerHeight - TASKBAR_HEIGHT - win.position.y);
    const nextW = Math.min(maxW, Math.max(MIN_WIDTH, resizeRef.current.origW + dx));
    const nextH = Math.min(maxH, Math.max(MIN_HEIGHT, resizeRef.current.origH + dy));
    updateWindowBounds(win.id, win.position, { width: nextW, height: nextH });
  };

  const handleResizePointerUp = () => {
    resizeRef.current = null;
  };

  const windowStyle = win.isMaximized
    ? {
        zIndex: win.zIndex,
        left: 0,
        top: 0,
        width: '100vw',
        height: `calc(100vh - ${TASKBAR_HEIGHT}px)`,
      }
    : {
        zIndex: win.zIndex,
        left: `${win.position.x}px`,
        top: `${win.position.y}px`,
        width: `${win.size.width}px`,
        height: `${win.size.height}px`,
      };

  return (
    <section
      className={`${styles.window} ${isActive ? styles.active : styles.inactive} ${win.isMaximized ? styles.maximized : ''}`}
      style={windowStyle}
      onPointerDown={() => focusWindow(win.id)}
      aria-label={win.title}
    >
      <div
        className={styles.titleBar}
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onDoubleClick={() => toggleMaximizeWindow(win.id)}
      >
        <div className={styles.titleLeft}>
          <AppIcon appId={win.id} size={16} />
          <span className={styles.titleText}>{win.title}</span>
        </div>

        <div className={styles.titleControls}>
          <button
            type="button"
            className={styles.ctrlBtn}
            onClick={() => minimizeWindow(win.id)}
            title="Réduire"
            aria-label={`Réduire ${win.title}`}
          >
            <span className={styles.minimizeGlyph} />
          </button>
          <button
            type="button"
            className={styles.ctrlBtn}
            onClick={() => toggleMaximizeWindow(win.id)}
            title={win.isMaximized ? 'Restaurer' : 'Agrandir'}
            aria-label={`${win.isMaximized ? 'Restaurer' : 'Agrandir'} ${win.title}`}
          >
            <span className={win.isMaximized ? styles.restoreGlyph : styles.maximizeGlyph} />
          </button>
          <button
            type="button"
            className={`${styles.ctrlBtn} ${styles.closeBtn}`}
            onClick={() => closeWindow(win.id)}
            title="Fermer"
            aria-label={`Fermer ${win.title}`}
          >
            ✕
          </button>
        </div>
      </div>

      <div className={styles.body}>{children}</div>

      {!win.isMaximized && (
        <div
          className={styles.resizeHandle}
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerUp}
          title="Redimensionner"
        />
      )}
    </section>
  );
}
