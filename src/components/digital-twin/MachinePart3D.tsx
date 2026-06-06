import React from 'react';
import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Color } from 'three';
import { getHealthColor } from '@/utils/digitalTwin/colors';
import type { PartData } from '@/types/digitalTwin';

export interface MachinePart3DProps {
  part: PartData;
  isSelected: boolean;
  onClick: () => void;
  position: [number, number, number];
  geometryType: 'box' | 'cylinder';
  geometryArgs: [number, number, number];
}

const BLINK_SPEED = 3;

const SELECTED_SCALE = 1.1;
export function MachinePart3D({
  part,
  isSelected,
  onClick,
  position,
  geometryType,
  geometryArgs
}: MachinePart3DProps) {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const baseColor = getHealthColor(part.health_percentage);
  const isCritical = part.health_percentage < 30;

  useFrame((state) => {
    if (meshRef.current && isCritical) {
      const blinkIntensity = (Math.sin(state.clock.elapsedTime * BLINK_SPEED) + 1) / 2;
      const material = meshRef.current.material;

      if (material && !Array.isArray(material) && 'color' in material && 'emissive' in material) {
        const color = new Color(baseColor);
        color.multiplyScalar(0.5 + blinkIntensity * 0.5);
        material.color = color;
        material.emissive = new Color(baseColor).multiplyScalar(blinkIntensity * 0.3);
      }
    }
  });

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const scale = isSelected ? SELECTED_SCALE : 1;

  return (
    <mesh
      ref={meshRef}
      position={position}
      scale={[scale, scale, scale]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {geometryType === 'box' ? (
        <boxGeometry args={geometryArgs} />
      ) : (
        <cylinderGeometry args={geometryArgs} />
      )}

      {/* Material with health-based color */}
      <meshStandardMaterial
        color={baseColor}
        metalness={0.3}
        roughness={0.6}
        emissive={isSelected ? baseColor : '#000000'}
        emissiveIntensity={isSelected ? 0.2 : 0}
      />

      {isSelected && (
        <mesh scale={[1.05, 1.05, 1.05]}>
          {geometryType === 'box' ? (
            <boxGeometry args={geometryArgs} />
          ) : (
            <cylinderGeometry args={geometryArgs} />
          )}
          <meshBasicMaterial
            color="#a855f7"
            transparent
            opacity={0.3}
            wireframe
          />
        </mesh>
      )}
    </mesh>
  );
}


