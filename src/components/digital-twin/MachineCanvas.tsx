import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';

export interface MachineCanvasRef {
  resetView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

export interface MachineCanvasProps {
  children: React.ReactNode;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(15, 15, 25);
const DEFAULT_TARGET = new THREE.Vector3(0, 6, 0);
const DEFAULT_FOV = 45;

const MIN_ZOOM = 5;
const MAX_ZOOM = 60;

export const MachineCanvas = forwardRef<MachineCanvasRef, MachineCanvasProps>(
  ({ children }, ref) => {
    const controlsRef = useRef<OrbitControlsImpl>(null);
    const [isReady, setIsReady] = useState(false);

    useImperativeHandle(ref, () => ({
      resetView: () => {
        if (controlsRef.current) {
          controlsRef.current.object.position.copy(DEFAULT_CAMERA_POS);
          controlsRef.current.target.copy(DEFAULT_TARGET);
          controlsRef.current.update();
        }
      },
      zoomIn: () => {
        if (controlsRef.current) {
          const camera = controlsRef.current.object;
          camera.position.lerp(controlsRef.current.target, 0.3);
          controlsRef.current.update();
        }
      },
      zoomOut: () => {
        if (controlsRef.current) {
          const camera = controlsRef.current.object;
          const direction = camera.position.clone().sub(controlsRef.current.target);
          camera.position.add(direction.multiplyScalar(0.3));
          controlsRef.current.update();
        }
      },
    }));

    return (
      <Canvas
        data-testid="machine-canvas"
        style={{
          width: '100%',
          height: '100%',
          minHeight: 400,
          background: 'transparent',
          opacity: isReady ? 1 : 0,
          transition: 'opacity 0.7s ease-out'
        }}
        gl={{ antialias: true, alpha: true }}
        onCreated={(state) => {
          state.camera.position.copy(DEFAULT_CAMERA_POS);
          state.camera.lookAt(DEFAULT_TARGET);

          if (controlsRef.current) {
            controlsRef.current.target.copy(DEFAULT_TARGET);
            controlsRef.current.update();
          }

          setTimeout(() => setIsReady(true), 100);
        }}
      >
        <PerspectiveCamera
          makeDefault
          position={DEFAULT_CAMERA_POS.toArray()}
          fov={DEFAULT_FOV}
        />

        <OrbitControls
          ref={controlsRef}
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={MIN_ZOOM}
          maxDistance={MAX_ZOOM}
          target={DEFAULT_TARGET.toArray()}
          dampingFactor={0.05}
          enableDamping={true}
        />

        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
        <directionalLight position={[-10, 5, -10]} intensity={0.4} />

        {children}
      </Canvas>
    );
  }
);

MachineCanvas.displayName = 'MachineCanvas';