import React from 'react';
import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, CatmullRomCurve3 } from 'three';
import { getHealthColor } from '@/utils/digitalTwin/colors';
import type { PartData } from '@/types/digitalTwin';

const MACHINE_COLOR = '#607d8b'; // Base machine color
const DARK_COLOR = '#2c3e50';    // Detail color
const HOVER_SCALE = 1.05;

interface InteractivePartProps {
  partName: string;
  data?: PartData;
  isSelected: boolean;
  onClick: (name: string) => void;
  children: React.ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
}

function InteractivePart({
  partName,
  data,
  isSelected,
  onClick,
  children,
  ...props
}: InteractivePartProps) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<any>(null);

  const health = data?.health_percentage ?? 100;
  const baseColor = getHealthColor(health);
  const isCritical = health < 30;

  useFrame((state) => {
    if (meshRef.current && isCritical) {
      const blinkIntensity = (Math.sin(state.clock.elapsedTime * 3) + 1) / 2;
      if (meshRef.current.material) {
        meshRef.current.material.emissive.set(baseColor);
        meshRef.current.material.emissiveIntensity = blinkIntensity * 0.5;
      }
    } else if (meshRef.current?.material) {
      meshRef.current.material.emissiveIntensity = isSelected ? 0.2 : 0;
      if (isSelected) meshRef.current.material.emissive.set(baseColor);
    }
  });

  const handlePointerOver = (e: any) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e: any) => {
    e.stopPropagation();
    onClick(partName);
  };

  return (
    <group
      {...props}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <mesh
        ref={meshRef}
        scale={isSelected || hovered ? [HOVER_SCALE, HOVER_SCALE, HOVER_SCALE] : [1, 1, 1]}
      >
        {children}
        <meshStandardMaterial
          color={baseColor}
          roughness={0.5}
          metalness={0.1}
        />
      </mesh>

      {/* Selection Highlight */}
      {isSelected && (
        <mesh scale={[1.1, 1.1, 1.1]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="#a855f7" wireframe transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
}

function StaticStructure() {
  return (
    <group>
      {/* Base */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[8, 1, 12]} />
        <meshStandardMaterial color={MACHINE_COLOR} roughness={0.5} metalness={0.1} />
      </mesh>

      {/* Rear Column */}
      <mesh position={[0, 6.5, -3.5]} castShadow>
        <boxGeometry args={[2, 12, 3]} />
        <meshStandardMaterial color={MACHINE_COLOR} roughness={0.5} metalness={0.1} />
      </mesh>

      {/* Work Table */}
      <mesh position={[0, 4, 1]} castShadow receiveShadow>
        <boxGeometry args={[6, 0.5, 6]} />
        <meshStandardMaterial color={MACHINE_COLOR} roughness={0.5} metalness={0.1} />
      </mesh>
    </group>
  );
}

function CoolingSystem({ data, isSelected, onClick }: any) {
  return (
    <InteractivePart
      partName="Cooling System"
      data={data}
      isSelected={isSelected}
      onClick={onClick}
      position={[0, 14, -3.5]}
    >
      <boxGeometry args={[3, 3, 3]} />

      {/* Fan Detail */}
      <mesh position={[0, 0, 1.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.2, 32]} />
        <meshStandardMaterial color={DARK_COLOR} />
      </mesh>
    </InteractivePart>
  );
}

function MotorSystem({ data, isSelected, onClick }: any) {
  const tubePath = useMemo(() => {
    return new CatmullRomCurve3([
      new Vector3(1, 3, 0),
      new Vector3(3, 4, 1),
      new Vector3(3, -2, 2),
    ]);
  }, []);

  return (
    <InteractivePart
      partName="Motor & Power"
      data={data}
      isSelected={isSelected}
      onClick={onClick}
      position={[0, 11, 1]}
    >
      <boxGeometry args={[3.5, 6, 5]} />

      {/* Switch Box Detail */}
      <mesh position={[2, 1, 0]}>
        <boxGeometry args={[1, 2, 1.5]} />
        <meshStandardMaterial color={DARK_COLOR} />
      </mesh>

      {/* Cable Detail */}
      <mesh>
        <tubeGeometry args={[tubePath, 20, 0.15, 8, false]} />
        <meshStandardMaterial color={DARK_COLOR} />
      </mesh>
    </InteractivePart>
  );
}

function BearingSystem({ data, isSelected, onClick }: any) {
  return (
    <InteractivePart
      partName="Bearing System"
      data={data}
      isSelected={isSelected}
      onClick={onClick}
      position={[0, 4, -3.5]}
      scale={[1.1, 1, 1.1]}
    >
      <boxGeometry args={[2.5, 2, 3.5]} />
    </InteractivePart>
  );
}

function SpindleSystem({ data, isSelected, onClick }: any) {
  return (
    <InteractivePart
      partName="Spindle & Tool"
      data={data}
      isSelected={isSelected}
      onClick={onClick}
      position={[0, 8, 1]}
    >
      <cylinderGeometry args={[0.8, 0.5, 1.5, 16]} />

      <mesh position={[0, -1.75, 0]}>
        <cylinderGeometry args={[0.2, 0.05, 2, 16]} />
        <meshStandardMaterial color="#333333" metalness={0.8} roughness={0.2} />
      </mesh>
    </InteractivePart>
  );
}

// Main Component
export function MachineModel({ parts, selectedPart, onPartClick }: any) {
  const getPart = (name: string) => parts.find((p: any) => p.part_name === name);

  return (
    <group dispose={null}>
      <StaticStructure />

      {/* Dynamic Parts */}
      <CoolingSystem
        data={getPart('Cooling System')}
        isSelected={selectedPart === 'Cooling System'}
        onClick={onPartClick}
      />

      <MotorSystem
        data={getPart('Motor & Power')}
        isSelected={selectedPart === 'Motor & Power'}
        onClick={onPartClick}
      />

      <BearingSystem
        data={getPart('Bearing System')}
        isSelected={selectedPart === 'Bearing System'}
        onClick={onPartClick}
      />

      <SpindleSystem
        data={getPart('Spindle & Tool')}
        isSelected={selectedPart === 'Spindle & Tool'}
        onClick={onPartClick}
      />
    </group>
  );
}