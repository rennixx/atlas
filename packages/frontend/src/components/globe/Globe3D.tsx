import { useRef, useEffect, useState, useMemo } from 'react';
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

// Create simple Earth texture that works reliably
function createEarthTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; // Smaller for reliability
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Blue ocean background
  ctx.fillStyle = '#1e40af';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Green continents - simple rectangles
  ctx.fillStyle = '#16a34a';

  // North America
  ctx.fillRect(80, 60, 90, 70);

  // South America
  ctx.fillRect(120, 150, 45, 60);

  // Africa
  ctx.fillRect(270, 80, 65, 75);

  // Europe
  ctx.fillRect(250, 45, 55, 35);

  // Asia
  ctx.fillRect(340, 55, 120, 65);

  // Australia
  ctx.fillRect(410, 160, 65, 45);

  // White ice caps
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, 15);
  ctx.fillRect(0, canvas.height - 15, canvas.width, 15);

  // Some simple clouds
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.fillRect(60, 30, 35, 20);
  ctx.fillRect(220, 90, 40, 20);
  ctx.fillRect(400, 50, 30, 18);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// Earth Globe component
function Earth({ pins = [], onPinClick }: { pins: Pin[]; onPinClick?: (pin: Pin) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);

  // Apply enhanced vertex colors to create realistic Earth-like patterns
  useEffect(() => {
    if (meshRef.current) {
      const geometry = meshRef.current.geometry as THREE.SphereGeometry;
      const colors = new Float32Array(geometry.attributes.position.count * 3);

      // Create more realistic continental patterns
      for (let i = 0; i < geometry.attributes.position.count; i++) {
        const x = geometry.attributes.position.getX(i);
        const y = geometry.attributes.position.getY(i);
        const z = geometry.attributes.position.getZ(i);

        // Calculate spherical coordinates
        const lat = Math.asin(y / 2) * (180 / Math.PI);  // Latitude in degrees
        const lng = Math.atan2(z, x) * (180 / Math.PI);   // Longitude in degrees

        // Create continental patterns using multiple noise functions
        let landFactor = 0;

        // Africa/Europe region
        if (lng > -20 && lng < 50 && lat > -40 && lat < 70) {
          landFactor += 0.8 * Math.exp(-Math.pow((lat - 10) / 30, 2) - Math.pow((lng - 15) / 25, 2));
        }

        // Americas
        if (lng > -170 && lng < -30 && lat > -60 && lat < 80) {
          landFactor += 0.8 * Math.exp(-Math.pow((lat - 0) / 40, 2) - Math.pow((lng + 100) / 30, 2));
        }

        // Asia
        if (lng > 40 && lng < 180 && lat > -10 && lat < 70) {
          landFactor += 0.7 * Math.exp(-Math.pow((lat - 30) / 25, 2) - Math.pow((lng - 100) / 35, 2));
        }

        // Australia
        if (lng > 110 && lng < 160 && lat > -50 && lat < -10) {
          landFactor += 0.6 * Math.exp(-Math.pow((lat + -25) / 15, 2) - Math.pow((lng - 135) / 20, 2));
        }

        // Add polar ice caps
        let iceFactor = 0;
        if (Math.abs(lat) > 70) {
          iceFactor = (Math.abs(lat) - 70) / 20; // 0 to 1 for polar regions
          iceFactor = Math.min(1, iceFactor);
        }

        // Add some noise for texture variation
        const noise = (Math.sin(x * 4) * Math.cos(y * 4) * Math.sin(z * 4) +
                      Math.sin(x * 8) * Math.cos(y * 8) * 0.5) * 0.3;

        landFactor = Math.max(0, Math.min(1, landFactor + noise));

        // Color determination with ice caps
        if (iceFactor > 0.3) {
          // Ice caps - white to light blue
          const t = (iceFactor - 0.3) / 0.7;
          colors[i * 3] = 0.9 + t * 0.1;     // Red: nearly white
          colors[i * 3 + 1] = 0.95 + t * 0.05; // Green: nearly white
          colors[i * 3 + 2] = 1.0;             // Blue: full white
        } else if (landFactor > 0.3) {
          // Land colors - green to brown
          const t = (landFactor - 0.3) / 0.7;
          colors[i * 3] = 0.2 + t * 0.3;     // Red: brownish
          colors[i * 3 + 1] = 0.4 + t * 0.3; // Green: lush
          colors[i * 3 + 2] = 0.1 + t * 0.1; // Blue: minimal
        } else {
          // Ocean colors - deep blue to shallow
          const t = landFactor / 0.3;
          colors[i * 3] = 0.05 + t * 0.1;    // Red: minimal
          colors[i * 3 + 1] = 0.15 + t * 0.2; // Green: some
          colors[i * 3 + 2] = 0.6 + t * 0.3;  // Blue: ocean
        }
      }

      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geometry.attributes.color.needsUpdate = true;
    }
  }, []);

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
     {/* Earth sphere with enhanced vertex colors for realistic Earth appearance */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshBasicMaterial vertexColors />
      </mesh>

      {/* Atmospheric glow effect */}
      <mesh scale={[2.05, 2.05, 2.05]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial color="#87CEEB" opacity={0.15} transparent side={THREE.BackSide} />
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
      >
        {/* Enhanced Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight position={[15, 10, 10]} intensity={1.2} color="#FFF8DC" />
        <pointLight position={[-10, -10, -10]} intensity={0.3} color="#87CEEB" />

        {/* Stars background */}
        <Stars
          radius={100}
          depth={50}
          count={5000}
          factor={4}
          saturation={0}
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