import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PasswordInput } from '@mantine/core';
import { APP_CONFIG } from '../../config/appConfig';
import { playSound } from '../../audio/soundManager';
import { verifyPassword } from '../../utils/auth';
import { PowerIcon, UserAvatarIcon, WindowsFlagIcon } from '../icons/XpIcons';
import { ForgotPasswordModal } from './ForgotPasswordModal';
import styles from './LoginScreen.module.scss';

interface LoginScreenProps {
  onLoginSuccess: () => void;
  onShutdown: () => void;
}

type AccountId = 'owner' | 'guest';

interface LoginAccount {
  id: AccountId;
  userName: string;
  subtitle: string;
  avatarUrl: string;
}

const ACCOUNTS: LoginAccount[] = [
  {
    id: 'owner',
    userName: APP_CONFIG.userName,
    subtitle: APP_CONFIG.userSubtitle,
    avatarUrl: APP_CONFIG.userAvatarUrl,
  },
  {
    id: 'guest',
    userName: APP_CONFIG.guest.userName,
    subtitle: APP_CONFIG.guest.userSubtitle,
    avatarUrl: APP_CONFIG.guest.avatarUrl,
  },
];

export function LoginScreen({ onLoginSuccess, onShutdown }: LoginScreenProps) {
  const [selectedId, setSelectedId] = useState<AccountId>('owner');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [selectedId]);

  const selectAccount = (id: AccountId) => {
    if (id === selectedId) {
      inputRef.current?.focus();
      return;
    }
    setSelectedId(id);
    setPassword('');
    setErrorMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsChecking(true);
    try {
      // Le compte invité n'accepte aucun mot de passe.
      const ok = selectedId === 'owner' && (await verifyPassword(password));
      if (ok) {
        onLoginSuccess();
        return;
      }
      playSound('error');
      setErrorMsg(
        selectedId === 'guest'
          ? "Mot de passe incorrect. Le compte Invité a été désactivé par l'administrateur."
          : 'Mot de passe incorrect. Veuillez réessayer ou utiliser la question secrète.',
      );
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
                <span className={styles.brandPrefix}>Microsoft's</span>
                <div className={styles.brandMain}>
                  <span>Windows</span>
                  <span className={styles.xpSuperscript}>XP</span>
                </div>
              </div>
            </div>
            <p className={styles.instruction}>
              Pour commencer, cliquez sur votre nom d&apos;utilisateur
            </p>
          </div>

          <div className={styles.verticalDivider} aria-hidden="true" />

          <div className={styles.rightColumn} role="list" aria-label="Comptes utilisateurs">
            {ACCOUNTS.map((account) => {
              const isSelected = account.id === selectedId;
              return (
                <div
                  key={account.id}
                  role="listitem"
                  className={`${styles.userCard} ${isSelected ? styles.userCardSelected : ''}`}
                  onClick={() => selectAccount(account.id)}
                  aria-label={`Compte ${account.userName}`}
                >
                  <div className={styles.avatarBox}>
                    <UserAvatarIcon
                      size={isSelected ? 56 : 44}
                      src={account.avatarUrl}
                      userName={account.userName}
                    />
                  </div>

                  <div className={styles.userFormArea}>
                    <div className={styles.userName}>{account.userName}</div>
                    {account.subtitle && (
                      <div className={styles.userRole}>{account.subtitle}</div>
                    )}

                    {isSelected && (
                      <>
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

                        {account.id === 'owner' && (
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
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className={styles.bottomBand}>
        <div className={styles.footerLeft}>
          <button
            type="button"
            className={styles.powerButton}
            onClick={onShutdown}
            aria-label="Arrêter l'ordinateur"
          >
            <PowerIcon size={28} />
            <span>Arrêter l&apos;ordinateur</span>
          </button>
        </div>
        <div className={styles.footerRight}>
          <span>Après avoir ouvert votre session, vous pouvez ajouter ou modifier des comptes</span>
          <span>Allez dans le Panneau de configuration et cliquez sur Comptes d&apos;utilisateurs.</span>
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
