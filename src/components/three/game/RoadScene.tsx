import { useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Multipla1000tipla } from '../Multipla1000tipla';
import { CAR_MAX_Z, ROAD_HALF_WIDTH, SEGMENT_LENGTH, STEER_SPEED, createRng, updateSpeed } from './gameLogic';
import { RoadSegment } from './SceneryParts';

export interface DriveInput {
  left: boolean;
  right: boolean;
  accelerate: boolean;
  brake: boolean;
}

interface RoadSceneProps {
  inputRef: MutableRefObject<DriveInput>;
  /** Appelé ≈10 fois par seconde avec la vitesse en km/h. */
  onSpeed: (speedKmh: number) => void;
}

const SEGMENTS_BEHIND = 2;
const SEGMENTS_AHEAD = 10;
const WHEEL_RADIUS = 0.34;
const BASE_FOV = 52;

/** Fond « Bliss » : collines vertes et nuages, fixes par rapport à la caméra. */
function BlissBackdrop() {
  const hills = useMemo(
    () => [
      { pos: [230, -38, -70], scale: [120, 50, 90], color: '#5fae3a' },
      { pos: [250, -42, 60], scale: [140, 52, 100], color: '#4f9e33' },
      { pos: [205, -30, 0], scale: [90, 36, 70], color: '#6bbb43' },
      { pos: [190, -34, 130], scale: [80, 40, 60], color: '#58a83a' },
      { pos: [190, -34, -140], scale: [80, 40, 60], color: '#58a83a' },
    ],
    [],
  );
  const clouds = useMemo(() => {
    const rng = createRng(99);
    return Array.from({ length: 9 }, () => ({
      pos: [150 + rng() * 120, 35 + rng() * 25, -160 + rng() * 320] as [number, number, number],
      scale: 6 + rng() * 9,
    }));
  }, []);
  return (
    <group>
      {hills.map((h, i) => (
        <mesh key={i} position={h.pos as [number, number, number]} scale={h.scale as [number, number, number]}>
          <sphereGeometry args={[1, 24, 12]} />
          <meshStandardMaterial color={h.color} roughness={1} fog={false} />
        </mesh>
      ))}
      {clouds.map((c, i) => (
        <group key={i} position={c.pos} scale={c.scale}>
          {[
            [0, 0, 0, 1],
            [1.1, -0.2, 0.3, 0.75],
            [-1.1, -0.25, -0.2, 0.7],
            [0.4, 0.35, -0.4, 0.65],
          ].map(([x, y, z, s], j) => (
            <mesh key={j} position={[x, y, z]} scale={[s * 1.4, s * 0.7, s]}>
              <icosahedronGeometry args={[1, 1]} />
              <meshStandardMaterial
                color="#ffffff"
                roughness={1}
                flatShading
                emissive="#ffffff"
                emissiveIntensity={0.25}
                fog={false}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/**
 * Balade sur une route infinie : la voiture reste vers l'origine et c'est
 * le « monde » (route et décor) qui défile en -X.
 */
export function RoadScene({ inputRef, onSpeed }: RoadSceneProps) {
  const camera = useThree((s) => s.camera);
  const worldRef = useRef<THREE.Group>(null);
  const carRef = useRef<THREE.Group>(null);
  const wheelSpeedRef = useRef(0);
  const drive = useRef({ distance: 0, speed: 0, z: 0, lateralVel: 0, hudTimer: 0 });
  const [baseSegment, setBaseSegment] = useState(0);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDt) => {
    const d = drive.current;
    const dt = Math.min(rawDt, 0.05);
    const input = inputRef.current;

    // Vitesse et direction (on ne braque qu'en roulant)
    const offRoad = Math.abs(d.z) > ROAD_HALF_WIDTH - 1.1;
    d.speed = updateSpeed(d.speed, input, offRoad, dt);
    const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const grip = Math.min(1, d.speed / 6);
    const targetLat = steer * STEER_SPEED * grip * (0.75 + Math.min(d.speed, 45) / 120);
    d.lateralVel += (targetLat - d.lateralVel) * Math.min(1, dt * 10);
    d.z = THREE.MathUtils.clamp(d.z + d.lateralVel * dt, -CAR_MAX_Z, CAR_MAX_Z);
    if (Math.abs(d.z) >= CAR_MAX_Z) d.lateralVel = 0;
    d.distance += d.speed * dt;

    d.hudTimer -= dt;
    if (d.hudTimer <= 0) {
      d.hudTimer = 0.1;
      onSpeed(Math.round(d.speed * 3.6));
    }

    // Tronçons visibles + défilement du monde
    const segment = Math.floor(d.distance / SEGMENT_LENGTH);
    if (segment !== baseSegment) setBaseSegment(segment);
    if (worldRef.current) worldRef.current.position.x = -d.distance;

    // Voiture : position latérale, lacet et roulis
    const car = carRef.current;
    if (car) {
      car.position.z = d.z;
      car.rotation.y = THREE.MathUtils.lerp(car.rotation.y, -d.lateralVel * 0.035, Math.min(1, dt * 8));
      car.rotation.x = THREE.MathUtils.lerp(car.rotation.x, d.lateralVel * 0.012, Math.min(1, dt * 6));
    }
    wheelSpeedRef.current = d.speed / WHEEL_RADIUS;

    // Caméra de poursuite, champ de vision élargi avec la vitesse
    const fov = BASE_FOV + d.speed * 0.25; // jusqu'à ≈ +20° à 292 km/h
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.position.set(-8.2, 3.5, d.z * 0.55);
    lookTarget.set(8, 0.7, d.z * 0.35);
    camera.lookAt(lookTarget);
  });

  const segments = [];
  for (let i = baseSegment - SEGMENTS_BEHIND; i <= baseSegment + SEGMENTS_AHEAD; i += 1) {
    segments.push(<RoadSegment key={i} index={i} />);
  }

  return (
    <>
      <color attach="background" args={['#5c9ae8']} />
      <fog attach="fog" args={['#a9c9f2', 60, 230]} />
      <hemisphereLight args={['#cfe3ff', '#4f8a2e', 1.1]} />
      <directionalLight position={[14, 8, -6]} intensity={0.6} />
      <directionalLight
        position={[-10, 16, 7]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />

      {/* Prairie infinie (unie, donc fixe) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[100, 0, 0]} receiveShadow>
        <planeGeometry args={[700, 700]} />
        <meshStandardMaterial color="#5aa83c" roughness={1} />
      </mesh>
      <BlissBackdrop />

      <group ref={worldRef}>{segments}</group>

      <group ref={carRef}>
        <Multipla1000tipla wheelSpeedRef={wheelSpeedRef} />
      </group>
    </>
  );
}
