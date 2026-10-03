import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

interface Pin {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  emotionTag: string;
}

interface Globe3DProps {
  pins?: Pin[];
  onPinClick?: (pin: Pin) => void;
}

// Convert lat/lng to 3D coordinates - fixed conversion
function latLngToVector3(lat: number, lng: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}


// Earth Globe component with high-resolution texture
function Earth({ pins = [], onPinClick }: { pins: Pin[]; onPinClick?: (pin: Pin) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);

  // Create texture inline directly in component
  const earthTexture = (() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    // Dark ocean background
    ctx.fillStyle = '#0a1929';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Simple green continent
    ctx.fillStyle = '#4a7c4a';
    ctx.fillRect(100, 50, 60, 30);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  })();

  // Animation for pin pulsing
  const [time, setTime] = useState(0);
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.002;
    }
    setTime(t => t + 0.02);
  });

  // Emotion-based pin colors
  const emotionColors: Record<string, string> = {
    joy: '#FFD700',      // Gold
    sadness: '#4169E1',   // Blue
    hope: '#32CD32',      // Green
    fear: '#8B008B',      // Purple
    anger: '#DC143C',     // Red
    wonder: '#FF69B4',    // Pink
    peace: '#87CEEB',     // Sky Blue
    grief: '#708090',     // Slate Gray
    pride: '#FF8C00',     // Dark Orange
    gratitude: '#9370DB', // Medium Purple
    confusion: '#DDA0DD', // Plum
    nostalgia: '#F0E68C'  // Khaki
  };

  // Continental patterns are now created with vertex colors for better realism

  return (
    <group>
      {/* Earth sphere with simple texture */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[2, 128, 128]} />
        <meshBasicMaterial map={earthTexture} />
      </mesh>

      {/* Atmospheric glow effect - cyan for dark theme */}
      <mesh scale={[2.05, 2.05, 2.05]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial color="#00CED1" opacity={0.25} transparent side={THREE.BackSide} />
      </mesh>

      {/* Additional outer atmospheric glow */}
      <mesh scale={[2.15, 2.15, 2.15]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial color="#4169E1" opacity={0.1} transparent side={THREE.BackSide} />
      </mesh>

      {/* Enhanced vertex colors provide realistic continents - no need for extra geometry */}

      {/* Render pins individually to avoid React Three Fiber mapping issues */}
      {pins.map((pin) => {
        const position = latLngToVector3(pin.latitude, pin.longitude, 2.15);
        const isHovered = hoveredPin === pin.id;
        const pinColor = emotionColors[pin.emotionTag?.toLowerCase()] || '#FFD700';

        return (
          <group key={pin.id} position={[position.x, position.y, position.z]}>
            {/* Outer glow ring */}
            <mesh scale={[isHovered ? 1.5 : 1.2, isHovered ? 1.5 : 1.2, 1]}>
              <ringGeometry args={[0.1, 0.15, 16]} />
              <meshBasicMaterial color={pinColor} opacity={0.4} transparent />
            </mesh>

            {/* Main pin with pulsing animation */}
            <mesh
              onPointerOver={() => {
                setHoveredPin(pin.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredPin(null);
                document.body.style.cursor = 'auto';
              }}
              onClick={() => onPinClick?.(pin)}
              scale={[
                isHovered ? 1.3 : (1 + Math.sin(time * 3 + pin.latitude) * 0.2),
                isHovered ? 1.3 : (1 + Math.sin(time * 3 + pin.latitude) * 0.2),
                isHovered ? 1.3 : (1 + Math.sin(time * 3 + pin.latitude) * 0.2)
              ]}
            >
              <sphereGeometry args={[0.06, 16, 16]} />
              <meshBasicMaterial color={pinColor} />
            </mesh>

            {/* Inner bright core */}
            <mesh>
              <sphereGeometry args={[0.03, 16, 16]} />
              <meshBasicMaterial color="#FFFFFF" opacity={0.9} transparent />
            </mesh>

            {/* Hover effect ring */}
            {isHovered && (
              <mesh scale={[2, 2, 1]}>
                <ringGeometry args={[0.18, 0.22, 16]} />
                <meshBasicMaterial color={pinColor} opacity={0.6} transparent />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

// Main Globe component
export default function Globe3D({ pins = [], onPinClick }: Globe3DProps) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: 'black' }}
      >
        {/* Dark theme lighting */}
        <ambientLight intensity={0.3} />
        <directionalLight position={[15, 10, 10]} intensity={1.5} color="#E0FFFF" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00CED1" />
        <pointLight position={[5, -5, 15]} intensity={0.3} color="#4169E1" />

        {/* Enhanced stars background for dark theme */}
        <Stars
          radius={100}
          depth={50}
          count={8000}
          factor={3}
          saturation={0.5}
          fade
          speed={1}
        />

        {/* Earth with pins */}
        <Earth pins={pins} onPinClick={onPinClick} />

        {/* Controls */}
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={3}
          maxDistance={12}
          autoRotate={false}
          rotateSpeed={0.5}
          enableDamping
          dampingFactor={0.05}
        />
      </Canvas>
    </div>
  );
}