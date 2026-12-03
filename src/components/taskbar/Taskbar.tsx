import { useEffect, useState } from 'react';
import { useWindowManager } from '../../context/WindowManagerContext';
import type { WindowState } from '../../types/desktop';
import { AppIcon, WindowsFlagIcon } from '../icons/XpIcons';
import { StartMenu } from './StartMenu';
import styles from './Taskbar.module.scss';

interface TaskbarProps {
  onLogout: () => void;
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function Taskbar({ onLogout }: TaskbarProps) {
  const { windows, activeWindowId, toggleMinimizeFromTaskbar } = useWindowManager();
  const [startOpen, setStartOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const openWindows = (Object.values(windows) as WindowState[]).filter((w) => w.isOpen);

  return (
    <>
      {startOpen && (
        <StartMenu
          onClose={() => setStartOpen(false)}
          onLogout={onLogout}
        />
      )}

      <footer className={styles.taskbar} aria-label="Barre des tâches">
        <button
          type="button"
          className={`${styles.startBtn} ${startOpen ? styles.startActive : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            setStartOpen((prev) => !prev);
          }}
          aria-expanded={startOpen}
          aria-label="Menu Démarrer"
        >
          <WindowsFlagIcon size={18} />
          <span className={styles.startLabel}>Démarrer</span>
        </button>

        <div className={styles.tasksList}>
          {openWindows.map((win) => {
            const isActive = activeWindowId === win.id && !win.isMinimized;
            return (
              <button
                key={win.id}
                type="button"
                className={`${styles.taskItem} ${isActive ? styles.taskActive : ''}`}
                onClick={() => toggleMinimizeFromTaskbar(win.id)}
                title={win.title}
              >
                <AppIcon appId={win.id} size={15} />
                <span className={styles.taskTitle}>{win.title}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.systemTray} title={formatFullDate(now)}>
          <span className={styles.trayStatusDot} aria-hidden="true" />
          <span className={styles.clock}>{formatClock(now)}</span>
        </div>
      </footer>
    </>
  );
}
