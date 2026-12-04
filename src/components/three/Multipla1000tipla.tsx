import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Modèle low-poly stylisé de la « 1000tipla » (Fiat Multipla widebody),
 * construit entièrement en code à partir des photos de référence
 * (public/1000tiplat/reference).
 *
 * Repère : +X = avant, +Y = haut, Z = largeur. Unités ≈ mètres.
 */

// ---- Dimensions principales ----
const WHEEL_RADIUS = 0.34;
const WHEEL_WIDTH = 0.32;
const WHEEL_X = 1.33; // demi-empattement
const TRACK_Z = 0.86; // demi-voie (élargie)
const BODY_DEPTH = 1.5; // largeur de la caisse (hors bevel)
const BEVEL = 0.06;
const SIDE_Z = BODY_DEPTH / 2 + BEVEL; // surface latérale de la caisse

// ---- Matériaux partagés ----
function useMaterials() {
  return useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.28,
        envMapIntensity: 1.4,
        metalness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
      }),
      black: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.55, metalness: 0.2 }),
      matteBlack: new THREE.MeshStandardMaterial({ color: '#1c1c1c', roughness: 0.85 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#0d1118',
        roughness: 0.06,
        metalness: 0.4,
        clearcoat: 1,
        transparent: true,
        opacity: 0.92,
      }),
      tyre: new THREE.MeshStandardMaterial({ color: '#181818', roughness: 0.9 }),
      rim: new THREE.MeshStandardMaterial({
        color: '#e3e6ea',
        roughness: 0.22,
        metalness: 0.85,
        envMapIntensity: 1.5,
        side: THREE.DoubleSide,
      }),
      caliper: new THREE.MeshStandardMaterial({ color: '#c8231f', roughness: 0.4 }),
      headlight: new THREE.MeshPhysicalMaterial({
        color: '#e9eef2',
        roughness: 0.05,
        metalness: 0.3,
        emissive: '#fff6d8',
        emissiveIntensity: 0.25,
      }),
      tailRed: new THREE.MeshStandardMaterial({
        color: '#c4161c',
        emissive: '#7a0508',
        emissiveIntensity: 0.6,
        roughness: 0.2,
      }),
      tailAmber: new THREE.MeshStandardMaterial({
        color: '#f39a1e',
        emissive: '#6b3a00',
        emissiveIntensity: 0.4,
        roughness: 0.2,
      }),
      yellow: new THREE.MeshStandardMaterial({ color: '#f6d33c', roughness: 0.4 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#9a9ea3', roughness: 0.2, metalness: 1 }),
    }),
    [],
  );
}

type Materials = ReturnType<typeof useMaterials>;

/** Extrude une silhouette (dans le plan XY) sur la largeur, centrée en Z. */
function extrudeCentered(shape: THREE.Shape, depth: number, bevel = 0, curveSegments = 12) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

// ---- Caisse principale (silhouette latérale extrudée) ----
function useBodyGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.9, 0.24);
    s.lineTo(1.9, 0.24);
    // Bouclier avant arrondi
    s.quadraticCurveTo(2.02, 0.26, 2.02, 0.45);
    s.quadraticCurveTo(2.0, 0.72, 1.78, 0.8);
    // Capot court + « marche » typique du Multipla
    s.quadraticCurveTo(1.45, 0.88, 1.18, 0.93);
    // Pare-brise très incliné
    s.lineTo(0.5, 1.52);
    s.quadraticCurveTo(0.42, 1.58, 0.3, 1.58);
    // Pavillon
    s.lineTo(-1.7, 1.58);
    s.quadraticCurveTo(-1.9, 1.57, -1.93, 1.42);
    // Hayon quasi vertical
    s.lineTo(-1.97, 0.5);
    s.quadraticCurveTo(-1.97, 0.26, -1.9, 0.24);
    return extrudeCentered(s, BODY_DEPTH, BEVEL);
  }, []);
}

// ---- Vitrages latéraux (bande sombre continue, montants noirs) ----
function useSideGlassGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(1.08, 1.0);
    s.lineTo(0.47, 1.5);
    s.lineTo(-1.68, 1.52);
    s.quadraticCurveTo(-1.84, 1.5, -1.86, 1.38);
    s.lineTo(-1.88, 1.06);
    s.lineTo(1.08, 1.0);
    return extrudeCentered(s, 0.02, 0);
  }, []);
}

