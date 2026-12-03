import { ExecutableIcon } from '../icons/XpIcons';
import styles from './KeepPushingApp.module.scss';

export function KeepPushingApp() {
  return (
    <div className={styles.container}>
      <div className={styles.banner}>
        <ExecutableIcon size={40} />
        <div>
          <h2 className={styles.title}>keep-pushing.exe</h2>
          <span className={styles.subtitle}>Application Win32 — Emplacement réservé</span>
        </div>
      </div>

      <div className={styles.panel}>
        <p className={styles.description}>
          Cet exécutable est prêt pour accueillir un futur easter egg.
        </p>
        <div className={styles.statusBox}>
          <span className={styles.statusLabel}>État actuel :</span>
          <span className={styles.statusValue}>En attente d'implémentation</span>
        </div>
      </div>
    </div>
  );
}
