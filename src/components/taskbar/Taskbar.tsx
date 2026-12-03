import { useEffect, useState } from 'react';
import { useWindowManager } from '../../context/WindowManagerContext';
import type { WindowState } from '../../types/desktop';
import { AppIcon, WindowsFlagIcon } from '../icons/XpIcons';
import { StartMenu } from './StartMenu';
import styles from './Taskbar.module.scss';

interface TaskbarProps {
  onLogout: () => void;
}

type TrayId = 'wifi' | 'sound' | 'security' | 'usb';

interface TrayItem {
  id: TrayId;
  iconSrc: string;
  label: string;
  title: string;
  lines: string[];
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
  const { windows, activeWindowId, toggleMinimizeFromTaskbar, closeWindow } = useWindowManager();
  const [startOpen, setStartOpen] = useState(false);
  const [openTray, setOpenTray] = useState<TrayId | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!openTray) return;
    const closeTray = () => setOpenTray(null);
    window.addEventListener('click', closeTray);
    return () => window.removeEventListener('click', closeTray);
  }, [openTray]);

  const trayItems: TrayItem[] = [
    {
      id: 'wifi',
      iconSrc: '/icons/wifi-16.png',
      label: 'Réseau sans fil',
      title: 'Connexion réseau sans fil (Livebox-XP)',
      lines: ['État : Connecté', 'Vitesse : 54,0 Mbits/s • Signal : Excellent (98 %)'],
    },
    {
      id: 'sound',
      iconSrc: '/icons/tray-sound.png',
      label: 'Volume',
      title: isMuted ? 'Volume : Muet' : 'Volume principal : 75 %',
      lines: [
        isMuted ? 'Son coupé (cliquez pour réactiver)' : 'Audio Realtek AC97 actif',
      ],
    },
    {
      id: 'security',
      iconSrc: '/icons/tray-security.png',
      label: 'Centre de sécurité',
      title: 'Centre de sécurité Windows',
      lines: ['Pare-feu Windows : Activé', 'Protection session : Active'],
    },
    {
      id: 'usb',
      iconSrc: '/icons/tray-usb.png',
      label: 'Périphérique USB',
      title: 'Périphérique USB (E:)',
      lines: ['Stockage Portfolio_CV prêt', 'Aucun problème détecté'],
    },
  ];

  const openWindows = (Object.values(windows) as WindowState[]).filter((w) => w.isOpen);
  const activeTrayItem = trayItems.find((item) => item.id === openTray) ?? null;

  return (
    <>
      {startOpen && (
        <StartMenu
          onClose={() => setStartOpen(false)}
          onLogout={onLogout}
        />
      )}

      {activeTrayItem && (
        <div
          className={styles.trayBalloon}
          onClick={(e) => e.stopPropagation()}
          role="status"
        >
          <div className={styles.balloonHeader}>
            <img src={activeTrayItem.iconSrc} alt="" width={16} height={16} />
            <strong>{activeTrayItem.title}</strong>
          </div>
          {activeTrayItem.lines.map((line) => (
            <div key={line} className={styles.balloonLine}>
              {line}
            </div>
          ))}
          {activeTrayItem.id === 'sound' && (
            <button
              type="button"
              className="xp-classic-btn"
              onClick={() => setIsMuted((m) => !m)}
            >
              {isMuted ? 'Réactiver le son' : 'Couper le son'}
            </button>
          )}
        </div>
      )}

      <footer className={styles.taskbar} aria-label="Barre des tâches">
        <button
          type="button"
          className={`${styles.startBtn} ${startOpen ? styles.startActive : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            setOpenTray(null);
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
              <div
                key={win.id}
                className={`${styles.taskTabWrap} ${isActive ? styles.taskActive : ''}`}
              >
                <button
                  type="button"
                  className={styles.taskItemBtn}
                  onClick={() => toggleMinimizeFromTaskbar(win.id)}
                  title={win.title}
                >
                  <AppIcon appId={win.id} size={15} />
                  <span className={styles.taskTitle}>{win.title}</span>
                </button>
                <button
                  type="button"
                  className={styles.taskCloseBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    closeWindow(win.id);
                  }}
                  title={`Fermer ${win.title}`}
                  aria-label={`Fermer ${win.title}`}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>

        <div className={styles.systemTray}>
          <div className={styles.trayIcons}>
            {trayItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.trayIconBtn} ${openTray === item.id ? styles.trayIconActive : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setStartOpen(false);
                  setOpenTray((prev) => (prev === item.id ? null : item.id));
                }}
                title={`${item.title} — ${item.lines[0]}`}
                aria-label={item.label}
              >
                <img
                  src={item.iconSrc}
                  alt=""
                  width={16}
                  height={16}
                  className={item.id === 'sound' && isMuted ? styles.mutedIcon : undefined}
                />
              </button>
            ))}
          </div>
          <span className={styles.clock} title={formatFullDate(now)}>
            {formatClock(now)}
          </span>
        </div>
      </footer>
    </>
  );
}