/** Aile élargie (widebody) avec passage de roue découpé. */
function useFenderGeometry() {
  return useMemo(() => {
    const r = WHEEL_RADIUS + 0.1;
    const halfLen = 0.66;
    const a = Math.asin((WHEEL_RADIUS - 0.2) / r); // angle où l'arc touche le bas de l'aile
    const s = new THREE.Shape();
    s.moveTo(-halfLen, 0.3);
    s.lineTo(-r * Math.cos(a), 0.3);
    s.absarc(0, WHEEL_RADIUS - 0.04, r, Math.PI + a, -a, true);
    s.lineTo(halfLen, 0.3);
    s.quadraticCurveTo(halfLen + 0.06, 0.55, halfLen - 0.05, 0.84);
    s.lineTo(-halfLen + 0.1, 0.86);
    s.quadraticCurveTo(-halfLen - 0.05, 0.6, -halfLen, 0.3);
    return extrudeCentered(s, 0.16, 0.035);
  }, []);
}

/** Élargisseur noir riveté qui suit l'arche de roue. */
function useFlareGeometry() {
  return useMemo(() => {
    const rOuter = WHEEL_RADIUS + 0.16;
    const rInner = WHEEL_RADIUS + 0.09;
    const s = new THREE.Shape();
    s.absarc(0, 0, rOuter, Math.PI * 1.06, -Math.PI * 0.06, true);
    s.absarc(0, 0, rInner, -Math.PI * 0.06, Math.PI * 1.06, false);
    return extrudeCentered(s, 0.06, 0.01, 24);
  }, []);
}

/** Flasque du gros aileron arrière (col de cygne). */
function useWingPlateGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.25, 1.6);
    s.lineTo(-1.62, 2.02);
    s.lineTo(-2.2, 2.08);
    s.lineTo(-2.12, 1.62);
    s.lineTo(-1.96, 1.1);
    s.lineTo(-1.8, 1.4);
    s.closePath();
    return extrudeCentered(s, 0.035, 0.008);
  }, []);
}

/** Profil d'aile (airfoil simplifié) pour le plan de l'aileron. */
function useWingGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.32, 0);
    s.quadraticCurveTo(-0.3, 0.07, 0, 0.075);
    s.quadraticCurveTo(0.28, 0.06, 0.32, 0.0);
    s.quadraticCurveTo(0.1, -0.02, -0.32, 0);
    return extrudeCentered(s, 1.86, 0.01);
  }, []);
}

/** Plaque d'immatriculation dessinée dans un canvas. */
function usePlateTexture(text: string) {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 512, 112);
      ctx.fillStyle = '#1d4fb8';
      ctx.fillRect(0, 0, 48, 112);
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, 506, 106);
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 66px "Arial Narrow", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 280, 60);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, [text]);
}

// ---- Roue complète : pneu, jante deep-dish 5 branches, étrier ----
function Wheel({
  position,
  side,
  m,
  spinRef,
}: {
  position: [number, number, number];
  side: 1 | -1;
  m: Materials;
  spinRef: React.RefObject<THREE.Group[]>;
}) {
  const spokes = [0, 1, 2, 3, 4];
  return (
    <group position={position}>
      {/* L'étrier ne tourne pas */}
      <mesh
        material={m.caliper}
        position={[0.06, 0.14, side * 0.03]}
        rotation={[0, 0, -0.35]}
      >
        <boxGeometry args={[0.16, 0.07, 0.07]} />
      </mesh>
      <group
        ref={(g) => {
          if (g && !spinRef.current.includes(g)) spinRef.current.push(g);
        }}
      >
        <mesh material={m.tyre} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, WHEEL_WIDTH, 32, 1, true]} />
        </mesh>
        {/* Flancs : anneaux ouverts pour laisser voir la jante */}
        {[1, -1].map((face) => (
          <mesh
            key={face}
            material={m.tyre}
            position={[0, 0, face * (WHEEL_WIDTH / 2)]}
            rotation={[0, face === 1 ? 0 : Math.PI, 0]}
          >
            <ringGeometry args={[0.24, WHEEL_RADIUS, 32]} />
          </mesh>
        ))}
        {/* Flanc de pneu (tore) pour adoucir l'arête */}
        <mesh material={m.tyre} position={[0, 0, side * (WHEEL_WIDTH / 2)]}>
          <torusGeometry args={[WHEEL_RADIUS - 0.035, 0.035, 8, 32]} />
        </mesh>
        {/* Lèvre de jante deep-dish */}
        <mesh material={m.rim} position={[0, 0, side * (WHEEL_WIDTH / 2 + 0.005)]}>
          <torusGeometry args={[0.235, 0.022, 8, 32]} />
        </mesh>
        {/* Fond de jante */}
        <mesh
          material={m.rim}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0, side * (WHEEL_WIDTH / 2 - 0.06)]}
        >
          <cylinderGeometry args={[0.235, 0.235, 0.02, 32]} />
        </mesh>
        {/* Branches */}
        {spokes.map((i) => (
          <mesh
            key={i}
            material={m.rim}
            rotation={[0, 0, (i * Math.PI * 2) / spokes.length]}
            position={[0, 0, side * (WHEEL_WIDTH / 2 - 0.035)]}
          >
            <boxGeometry args={[0.05, 0.43, 0.035]} />
          </mesh>
        ))}
        {/* Moyeu */}
        <mesh
          material={m.chrome}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0, side * (WHEEL_WIDTH / 2 - 0.02)]}
        >
          <cylinderGeometry args={[0.055, 0.055, 0.04, 16]} />
        </mesh>
      </group>
    </group>
  );
}

