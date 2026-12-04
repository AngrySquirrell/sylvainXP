/**
 * Logique pure de la balade « keep pushing » (sans Three.js ni React) :
 * physique simple de la voiture sur une route infinie.
 *
 * Repère : la voiture roule vers +X, Z est l'axe latéral (+Z = droite à l'écran).
 */

export const SEGMENT_LENGTH = 24;
export const ROAD_HALF_WIDTH = 4.5;

export const CAR_MAX_Z = ROAD_HALF_WIDTH - 0.6;

/**
 * Performances réelles de la 1000tipla :
 * - Vmax : 292,6 km/h
 * - 0-100 km/h : 3,6 s
 *
 * Modèle : a(v) = A0 · (1 − (v / V_LIM)²), la résistance aérodynamique
 * croissant avec le carré de la vitesse. Avec V_LIM légèrement au-dessus
 * de Vmax (pour l'atteindre en temps fini), le temps pour atteindre v vaut
 * t = (V_LIM / A0) · atanh(v / V_LIM) ; on en déduit A0 pour 0-100 en 3,6 s.
 */
export const MAX_SPEED_KMH = 292.6;
export const ZERO_TO_100_SECONDS = 3.6;
export const MAX_SPEED = MAX_SPEED_KMH / 3.6; // ≈ 81,3 m/s
const V_LIM = MAX_SPEED * 1.01;
const V_100 = 100 / 3.6;
export const ACCELERATION = (V_LIM * Math.atanh(V_100 / V_LIM)) / ZERO_TO_100_SECONDS; // ≈ 8 m/s²
/** Décélération en roue libre : frottements + traînée aérodynamique. */
const ROLLING_DRAG = 0.8;
export const BRAKE = 13;
export const STEER_SPEED = 7.5;

/** Générateur pseudo-aléatoire déterministe (mulberry32) pour le décor. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Nouvelle vitesse selon les commandes : on accélère en poussant, on ralentit sinon. */
export function updateSpeed(
  speed: number,
  input: { accelerate: boolean; brake: boolean },
  offRoad: boolean,
  dt: number,
): number {
  const aero = (speed / V_LIM) ** 2;
  let next = speed;
  if (input.accelerate) next += ACCELERATION * (1 - aero) * dt;
  else next -= (ROLLING_DRAG + ACCELERATION * 0.5 * aero) * dt;
  if (input.brake) next -= BRAKE * dt;
  if (offRoad) next -= 6 * dt;
  return Math.min(MAX_SPEED, Math.max(0, next));
}
