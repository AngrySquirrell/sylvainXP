/**
 * Configuration centrale du portfolio Windows XP.
 * Modifie `password` (ou `passwordSha256`), `userAvatarUrl` et `links` ici.
 */
export interface AppConfig {
  userName: string;
  userSubtitle: string;
  userAvatarUrl: string;
  siteTitle: string;
  /** Compte invité affiché sur l'écran de connexion : aucun mot de passe ne fonctionne. */
  guest: {
    userName: string;
    userSubtitle: string;
    avatarUrl: string;
  };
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
  links: {
    githubUrl: string;
    linkedinUrl: string;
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
  userName: "Sylvain Lyve",
  userSubtitle: "",
  userAvatarUrl: "/images/avatar.jpg",
  siteTitle: "Portfolio XP — Développeur",
  guest: {
    userName: "Invité",
    userSubtitle: "Compte invité",
    avatarUrl: "/icons/user-avatar.png",
  },
  auth: {
    password: import.meta.env.VITE_APP_PASSWORD ?? "1000tiplat",
    passwordSha256: import.meta.env.VITE_APP_PASSWORD_SHA256,
    securityQuestion: "Quel moteur équipe la Gumpert Apollo ?",
    securityAnswer: "V8 biturbo à 90° Audi",
  },
  links: {
    githubUrl:
      import.meta.env.VITE_GITHUB_URL ?? "https://github.com/AngrySquirrell",
    linkedinUrl:
      import.meta.env.VITE_LINKEDIN_URL ??
      "https://www.linkedin.com/in/guillaume-maugin/",
  },
  internetExplorer: {
    homeUrl: "xp://accueil",
    favorites: [
      {
        id: "youtube-sylvain",
        label: "YouTube — Chaîne de Sylvain",
        url: "https://www.youtube.com/channel/UCB9gfNOymNLIm5J8lf4MhtA",
        description:
          "Chaîne YouTube de Sylvain (ouverture externe requise par YouTube)",
        externalOnly: true,
      },
      {
        id: "google-search",
        label: "Google",
        url: "https://google.com",
        description:
          "Moteur de recherche Google (ouverture dans un nouvel onglet)",
        externalOnly: true,
      },
      {
        id: "wikipedia-gumpert",
        label: "Gumpert Apollo (Wikipédia)",
        url: "https://fr.wikipedia.org/wiki/Gumpert_Apollo",
        description: "Fiche technique de la Gumpert Apollo",
      },
    ],
  },
};
