import { useFrame, useThree } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import * as THREE from 'three';

export type CameraMode = 'dolly' | 'roll' | 'dive' | 'sway' | 'fly';

export const ExperimentCamera = ({
  mode,
  reducedMotion,
  pointer,
  strength
}: {
  mode: CameraMode;
  reducedMotion: boolean;
  pointer?: RefObject<THREE.Vector2>;
  strength?: RefObject<number>;
}) => {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3());

  useFrame(({ clock }) => {
    if (reducedMotion) return;

    const time = clock.elapsedTime;
    const pointerStrength = pointer && strength ? strength.current : 0;
    const parallaxX = pointer ? pointer.current.x * pointerStrength * 0.1 : 0;
    const parallaxY = pointer ? pointer.current.y * pointerStrength * 0.07 : 0;

    if (mode === 'dolly') {
      camera.position.set(
        Math.sin(time * 0.2) * 0.2 + parallaxX,
        Math.sin(time * 0.16) * 0.12 + parallaxY,
        4.4 + Math.sin(time * 0.32) * 0.85
      );
    } else if (mode === 'roll') {
      camera.position.set(
        Math.cos(time * 0.22) * 0.32 + parallaxX,
        Math.sin(time * 0.19) * 0.2 + parallaxY,
        4.2
      );
    } else if (mode === 'dive') {
      camera.position.set(
        Math.sin(time * 0.17) * 0.16 + parallaxX,
        Math.cos(time * 0.21) * 0.22 + parallaxY,
        3.8 + Math.sin(time * 0.28) * 2.1
      );
    } else if (mode === 'sway') {
      camera.position.set(
        Math.sin(time * 0.15) * 0.55 + parallaxX,
        Math.cos(time * 0.21) * 0.2 + parallaxY,
        4.6
      );
    } else {
      camera.position.set(
        Math.sin(time * 0.14) * 0.4 + parallaxX,
        Math.sin(time * 0.23) * 0.28 + parallaxY,
        4.4 + Math.cos(time * 0.3) * 0.6
      );
    }

    camera.lookAt(target.current);

    if (mode === 'roll') camera.rotateZ(Math.sin(time * 0.12) * 0.32);
    if (mode === 'sway') camera.rotateZ(Math.sin(time * 0.1) * 0.08);
  });

  return null;
};
