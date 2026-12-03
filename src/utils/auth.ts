import { APP_CONFIG } from '../config/appConfig';

const SESSION_STORAGE_KEY = 'sylvain_winxp_authenticated';

/**
 * Normalise une chaîne pour la validation tolérante de la question secrète :
 * - minuscules
 * - suppression des accents (NFD)
 * - suppression du symbole degré (°) et de la ponctuation
 * - réduction des espaces multiples
 */
export function normalizeSecurityAnswer(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/°/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Vérifie la réponse à la question secrète de manière tolérante
 * (ex: "V8 biturbo à 90° Audi", "v8 biturbo a 90 audi", "v8 biturbo 90 audi").
 */
export function verifySecurityAnswer(
  candidate: string,
  expected: string = APP_CONFIG.auth.securityAnswer,
): boolean {
  const normalizedCandidate = normalizeSecurityAnswer(candidate);
  if (!normalizedCandidate) {
    return false;
  }

  const normalizedExpected = normalizeSecurityAnswer(expected);
  if (normalizedCandidate === normalizedExpected) {
    return true;
  }

  // Tolère l'omission des petits mots de liaison comme "a" / "de" / "degres"
  const stripStopWords = (value: string) =>
    value
      .split(' ')
      .filter((token) => !['a', 'de', 'du', 'des', 'degre', 'degres'].includes(token))
      .join(' ');

  return stripStopWords(normalizedCandidate) === stripStopWords(normalizedExpected);
}

/** Calcule le SHA-256 hexadécimal d'une chaîne via Web Crypto API. */
export async function sha256Hex(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(value);
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  return value;
}

/** Vérifie le mot de passe principal configuré dans `APP_CONFIG`. */
export async function verifyPassword(candidate: string): Promise<boolean> {
  if (!candidate) {
    return false;
  }

  if (APP_CONFIG.auth.password) {
    return candidate === APP_CONFIG.auth.password;
  }

  if (APP_CONFIG.auth.passwordSha256) {
    const hashed = await sha256Hex(candidate);
    return hashed.toLowerCase() === APP_CONFIG.auth.passwordSha256.toLowerCase();
  }

  return false;
}

export function isSessionAuthenticated(): boolean {
  try {
    return sessionStorage.getItem(SESSION_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSessionAuthenticated(authenticated: boolean): void {
  try {
    if (authenticated) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}
