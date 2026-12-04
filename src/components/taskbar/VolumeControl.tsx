import {
  playSound,
  setMuted,
  setVolume,
  useSoundSettings,
} from '../../audio/soundManager';
import styles from './TrayPanels.module.scss';

/** Petit panneau de volume XP ouvert depuis l'icône haut-parleur de la zone de notification. */
export function VolumeControl() {
  const { volume, muted } = useSoundSettings();
  const percent = Math.round(volume * 100);

  return (
    <div
      className={`${styles.panel} ${styles.volumePanel}`}
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-label="Volume"
    >
      <div className={styles.volumeBody}>
        <span className={styles.volumeLabel}>Volume</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={percent}
          className={styles.volumeSlider}
          aria-label="Volume principal"
          aria-valuetext={`${percent} %`}
          onChange={(e) => {
            const next = Number(e.currentTarget.value) / 100;
            setVolume(next);
            if (muted && next > 0) setMuted(false);
          }}
          // Comme sous XP : un « ding » de prévisualisation au relâchement du curseur.
          onPointerUp={() => playSound('ding')}
          onKeyUp={() => playSound('ding')}
        />
        <span className={styles.volumeValue}>{percent} %</span>
        <label className={styles.muteLabel}>
          <input
            type="checkbox"
            checked={muted}
            onChange={(e) => setMuted(e.currentTarget.checked)}
          />
          Muet
        </label>
      </div>
    </div>
  );
}
