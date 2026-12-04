import { useState, type FormEvent } from 'react';
import { Modal, TextInput } from '@mantine/core';
import { APP_CONFIG } from '../../config/appConfig';
import { verifySecurityAnswer } from '../../utils/auth';
import { playSound } from '../../audio/soundManager';
import styles from './ForgotPasswordModal.module.scss';

interface ForgotPasswordModalProps {
  opened: boolean;
  onClose: () => void;
  onUnlock: () => void;
}

export function ForgotPasswordModal({
  opened,
  onClose,
  onUnlock,
}: ForgotPasswordModalProps) {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (verifySecurityAnswer(answer)) {
      setError(null);
      setAnswer('');
      onClose();
      onUnlock();
      return;
    }
    playSound('exclamation');
    setError('Réponse incorrecte. Indice : architecture et motorisation constructeur allemande.');
  };

  const handleCancel = () => {
    setError(null);
    setAnswer('');
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleCancel}
      withCloseButton={false}
      centered
      padding={0}
      radius={0}
      size={430}
      classNames={{
        content: styles.modalContent,
        body: styles.modalBody,
      }}
      aria-label="Récupération de session"
    >
      <div className={styles.xpDialog}>
        <div className={styles.titleBar}>
          <span className={styles.titleText}>Mot de passe oublié ? — Question personnelle</span>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleCancel}
            aria-label="Fermer la fenêtre"
          >
            ✕
          </button>
        </div>

        <form className={styles.dialogBody} onSubmit={handleSubmit}>
          <div className={styles.questionBox}>
            <span className={styles.questionIcon} aria-hidden="true">?</span>
            <div>
              <div className={styles.questionLabel}>Question personnelle :</div>
              <div className={styles.questionText}>{APP_CONFIG.auth.securityQuestion}</div>
            </div>
          </div>

          <TextInput
            label="Votre réponse"
            placeholder="Saisissez votre réponse..."
            value={answer}
            onChange={(e) => {
              setAnswer(e.currentTarget.value);
              if (error) setError(null);
            }}
            error={error}
            autoFocus
          />

          <div className={styles.actions}>
            <button type="submit" className="xp-classic-btn">
              Déverrouiller
            </button>
            <button type="button" className="xp-classic-btn" onClick={handleCancel}>
              Annuler
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
