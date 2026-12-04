import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Canvas } from '@react-three/fiber';
import { RoadScene, type DriveInput } from './RoadScene';
import styles from './RoadGame.module.scss';

const KEY_BINDINGS: Record<string, keyof DriveInput> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  KeyQ: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'accelerate',
  KeyW: 'accelerate',
  KeyZ: 'accelerate',
  ArrowDown: 'brake',
  KeyS: 'brake',
};

const EMPTY_INPUT: DriveInput = { left: false, right: false, accelerate: false, brake: false };

/** Balade libre avec la 1000tipla sur une route infinie : la voiture, la route et la vitesse. */
export default function RoadGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<DriveInput>({ ...EMPTY_INPUT });
  const [speedKmh, setSpeedKmh] = useState(0);

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const binding = KEY_BINDINGS[e.code];
    if (!binding) return;
    e.preventDefault();
    inputRef.current[binding] = true;
  };

  const handleKeyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    const binding = KEY_BINDINGS[e.code];
    if (binding) inputRef.current[binding] = false;
  };

  return (
    <div
      ref={containerRef}
      className={styles.game}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={() => {
        inputRef.current = { ...EMPTY_INPUT };
      }}
      onPointerDown={() => containerRef.current?.focus()}
      aria-label="Conduite de la 1000tipla"
    >
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: [-8.2, 3.5, 0], fov: 52, near: 0.1, far: 600 }}>
        <RoadScene inputRef={inputRef} onSpeed={setSpeedKmh} />
      </Canvas>

      <div className={styles.speedometer}>
        <span className={styles.speedValue}>{speedKmh}</span>
        <span className={styles.speedUnit}>km/h</span>
      </div>

      <div className={styles.hint}>↑ accélérer • ↓ freiner • ← → diriger</div>
    </div>
  );
}
