import { useState, type FormEvent } from 'react';
import { APP_CONFIG } from '../../config/appConfig';
import { InternetExplorerIcon } from '../icons/XpIcons';
import styles from './InternetExplorerApp.module.scss';

function normalizeUrlInput(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return APP_CONFIG.internetExplorer.homeUrl;
  if (trimmed.startsWith('xp://')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function isBlockedInIframe(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    // YouTube bloque les pages de chaîne/accueil via X-Frame-Options (hors /embed/)
    if ((host.includes('youtube.com') || host.includes('youtu.be')) && !parsed.pathname.startsWith('/embed/')) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function InternetExplorerApp() {
  const homeUrl = APP_CONFIG.internetExplorer.homeUrl;
  const [history, setHistory] = useState<string[]>([homeUrl]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [addressInput, setAddressInput] = useState<string>(homeUrl);
  const [reloadNonce, setReloadNonce] = useState<number>(0);
  const [favoritesOpen, setFavoritesOpen] = useState<boolean>(false);

  const currentUrl = history[historyIndex];
  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < history.length - 1;

  const navigateTo = (targetUrl: string) => {
    const normalized = normalizeUrlInput(targetUrl);
    const nextHistory = [...history.slice(0, historyIndex + 1), normalized];
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setAddressInput(normalized);
    setFavoritesOpen(false);
  };

  const handleGoBack = () => {
    if (!canGoBack) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    setAddressInput(history[nextIdx]);
  };

  const handleGoForward = () => {
    if (!canGoForward) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setAddressInput(history[nextIdx]);
  };

  const handleAddressSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigateTo(addressInput);
  };

  const isHome = currentUrl === homeUrl;
  const iframeBlocked = !isHome && isBlockedInIframe(currentUrl);

  return (
    <div className={styles.ieRoot} onClick={() => favoritesOpen && setFavoritesOpen(false)}>
      {/* Barre de menus */}
      <div className={styles.menuBar}>
        <span className={styles.menuLabel}>Fichier</span>
        <span className={styles.menuLabel}>Édition</span>
        <span className={styles.menuLabel}>Affichage</span>
        <div className={styles.favoritesDropdownWrap}>
          <button
            type="button"
            className={`${styles.menuButton} ${favoritesOpen ? styles.menuOpen : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setFavoritesOpen((prev) => !prev);
            }}
          >
            Favoris ▾
          </button>
          {favoritesOpen && (
            <div className={styles.favoritesMenu} onClick={(e) => e.stopPropagation()}>
              {APP_CONFIG.internetExplorer.favorites.map((fav) => (
                <button
                  key={fav.id}
                  type="button"
                  className={styles.favoriteMenuItem}
                  onClick={() => navigateTo(fav.url)}
                >
                  <span className={styles.favStar}>★</span>
                  <span>{fav.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <span className={styles.menuLabel}>Outils</span>
        <span className={styles.menuLabel}>?</span>
      </div>

      {/* Barre d'outils standard */}
      <div className={styles.toolbar}>
        <button
          type="button"
          className="xp-classic-btn"
          disabled={!canGoBack}
          onClick={handleGoBack}
        >
          ◀ Précédente
        </button>
        <button
          type="button"
          className="xp-classic-btn"
          disabled={!canGoForward}
          onClick={handleGoForward}
        >
          Suivante ▶
        </button>
        <button
          type="button"
          className="xp-classic-btn"
          onClick={() => setReloadNonce((n) => n + 1)}
        >
          ↻ Actualiser
        </button>
        <button
          type="button"
          className="xp-classic-btn"
          onClick={() => navigateTo(homeUrl)}
        >
          🏠 Démarrage
        </button>
      </div>

      {/* Barre d'adresse */}
      <form className={styles.addressBar} onSubmit={handleAddressSubmit}>
        <label htmlFor="xp-ie-address" className={styles.addressLabel}>
          Adresse
        </label>
        <input
          id="xp-ie-address"
          type="text"
          className={styles.addressInput}
          value={addressInput}
          onChange={(e) => setAddressInput(e.currentTarget.value)}
          aria-label="Barre d'adresse Internet Explorer"
        />
        <button type="submit" className={styles.goBtn}>
          OK
        </button>
      </form>

      {/* Barre des liens favoris */}
      <div className={styles.linksBar}>
        <span className={styles.linksCaption}>Liens</span>
        {APP_CONFIG.internetExplorer.favorites.map((fav) => (
          <button
            key={fav.id}
            type="button"
            className={styles.linkChip}
            onClick={() => navigateTo(fav.url)}
            title={fav.url}
          >
            ★ {fav.label}
          </button>
        ))}
      </div>

      {/* Zone de navigation */}
      <div className={styles.viewport}>
        {isHome ? (
          <div className={styles.homePage}>
            <header className={styles.homeHero}>
              <InternetExplorerIcon size={44} />
              <div>
                <h2 className={styles.homeTitle}>Microsoft Internet Explorer — Accueil</h2>
                <p className={styles.homeSubtitle}>
                  Portail de navigation du portfolio de {APP_CONFIG.userName}
                </p>
              </div>
            </header>

            <div className={styles.homeGrid}>
              <section className={styles.homeCard}>
                <h3>Favoris enregistrés</h3>
                <p className={styles.cardIntro}>
                  Accédez rapidement à la chaîne YouTube de {APP_CONFIG.userName} ou explorez les liens ci-dessous :
                </p>
                <div className={styles.favCards}>
                  {APP_CONFIG.internetExplorer.favorites.map((fav) => (
                    <div key={fav.id} className={styles.favRow}>
                      <div>
                        <div className={styles.favTitle}>★ {fav.label}</div>
                        <div className={styles.favDesc}>{fav.description}</div>
                        <div className={styles.favUrl}>{fav.url}</div>
                      </div>
                      <div className={styles.favActions}>
                        {fav.externalOnly ? (
                          <a
                            href={fav.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="xp-classic-btn"
                          >
                            Ouvrir sur YouTube ↗
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="xp-classic-btn"
                            onClick={() => navigateTo(fav.url)}
                          >
                            Visiter
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className={styles.homeCard}>
                <h3>Navigation libre</h3>
                <p className={styles.cardIntro}>
                  Saisissez une adresse dans la barre ci-dessus pour l'afficher dans le navigateur XP.
                </p>
                <p className={styles.cardNote}>
                  Note technique : certains sites (comme YouTube) interdisent leur intégration dans un cadre
                  externe pour des raisons de sécurité ; le bouton d'ouverture externe prend alors le relais.
                </p>
              </section>
            </div>
          </div>
        ) : iframeBlocked ? (
          <div className={styles.blockedPage}>
            <div className={styles.blockedCard}>
              <div className={styles.blockedHeader}>
                <span className={styles.infoBadge}>i</span>
                <h3>Ouverture externe requise par ce site</h3>
              </div>
              <p>
                Pour des raisons de sécurité (<code>X-Frame-Options</code>), le site demandé ne permet pas
                son affichage intégré à l'intérieur d'un cadre :
              </p>
              <div className={styles.blockedUrl}>{currentUrl}</div>
              <div className={styles.blockedActions}>
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="xp-classic-btn"
                >
                  Ouvrir dans un nouvel onglet ↗
                </a>
                <button
                  type="button"
                  className="xp-classic-btn"
                  onClick={() => navigateTo(homeUrl)}
                >
                  Revenir à l'accueil IE
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.iframeWrapper}>
            <div className={styles.iframeNotice}>
              <span>Navigation : {currentUrl}</span>
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.externalLink}
              >
                Ouvrir dans un nouvel onglet ↗
              </a>
            </div>
            <iframe
              key={`${currentUrl}-${reloadNonce}`}
              src={currentUrl}
              title={`Internet Explorer — ${currentUrl}`}
              className={styles.webFrame}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        )}
      </div>

      {/* Barre d'état IE */}
      <footer className={styles.statusBar}>
        <span>{isHome ? 'Terminé' : `Page : ${currentUrl}`}</span>
        <span>🌐 Zone Internet</span>
      </footer>
    </div>
  );
}
