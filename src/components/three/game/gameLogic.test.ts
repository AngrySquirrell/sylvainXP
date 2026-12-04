import { describe, expect, it } from 'vitest';
import { MAX_SPEED, createRng, updateSpeed } from './gameLogic';

const DT = 1 / 120;
const PUSH = { accelerate: true, brake: false };

describe('balade keep-pushing', () => {
  it('génère un décor déterministe pour une même graine', () => {
    const a = createRng(42);
    const b = createRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('accélère en poussant, plafonne, puis freine jusqu’à l’arrêt', () => {
    let speed = 0;
    for (let i = 0; i < 600; i += 1) speed = updateSpeed(speed, { accelerate: true, brake: false }, false, 1 / 60);
    expect(speed).toBeGreaterThan(30);
    expect(speed).toBeLessThanOrEqual(MAX_SPEED);
    for (let i = 0; i < 600; i += 1) speed = updateSpeed(speed, { accelerate: false, brake: true }, false, 1 / 60);
    expect(speed).toBe(0);
  });

  it('respecte le 0-100 km/h en 3,6 s', () => {
    let speed = 0;
    let t = 0;
    while (speed < 100 / 3.6) {
      speed = updateSpeed(speed, PUSH, false, DT);
      t += DT;
    }
    expect(t).toBeCloseTo(3.6, 1);
  });

  it('plafonne à 292,6 km/h', () => {
    let speed = 0;
    for (let i = 0; i < 120 * 90; i += 1) speed = updateSpeed(speed, PUSH, false, DT);
    expect(speed * 3.6).toBeCloseTo(292.6, 1);
  });
});
