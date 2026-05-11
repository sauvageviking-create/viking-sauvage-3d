import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Environment } from '@react-three/drei';
import * as THREE from 'three';

// --------------------------------------------------------
// COMPOSANT DRAKKAR (Généré procéduralement via Primitives)
// Note: Remplacez ce code par <primitive object={scene} /> 
// si vous chargez le fichier .glb exporté par Blender.
// --------------------------------------------------------
const Drakkar = () => {
  const groupRef = useRef();

  // Animation de flottaison (houle)
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      // Mouvement sinusoïdal haut/bas (flotte)
      groupRef.current.position.y = Math.sin(t * (Math.PI * 2) / 3) * 0.15;
      // Léger tangage (rotation X)
      groupRef.current.rotation.x = Math.sin(t * 1.5) * 0.03;
      // Léger roulis (rotation Z)
      groupRef.current.rotation.z = Math.cos(t * 1.2) * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      {/* COQUE */}
      <mesh castShadow receiveShadow position={[0, -0.2, 0]} scale={[1, 0.6, 3]}>
        <sphereGeometry args={[1.5, 32, 16]} />
        <meshStandardMaterial color="#3E2712" roughness={0.8} />
      </mesh>

      {/* PROUE (Tête de dragon) */}
      <group position={[0, 0.5, 4.2]} rotation={[0.4, 0, 0]}>
        {/* Cou */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.1, 0.2, 1.5, 16]} />
          <meshStandardMaterial color="#DAA520" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* Tête */}
        <mesh castShadow receiveShadow position={[0, 0.8, 0.2]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[0.3, 0.3, 0.6]} />
          <meshStandardMaterial color="#DAA520" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>

      {/* POUPE */}
      <mesh castShadow receiveShadow position={[0, 0.2, -4]} rotation={[-0.4, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.2, 1, 16]} />
        <meshStandardMaterial color="#3E2712" roughness={0.8} />
      </mesh>

      {/* MÂT */}
      <mesh castShadow receiveShadow position={[0, 2, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 4, 16]} />
        <meshStandardMaterial color="#4A3520" roughness={0.9} />
      </mesh>

      {/* VOILE */}
      <mesh castShadow receiveShadow position={[0, 2.5, 0.15]}>
        <planeGeometry args={[3.5, 2.5, 16, 16]} />
        {/* Déformation basique pour simuler le vent via position */}
        <meshStandardMaterial color="#1A1A1A" side={THREE.DoubleSide} roughness={0.95} />
      </mesh>

      {/* TEXTE SUR LA VOILE */}
      <Text
        position={[0, 2.5, 0.16]}
        fontSize={0.35}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/cinzel/v11/8vII7w4br71ck0iWW8jZ.woff2"
      >
        VIKING SAUVAGE
      </Text>

      {/* BOUCLIERS (Alternance Rouge, Bleu, Doré) */}
      {[...Array(8)].map((_, i) => {
        const z = -2.5 + i * 0.7;
        const colors = ["#C41E3A", "#1B4F72", "#8B6914"];
        const color = colors[i % 3];
        return (
          <group key={`shields-${i}`}>
            {/* Flanc Droit */}
            <mesh castShadow receiveShadow position={[1.45, 0.2, z]} rotation={[0, Math.PI / 2, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
              <meshStandardMaterial color={color} metalness={0.3} roughness={0.6} />
            </mesh>
            {/* Flanc Gauche */}
            <mesh castShadow receiveShadow position={[-1.45, 0.2, z]} rotation={[0, -Math.PI / 2, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.05, 16]} />
              <meshStandardMaterial color={color} metalness={0.3} roughness={0.6} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// --------------------------------------------------------
// OCÉAN (Vagues animées)
// --------------------------------------------------------
const Ocean = () => {
  const ref = useRef();
  
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Mouvement continu basique de la texture ou des vertices
    if (ref.current) {
      ref.current.position.z = (t * 0.5) % 1; 
    }
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
      <planeGeometry args={[100, 100, 64, 64]} />
      <meshStandardMaterial color="#0A3D5C" roughness={0.1} metalness={0.8} wireframe={false} />
    </mesh>
  );
};

// --------------------------------------------------------
// PLUIE (Système de particules)
// --------------------------------------------------------
const Rain = () => {
  const count = 1500;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30; // x
      pos[i * 3 + 1] = Math.random() * 20; // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 30; // z
    }
    return pos;
  }, [count]);

  const ref = useRef();

  useFrame(() => {
    if (ref.current) {
      // Fait tomber la pluie en diagonale
      ref.current.position.y -= 0.3;
      ref.current.position.x -= 0.05;
      // Reset la position si elle tombe trop bas
      if (ref.current.position.y < -10) {
        ref.current.position.y = 10;
        ref.current.position.x = 0;
      }
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#aaaaaa" transparent opacity={0.4} />
    </points>
  );
};

// --------------------------------------------------------
// COMPOSANT PRINCIPAL (SCÈNE)
// --------------------------------------------------------
export default function DrakkarScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#2C2C2C' }}>
      <Canvas shadows camera={{ position: [-8, 4, 8], fov: 45 }}>
        {/* ÉCLAIRAGE */}
        {/* Lumière directionnelle chaude simulant le soleil à l'horizon */}
        <directionalLight 
          position={[-10, 2, 5]} 
          intensity={1.5} 
          color="#D4A84B" 
          castShadow 
          shadow-mapSize-width={2048} 
          shadow-mapSize-height={2048} 
        />
        <ambientLight intensity={0.3} color="#ffffff" />
        
        {/* BROUILLARD (Fog) */}
        <fog attach="fog" args={['#2C2C2C', 10, 40]} />

        {/* ENVIRONNEMENT & ÉLÉMENTS */}
        <Ocean />
        <Rain />
        <Drakkar />

        {/* CONTRÔLES */}
        <OrbitControls 
          enablePan={false} 
          minPolarAngle={Math.PI / 4} 
          maxPolarAngle={Math.PI / 2 - 0.05} 
          minDistance={5} 
          maxDistance={20} 
        />
      </Canvas>
    </div>
  );
}
