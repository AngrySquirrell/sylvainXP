/**
 * Configuration centrale du portfolio Windows XP.
 * Modifie `password` (ou `passwordSha256`) ici pour personnaliser l'accès.
 */
export interface AppConfig {
  userName: string;
  userSubtitle: string;
  siteTitle: string;
  auth: {
    /** Mot de passe en clair (pratique en dev/config locale, prioritaire si non vide). */
    password: string;
    /** Hash SHA-256 hexadécimal optionnel (utilisé si `password` est vide). */
    passwordSha256?: string;
    /** Question secrète affichée dans "Mot de passe oublié ?". */
    securityQuestion: string;
    /** Réponse attendue (la validation est tolérante : casse, accents et ° ignorés). */
    securityAnswer: string;
  };
  internetExplorer: {
    homeUrl: string;
    favorites: Array<{
      id: string;
      label: string;
      url: string;
      description: string;
      externalOnly?: boolean;
    }>;
  };
}

export const APP_CONFIG: AppConfig = {
  userName: 'Sylvain',
  userSubtitle: 'Développeur Full-Stack',
  siteTitle: 'Sylvain XP — Portfolio',
  auth: {
    password: import.meta.env.VITE_APP_PASSWORD ?? 'gumpert',
    passwordSha256: import.meta.env.VITE_APP_PASSWORD_SHA256,
    securityQuestion: 'Quel moteur équipe la Gumpert Apollo ?',
    securityAnswer: 'V8 biturbo à 90° Audi',
  },
  internetExplorer: {
    homeUrl: 'xp://accueil',
    favorites: [
      {
        id: 'youtube-sylvain',
        label: 'YouTube — Chaîne de Sylvain',
        url: 'https://www.youtube.com/channel/UCB9gfNOymNLIm5J8lf4MhtA',
        description: 'Chaîne YouTube de Sylvain (ouverture externe si bloquée par YouTube)',
        externalOnly: true,
      },
      {
        id: 'wikipedia-gumpert',
        label: 'Gumpert Apollo (Wikipédia)',
        url: 'https://fr.wikipedia.org/wiki/Gumpert_Apollo',
        description: 'Fiche technique de la Gumpert Apollo',
      },
      {
        id: 'mantine-docs',
        label: 'Mantine UI',
        url: 'https://mantine.dev',
        description: 'Bibliothèque de composants utilisée pour ce portfolio',
      },
    ],
  },
};
