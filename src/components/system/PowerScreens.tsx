import { useEffect, useState } from 'react';
import { playSound } from '../../audio/soundManager';
import { UserAvatarIcon, WindowsFlagIcon } from '../icons/XpIcons';
import styles from './PowerScreens.module.scss';

/** Durées (ms) des animations système, exportées pour les tests. */
export const WELCOME_DURATION_MS = 2800;
export const SHUTDOWN_DURATION_MS = 3000;
export const POWER_OFF_DURATION_MS = 1600;
export const BOOT_DURATION_MS = 4800;

function XpBrand({ size = 'large' }: { size?: 'large' | 'small' }) {
  return (
    <div className={`${styles.brand} ${size === 'small' ? styles.brandSmall : ''}`}>
      <WindowsFlagIcon size={size === 'small' ? 40 : 64} />
      <div className={styles.brandTitles}>
        <span className={styles.brandPrefix}>Microsoft&apos;s</span>
        <div className={styles.brandMain}>
          <span>Windows</span>
          <span className={styles.brandXp}>XP</span>
        </div>
      </div>
    </div>
  );
}

interface WelcomeScreenProps {
  userName: string;
  onDone: () => void;
}

/** Écran « bienvenue » affiché après une ouverture de session réussie. */
export function WelcomeScreen({ userName, onDone }: WelcomeScreenProps) {
  useEffect(() => {
    playSound('logon');
    const timer = window.setTimeout(onDone, WELCOME_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <main className={`${styles.xpScreen} ${styles.welcomeScreen}`} aria-label="Ouverture de session">
      <header className={styles.topBand} />
      <section className={styles.centerCanvas}>
        <div className={styles.welcomeContent}>
          <span className={styles.welcomeWord}>bienvenue</span>
          <div className={styles.welcomeUser}>
            <span className={styles.welcomeAvatar}>
              <UserAvatarIcon size={44} />
            </span>
            <span className={styles.welcomeStatus}>
              <strong>{userName}</strong>
              <span>Chargement de vos paramètres personnels…</span>
            </span>
          </div>
        </div>
      </section>
      <footer className={styles.bottomBand} />
    </main>
  );
}

type PowerStage = 'closing' | 'off' | 'boot';

interface PowerCycleScreenProps {
  onRestarted: () => void;
}

/**
 * Séquence d'extinction puis de redémarrage :
 * « Windows s'arrête… » → écran noir → écran de démarrage → retour à la connexion.
 */
export function PowerCycleScreen({ onRestarted }: PowerCycleScreenProps) {
  const [stage, setStage] = useState<PowerStage>('closing');

  useEffect(() => {
    playSound('shutdown');
    const timers = [
      window.setTimeout(() => setStage('off'), SHUTDOWN_DURATION_MS),
      window.setTimeout(() => setStage('boot'), SHUTDOWN_DURATION_MS + POWER_OFF_DURATION_MS),
      window.setTimeout(
        onRestarted,
        SHUTDOWN_DURATION_MS + POWER_OFF_DURATION_MS + BOOT_DURATION_MS,
      ),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [onRestarted]);

  if (stage === 'off') {
    return <main className={styles.blackScreen} aria-label="Ordinateur éteint" />;
  }

  if (stage === 'boot') {
    return (
      <main className={styles.bootScreen} aria-label="Démarrage de Windows">
        <div className={styles.bootContent}>
          <XpBrand />
          <div className={styles.bootProgress} role="progressbar" aria-label="Démarrage en cours">
            <span className={styles.bootBlocks}>
              <span />
              <span />
              <span />
            </span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={`${styles.xpScreen} ${styles.shutdownScreen}`} aria-label="Arrêt de Windows">
      <header className={styles.topBand} />
      <section className={styles.centerCanvas}>
        <div className={styles.shutdownContent}>
          <XpBrand size="small" />
          <span className={styles.shutdownText}>Windows s&apos;arrête…</span>
        </div>
      </section>
      <footer className={styles.bottomBand} />
    </main>
  );
}
