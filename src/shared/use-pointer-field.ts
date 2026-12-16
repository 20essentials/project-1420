import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const usePointerField = () => {
  const pointer = useRef(new THREE.Vector2());
  const strength = useRef(0);

  useEffect(() => {
    const update = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;

      pointer.current.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        1 - (event.clientY / window.innerHeight) * 2
      );
      strength.current = 1;
    };
    const reset = () => {
      strength.current = 0;
    };

    window.addEventListener('pointermove', update, { passive: true });
    window.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);

    return () => {
      window.removeEventListener('pointermove', update);
      window.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
    };
  }, []);

  return { pointer, strength };
};
