import type { RefObject } from 'react';
import * as THREE from 'three';

export const pointerUniformDeclaration = `
uniform vec2 uPointer;
uniform float uPointerStrength;
`;

export const pointerDisplacement = `
  vec2 toPointer = result.position.xy - uPointer * 1.8;
  float pointerDistance = length(toPointer);
  float pointerInfluence = pow(1.0 - smoothstep(0.0, 0.42, pointerDistance), 2.0);
  vec2 pointerPush = toPointer / max(pointerDistance, 0.001);
  result.position.xy += pointerPush * pointerInfluence * uPointerStrength * 0.32;
`;

export const createPointerUniforms = () => ({
  uPointer: new THREE.Vector2(),
  uPointerStrength: 0
});

export const syncPointerUniforms = (
  mesh: THREE.Points | null,
  pointer: RefObject<THREE.Vector2>,
  strength: RefObject<number>,
  delta: number
) => {
  if (!(mesh?.material instanceof THREE.ShaderMaterial)) return;

  const uniforms = mesh.material.uniforms;
  const pointerUniform = uniforms.uPointer;
  const strengthUniform = uniforms.uPointerStrength;

  if (!pointerUniform || !strengthUniform) return;

  pointerUniform.value.lerp(pointer.current, 1 - Math.exp(-delta * 6));
  strengthUniform.value +=
    (strength.current - strengthUniform.value) * (1 - Math.exp(-delta * 5));
};