/** Une rangée de rivets sur un arc (pour les élargisseurs). */
function Rivets({ radius, z, m }: { radius: number; z: number; m: Materials }) {
  const count = 9;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const t = Math.PI * (-0.02 + (1.04 * i) / (count - 1));
        return (
          <mesh
            key={i}
            material={m.chrome}
            position={[Math.cos(t) * radius, Math.sin(t) * radius, z]}
          >
            <sphereGeometry args={[0.012, 6, 6]} />
          </mesh>
        );
      })}
    </>
  );
}

interface Multipla1000tiplaProps {
  /** Fait tourner les roues (vitesse angulaire en rad/s). */
  wheelSpeed?: number;
  /** Variante pilotée chaque frame (jeu) : évite un re-rendu React par frame. */
  wheelSpeedRef?: React.MutableRefObject<number>;
  plateText?: string;
}

export function Multipla1000tipla({
  wheelSpeed = 0,
  wheelSpeedRef,
  plateText = 'KEEP-PUSH',
}: Multipla1000tiplaProps) {
  const m = useMaterials();
  const body = useBodyGeometry();
  const sideGlass = useSideGlassGeometry();
  const fender = useFenderGeometry();
  const flare = useFlareGeometry();
  const wingPlate = useWingPlateGeometry();
  const wing = useWingGeometry();
  const plate = usePlateTexture(plateText);
  const wheelGroups = useRef<THREE.Group[]>([]);

  useFrame((_, delta) => {
    const speed = wheelSpeedRef?.current ?? wheelSpeed;
    if (!speed) return;
    wheelGroups.current.forEach((g) => {
      g.rotation.z -= speed * delta;
    });
  });

  const wheelPositions: Array<[number, number, number, 1 | -1]> = [
    [WHEEL_X, WHEEL_RADIUS, TRACK_Z, 1],
    [WHEEL_X, WHEEL_RADIUS, -TRACK_Z, -1],
    [-WHEEL_X, WHEEL_RADIUS, TRACK_Z, 1],
    [-WHEEL_X, WHEEL_RADIUS, -TRACK_Z, -1],
  ];

  // Pare-brise : quad incliné entre la base (1.18, 0.93) et le haut (0.5, 1.52)
  const wsBase = new THREE.Vector2(1.18, 0.93);
  const wsTop = new THREE.Vector2(0.5, 1.52);
  const wsLen = wsBase.distanceTo(wsTop);
  const wsAngle = Math.atan2(wsTop.y - wsBase.y, wsTop.x - wsBase.x);
  const wsNormal = new THREE.Vector2(Math.sin(wsAngle), -Math.cos(wsAngle));
  const wsMid = wsBase.clone().add(wsTop).multiplyScalar(0.5).add(wsNormal.clone().multiplyScalar(BEVEL + 0.012));

  return (
    <group>
      {/* Caisse */}
      <mesh geometry={body} material={m.paint} castShadow receiveShadow />

      {/* Vitrages latéraux */}
      {[1, -1].map((side) => (
        <group key={`glass-${side}`}>
          <mesh geometry={sideGlass} material={m.glass} position={[0, 0, side * (SIDE_Z + 0.005)]} />
          {/* Montants B et C noirs */}
          {[-0.18, -1.08].map((x) => (
            <mesh key={x} material={m.black} position={[x, 1.27, side * (SIDE_Z + 0.02)]}>
              <boxGeometry args={[0.07, 0.5, 0.01]} />
            </mesh>
          ))}
          {/* Lignes de portes */}
          {[0.98, -0.2].map((x) => (
            <mesh key={`door-${x}`} material={m.black} position={[x, 0.66, side * (SIDE_Z + 0.003)]}>
              <boxGeometry args={[0.012, 0.66, 0.005]} />
            </mesh>
          ))}
          {/* Poignées */}
          {[0.55, -0.62].map((x) => (
            <mesh key={`handle-${x}`} material={m.black} position={[x, 0.9, side * (SIDE_Z + 0.015)]}>
              <boxGeometry args={[0.14, 0.035, 0.03]} />
            </mesh>
          ))}
          {/* Rétroviseurs */}
          <group position={[1.0, 1.06, side * (SIDE_Z + 0.06)]}>
            <mesh material={m.black} position={[0, 0, side * 0.02]}>
              <boxGeometry args={[0.05, 0.03, 0.1]} />
            </mesh>
            <mesh material={m.black} position={[-0.02, 0.06, side * 0.1]}>
              <boxGeometry args={[0.08, 0.15, 0.12]} />
            </mesh>
          </group>
          {/* Bas de caisse noir */}
          <mesh material={m.matteBlack} position={[0, 0.27, side * (SIDE_Z + 0.04)]}>
            <boxGeometry args={[1.55, 0.08, 0.09]} />
          </mesh>
        </group>
      ))}

      {/* Pare-brise */}
      <mesh
        material={m.glass}
        position={[wsMid.x, wsMid.y, 0]}
        rotation={[0, 0, wsAngle]}
      >
        <boxGeometry args={[wsLen - 0.04, 0.01, BODY_DEPTH - 0.06]} />
      </mesh>
      {/* Essuie-glace */}
      <mesh material={m.black} position={[1.0, 1.13, 0.2]} rotation={[0, 0.5, wsAngle]}>
        <boxGeometry args={[0.02, 0.02, 0.55]} />
      </mesh>

      {/* Lunette arrière */}
      <mesh material={m.glass} position={[-1.98 - BEVEL, 1.28, 0]} rotation={[0, 0, -0.04]}>
        <boxGeometry args={[0.01, 0.34, 1.2]} />
      </mesh>

      {/* ===== Avant ===== */}
      {/* Petits phares hauts à la base du pare-brise (signature Multipla) */}
      {[1, -1].map((side) => (
        <mesh
          key={`hi-${side}`}
          material={m.headlight}
          position={[1.25, 1.01, side * 0.6]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[1, 1, 0.45]}
        >
          <sphereGeometry args={[0.085, 16, 12]} />
        </mesh>
      ))}
      {/* Phares bas du bouclier */}
      {[1, -1].map((side) => (
        <mesh
          key={`lo-${side}`}
          material={m.headlight}
          position={[2.0, 0.66, side * 0.56]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[1.1, 0.85, 0.5]}
        >
          <sphereGeometry args={[0.1, 18, 14]} />
        </mesh>
      ))}
      {/* Écope de capot noire */}
      <mesh material={m.black} position={[1.5, 0.95, 0]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[0.32, 0.06, 0.95]} />
      </mesh>
      {/* Logo */}
      <mesh material={m.chrome} position={[1.985, 0.75, 0]} rotation={[0, 0, Math.PI / 2 - 0.5]}>
        <cylinderGeometry args={[0.035, 0.035, 0.01, 16]} />
      </mesh>
      {/* Calandre / entrée d'air */}
      <mesh material={m.matteBlack} position={[2.08, 0.4, 0]}>
        <boxGeometry args={[0.05, 0.16, 0.9]} />
      </mesh>
      <mesh material={m.matteBlack} position={[2.05, 0.58, 0]}>
        <boxGeometry args={[0.05, 0.04, 0.6]} />
      </mesh>
      {/* Antibrouillards ronds (trous noirs) */}
      {[1, -1].map((side) => (
        <mesh
          key={`fog-${side}`}
          material={m.matteBlack}
          position={[2.07, 0.4, side * 0.68]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.07, 0.07, 0.04, 16]} />
        </mesh>
      ))}
      {/* Plaque avant */}
      <mesh position={[2.115, 0.42, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.52, 0.11]} />
        <meshStandardMaterial map={plate} roughness={0.4} />
      </mesh>
      {/* Lame / splitter avant */}
      <mesh material={m.black} position={[2.0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.36, 0.025, 1.9]} />
      </mesh>
      {/* Tirants de splitter */}
      {[1, -1].map((side) => (
        <mesh key={`rod-${side}`} material={m.chrome} position={[2.12, 0.3, side * 0.3]}>
          <cylinderGeometry args={[0.006, 0.006, 0.22, 6]} />
        </mesh>
      ))}

      {/* ===== Arrière ===== */}
      {/* Feux verticaux rouge/orange */}
      {[1, -1].map((side) => (
        <group key={`tail-${side}`} position={[-1.98 - BEVEL, 0.95, side * 0.66]}>
          <mesh material={m.tailRed} position={[0, 0.08, 0]}>
            <boxGeometry args={[0.04, 0.2, 0.16]} />
          </mesh>
          <mesh material={m.tailAmber} position={[0, -0.08, 0]}>
            <boxGeometry args={[0.04, 0.12, 0.16]} />
          </mesh>
        </group>
      ))}
      {/* Échappement central rond */}
      <group position={[-2.0 - BEVEL, 0.85, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh material={m.chrome}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 24]} />
        </mesh>
        <mesh material={m.matteBlack} position={[0, -0.025, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.02, 24]} />
        </mesh>
      </group>
      {/* Ouïes noires de part et d'autre de l'échappement */}
      {[1, -1].map((side) => (
        <mesh key={`vent-${side}`} material={m.black} position={[-2.0 - BEVEL, 0.88, side * 0.3]} rotation={[side * 0.35, 0, 0]}>
          <boxGeometry args={[0.02, 0.2, 0.035]} />
        </mesh>
      ))}
      {/* Bandeau noir + plaque arrière */}
      <mesh material={m.black} position={[-1.99 - BEVEL, 0.6, 0]}>
        <boxGeometry args={[0.02, 0.14, 1.05]} />
      </mesh>
      <mesh position={[-2.02 - BEVEL, 0.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.52, 0.11]} />
        <meshStandardMaterial map={plate} roughness={0.4} />
      </mesh>
      {/* Diffuseur à ailettes */}
      <mesh material={m.black} position={[-2.02, 0.26, 0]} castShadow>
        <boxGeometry args={[0.3, 0.03, 1.8]} />
      </mesh>
      {[-0.6, -0.3, 0, 0.3, 0.6].map((z) => (
        <mesh key={`fin-${z}`} material={m.black} position={[-2.08, 0.34, z]}>
          <boxGeometry args={[0.22, 0.14, 0.02]} />
        </mesh>
      ))}

      {/* ===== Aileron col de cygne ===== */}
      {[1, -1].map((side) => (
        <group key={`plate-${side}`} position={[0, 0, side * 0.74]}>
          <mesh geometry={wingPlate} material={m.black} castShadow />
          {/* Ajours jaunes dans les flasques */}
          {[0, 1, 2, 3].map((i) => (
            <mesh
              key={i}
              material={m.yellow}
              position={[-2.06 + i * 0.035, 1.42 + i * 0.12, side * 0.03]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.035, 0.035, 0.012, 14]} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh geometry={wing} material={m.paint} position={[-1.9, 2.06, 0]} rotation={[0, 0, 0.08]} castShadow />
      {/* Gurney flap */}
      <mesh material={m.black} position={[-2.21, 2.07, 0]}>
        <boxGeometry args={[0.02, 0.05, 1.86]} />
      </mesh>

      {/* ===== Toit ===== */}
      {/* Antenne */}
      <mesh material={m.black} position={[-0.6, 1.95, 0]}>
        <cylinderGeometry args={[0.004, 0.006, 0.75, 6]} />
      </mesh>
      {/* Caméra embarquée */}
      <mesh material={m.black} position={[0.25, 1.68, 0]}>
        <boxGeometry args={[0.08, 0.06, 0.1]} />
      </mesh>

      {/* ===== Ailes élargies + roues ===== */}
      {wheelPositions.map(([x, , z, side]) => (
        <group key={`fender-${x}-${z}`} position={[x, 0, side * (SIDE_Z + 0.04)]}>
          <mesh geometry={fender} material={m.paint} castShadow />
          <group position={[0, WHEEL_RADIUS - 0.04, side * 0.1]}>
            <mesh geometry={flare} material={m.black} />
            <Rivets radius={WHEEL_RADIUS + 0.125} z={side * 0.04} m={m} />
          </group>
        </group>
      ))}
      {wheelPositions.map(([x, y, z, side]) => (
        <Wheel key={`wheel-${x}-${z}`} position={[x, y, z]} side={side} m={m} spinRef={wheelGroups} />
      ))}

      {/* Bavettes noires derrière les roues */}
      {[1, -1].map((side) =>
        [WHEEL_X - 0.56, -WHEEL_X - 0.56].map((x) => (
          <mesh key={`flap-${side}-${x}`} material={m.matteBlack} position={[x, 0.3, side * (SIDE_Z + 0.13)]}>
            <boxGeometry args={[0.03, 0.22, 0.2]} />
          </mesh>
        )),
      )}
    </group>
  );
}
