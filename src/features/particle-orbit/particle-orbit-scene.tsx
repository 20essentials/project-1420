import { Canvas, useFrame } from '@react-three/fiber';
import { R3FPointsFX, type R3FPointsFXRefType } from 'r3f-points-fx';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ExperimentCamera } from '@/shared/experiment-camera';
import { ExperimentShell } from '@/shared/experiment-shell';
import { createMorphModels } from '@/shared/morph-models';
import {
  createPointerUniforms,
  pointerDisplacement,
  pointerUniformDeclaration,
  syncPointerUniforms
} from '@/shared/pointer-field-shader';
import { usePointerField } from '@/shared/use-pointer-field';
import { useSceneState } from '@/shared/use-scene-state';
import type { RefObject } from 'react';

const orbitVertexModifier = `
uniform float uOrbit;
${pointerUniformDeclaration}
uniform float uPulse;

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float band = floor((pos.y + 1.0) * 2.5);
  float radius = 0.6 + band * 0.17;
  float angle = atan(pos.z, pos.x) + uTime * (0.18 + band * 0.1) * uOrbit;
  vec3 ring = vec3(
    cos(angle) * radius,
    pos.y * 0.68 + sin(uTime * 0.6 + band) * 0.07,
    sin(angle) * radius
  );
  result.position = mix(pos, ring, 0.78 * uPulse);
  ${pointerDisplacement}
  result.pointSize = uPointSize * (0.55 + fract(band * 0.41) * 1.9);
  result.progress = progress;
  return result;
}
`;

const orbitFragmentModifier = `
vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.18, 0.5, radius);
  float band = fract(vPosition.y * 0.55 + 1.0);
  vec3 cool = vec3(0.22, 0.92, 0.82);
  vec3 warm = vec3(0.72, 0.5, 1.0);
  vec3 color = mix(cool, warm, band);
  float light = 0.62 + (1.0 - abs(vPosition.y)) * 0.6;
  return vec4(color * light, uAlpha * alpha);
}
`;

const OrbitField = ({
  isMobile,
  reducedMotion,
  pointer,
  strength
}: {
  isMobile: boolean;
  reducedMotion: boolean;
  pointer: RefObject<THREE.Vector2>;
  strength: RefObject<number>;
}) => {
  const coreRef = useRef<R3FPointsFXRefType>(null);
  const dustRef = useRef<R3FPointsFXRefType>(null);
  const coreGroup = useRef<THREE.Group>(null);
  const dustGroup = useRef<THREE.Group>(null);
  const activeModel = useRef(-1);
  const models = useMemo(createMorphModels, []);
  const coreUniforms = useMemo(() => ({ uOrbit: 1, uPulse: 1, ...createPointerUniforms() }), []);
  const dustUniforms = useMemo(
    () => ({ uOrbit: -0.72, uPulse: 1, ...createPointerUniforms() }),
    []
  );

  useEffect(() => {
    return () => {
      models.forEach(model => model.geometry.dispose());
      models[0]?.material.dispose();
    };
  }, [models]);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    const cycle = Math.floor(time / 9);
    const index = cycle % 4;
    const progress = THREE.MathUtils.clamp((time % 9 - 6) / 3, 0, 1);
    const eased = progress ** 2 * (3 - 2 * progress);

    if (index !== activeModel.current) {
      coreRef.current?.setModelA(index);
      coreRef.current?.setModelB((index + 1) % 4);
      dustRef.current?.setModelA(index);
      dustRef.current?.setModelB((index + 1) % 4);
      activeModel.current = index;
    }

    coreRef.current?.updateProgress(eased);
    dustRef.current?.updateProgress(eased);
    coreRef.current?.updateTime(time);
    dustRef.current?.updateTime(time);
    syncPointerUniforms(coreRef.current?.getPointsMesh() ?? null, pointer, strength, delta);
    syncPointerUniforms(dustRef.current?.getPointsMesh() ?? null, pointer, strength, delta);

    if (!reducedMotion) {
      if (coreGroup.current) coreGroup.current.rotation.y = time * 0.06;
      if (dustGroup.current) dustGroup.current.rotation.y = -time * 0.11;
    }
  });

  return (
    <>
      <group ref={coreGroup}>
        <R3FPointsFX
          ref={coreRef}
          models={models}
          modelA={0}
          modelB={1}
          pointsCount={isMobile ? 6500 : 18000}
          pointSize={0.075}
          baseColor={new THREE.Color('#8affe0')}
          alpha={0.88}
          uniforms={coreUniforms}
          vertexModifier={orbitVertexModifier}
          fragmentModifier={orbitFragmentModifier}
          sizeAttenutation
        />
      </group>
      <group ref={dustGroup} scale={1.32}>
        <R3FPointsFX
          ref={dustRef}
          models={models}
          modelA={0}
          modelB={1}
          pointsCount={isMobile ? 3500 : 9000}
          pointSize={0.028}
          baseColor={new THREE.Color('#b48cff')}
          alpha={0.46}
          uniforms={dustUniforms}
          vertexModifier={orbitVertexModifier}
          fragmentModifier={orbitFragmentModifier}
          sizeAttenutation
        />
      </group>
    </>
  );
};

export const ParticleOrbitScene = ({ homeUrl }: { homeUrl: string }) => {
  const { visible, isMobile, reducedMotion } = useSceneState();
  const { pointer, strength } = usePointerField();

  return (
    <ExperimentShell
      title='Orbital'
      index='06 / 10'
      kicker='Particle Orbit'
      description='Rings turning at different speeds as the camera drifts in and out.'
      accent='#5ce6d2'
      homeUrl={homeUrl}
    >
      <Canvas
        camera={{ position: [0, 0, 4.4], fov: 40 }}
        dpr={[1, 1.35]}
        frameloop={visible && !reducedMotion ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      >
        <ExperimentCamera
          mode='dolly'
          reducedMotion={reducedMotion}
          pointer={pointer}
          strength={strength}
        />
        <OrbitField
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          pointer={pointer}
          strength={strength}
        />
      </Canvas>
    </ExperimentShell>
  );
};
