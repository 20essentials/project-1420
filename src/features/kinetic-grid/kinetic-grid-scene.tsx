import { Canvas, useFrame } from '@react-three/fiber';
import { R3FPointsFX, type R3FPointsFXRefType } from 'r3f-points-fx';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { ExperimentCamera } from '@/shared/experiment-camera';
import { ExperimentShell } from '@/shared/experiment-shell';
import {
  createPointerUniforms,
  pointerDisplacement,
  pointerUniformDeclaration,
  syncPointerUniforms
} from '@/shared/pointer-field-shader';
import { usePointerField } from '@/shared/use-pointer-field';
import { useSceneState } from '@/shared/use-scene-state';
import { createGridModels } from '@/features/kinetic-grid/grid-models';

const gridVertexModifier = `
attribute vec2 aCoord;
uniform float uWarp;
${pointerUniformDeclaration}

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float u = aCoord.x;
  float v = aCoord.y;
  float wave = sin(u * 9.0 + uTime * 1.3) * cos(v * 7.0 - uTime * 0.8) * 0.16;
  float ridge = sin((u + v) * 14.0 - uTime * 1.8) * 0.05;
  float angle = u * 6.28318530718;
  float depth = fract(v + uTime * 0.055) * 6.0 - 3.0;
  float tunnelRadius = 1.15 + (wave + ridge) * uWarp;
  vec3 tunnel = vec3(cos(angle) * tunnelRadius, sin(angle) * tunnelRadius, depth);
  result.position = tunnel;
  ${pointerDisplacement}
  result.pointSize = uPointSize * (0.5 + (1.0 - abs(depth) / 3.0) * 1.9);
  result.progress = progress;
  return result;
}
`;

const gridFragmentModifier = `
vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.18, 0.5, radius);
  float angle = atan(vPosition.y, vPosition.x) / 6.28318530718 + 0.5;
  float hue = fract(angle * 0.8 + vPosition.z * 0.08 + uTime * 0.02);
  vec3 color = mix(vec3(0.42, 1.0, 0.58), vec3(0.4, 0.68, 1.0), hue);
  float glow = 1.0 - abs(vPosition.z) / 3.0;
  return vec4(color * (0.7 + glow * 0.65), uAlpha * alpha * (0.6 + glow * 0.4));
}
`;

const GridField = ({
  isMobile,
  pointer,
  strength
}: {
  isMobile: boolean;
  pointer: RefObject<THREE.Vector2>;
  strength: RefObject<number>;
}) => {
  const ref = useRef<R3FPointsFXRefType>(null);
  const groupRef = useRef<THREE.Group>(null);
  const activeModel = useRef(-1);
  const pointsCount = isMobile ? 7200 : 21000;
  const { models, coords } = useMemo(() => createGridModels(pointsCount), [pointsCount]);
  const attributes = useMemo(
    () => [{ attach: 'attributes-aCoord', array: coords, itemSize: 2 }],
    [coords]
  );
  const uniforms = useMemo(createPointerUniforms, []);

  useEffect(() => {
    return () => {
      models.forEach(model => model.geometry.dispose());
      models[0]?.material.dispose();
    };
  }, [models]);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    const cycle = Math.floor(time / 12);
    const index = cycle % models.length;
    const progress = THREE.MathUtils.clamp((time % 12 - 9) / 3, 0, 1);
    const eased = progress ** 2 * (3 - 2 * progress);

    if (index !== activeModel.current) {
      ref.current?.setModelA(index);
      ref.current?.setModelB((index + 1) % models.length);
      activeModel.current = index;
    }

    ref.current?.updateProgress(eased);
    ref.current?.updateTime(time);
    syncPointerUniforms(ref.current?.getPointsMesh() ?? null, pointer, strength, delta);

    if (groupRef.current) groupRef.current.rotation.z = time * 0.03;
  });

  return (
    <group ref={groupRef}>
      <R3FPointsFX
        ref={ref}
        models={models}
        modelA={0}
        modelB={1}
        pointsCount={pointsCount}
        pointSize={0.055}
        baseColor={new THREE.Color('#aaffb8')}
        alpha={0.82}
        uniforms={uniforms}
        vertexModifier={gridVertexModifier}
        fragmentModifier={gridFragmentModifier}
        attributes={attributes}
        organizedParticleIndexes={[0, 1, 2]}
        sizeAttenutation
      />
    </group>
  );
};

export const KineticGridScene = ({ homeUrl }: { homeUrl: string }) => {
  const { visible, isMobile, reducedMotion } = useSceneState();
  const { pointer, strength } = usePointerField();

  return (
    <ExperimentShell
      title='Kinetic Grid'
      index='10 / 10'
      kicker='Kinetic Grid'
      description='A rippling mesh folds into a tunnel and the camera travels through it.'
      accent='#8affb0'
      homeUrl={homeUrl}
    >
      <Canvas
        camera={{ position: [0, 0, 4.4], fov: 46 }}
        dpr={[1, 1.35]}
        frameloop={visible && !reducedMotion ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      >
        <ExperimentCamera
          mode='fly'
          reducedMotion={reducedMotion}
          pointer={pointer}
          strength={strength}
        />
        <GridField isMobile={isMobile} pointer={pointer} strength={strength} />
      </Canvas>
    </ExperimentShell>
  );
};
