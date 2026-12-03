import { useRef, useState, type SubmitEvent } from 'react';
import { PasswordInput } from '@mantine/core';
import { APP_CONFIG } from '../../config/appConfig';
import { verifyPassword } from '../../utils/auth';
import { UserAvatarIcon, WindowsFlagIcon } from '../icons/XpIcons';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import styles from './LoginScreen.module.scss';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

export function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsChecking(true);
    try {
      const ok = await verifyPassword(password);
      if (ok) {
        onLoginSuccess();
      } else {
        setErrorMsg('Mot de passe incorrect. Veuillez réessayer ou utiliser la question secrète.');
      }
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <main className={styles.loginPage}>
      <header className={styles.topBand} />

      <section className={styles.centerCanvas} aria-label="Écran de connexion Windows XP">
        <div className={styles.splitContainer}>
          <div className={styles.leftColumn}>
            <div className={styles.brandHeader}>
              <WindowsFlagIcon size={46} />
              <div className={styles.brandTitles}>
                <span className={styles.brandPrefix}>Portfolio</span>
                <div className={styles.brandMain}>
                  <span>Développeur</span>
                  <span className={styles.xpSuperscript}>XP</span>
                </div>
              </div>
            </div>
            <p className={styles.instruction}>
              Pour commencer, saisissez votre mot de passe ou utilisez la récupération par question secrète.
            </p>
          </div>

          <div className={styles.verticalDivider} aria-hidden="true" />

          <div className={styles.rightColumn}>
            <div
              className={styles.userCard}
              onClick={() => inputRef.current?.focus()}
            >
              <div className={styles.avatarBox}>
                <UserAvatarIcon size={56} />
              </div>

              <div className={styles.userFormArea}>
                <div className={styles.userName}>{APP_CONFIG.userName}</div>
                <div className={styles.userRole}>{APP_CONFIG.userSubtitle}</div>

                <form className={styles.passwordForm} onSubmit={handleSubmit}>
                  <label htmlFor="xp-login-password" className={styles.srOnly}>
                    Mot de passe
                  </label>
                  <PasswordInput
                    id="xp-login-password"
                    ref={inputRef}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.currentTarget.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Mot de passe..."
                    size="xs"
                    className={styles.passwordInput}
                    autoFocus
                  />

                  <button
                    type="submit"
                    className={styles.goButton}
                    disabled={isChecking}
                    title="Ouvrir la session"
                    aria-label="Valider le mot de passe"
                  >
                    →
                  </button>
                </form>

                {errorMsg && (
                  <div className={styles.errorBalloon} role="alert">
                    <span className={styles.errorBadge}>!</span>
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className={styles.actionsRow}>
                  <button
                    type="button"
                    className={styles.forgotLink}
                    onClick={(e) => {
                      e.stopPropagation();
                      setForgotOpen(true);
                    }}
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className={styles.bottomBand}>
        <div className={styles.footerLeft}>
          <span className={styles.sessionTag}>Session protégée — Portfolio SPA</span>
        </div>
        <div className={styles.footerRight}>
          <span>Candidature Développeur — Chaîne YouTube de Sylvain</span>
        </div>
      </footer>

      <ForgotPasswordModal
        opened={forgotOpen}
        onClose={() => setForgotOpen(false)}
        onUnlock={onLoginSuccess}
      />
    </main>
  );
}
