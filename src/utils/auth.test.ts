import { describe, expect, it } from 'vitest';
import { APP_CONFIG } from '../config/appConfig';
import {
  normalizeSecurityAnswer,
  verifyPassword,
  verifySecurityAnswer,
} from './auth';

describe('auth utilities', () => {
  it('normalizes accents, case, and degree symbol', () => {
    expect(normalizeSecurityAnswer('V8 biturbo à 90° Audi')).toBe('v8 biturbo a 90 audi');
  });

  it('validates Gumpert Apollo secret answer tolerantly', () => {
    expect(verifySecurityAnswer('V8 biturbo à 90° Audi')).toBe(true);
    expect(verifySecurityAnswer('v8 biturbo a 90 audi')).toBe(true);
    expect(verifySecurityAnswer('V8 biturbo 90 Audi')).toBe(true);
    expect(verifySecurityAnswer('  v8   biturbo  à  90°   audi  ')).toBe(true);
  });

  it('rejects empty or incorrect secret answers', () => {
    expect(verifySecurityAnswer('')).toBe(false);
    expect(verifySecurityAnswer('   ')).toBe(false);
    expect(verifySecurityAnswer('V10 atmosphérique')).toBe(false);
  });

  it('verifies configured password', async () => {
    expect(await verifyPassword(APP_CONFIG.auth.password)).toBe(true);
    expect(await verifyPassword('mauvais-mot-de-passe')).toBe(false);
    expect(await verifyPassword('')).toBe(false);
  });
});
