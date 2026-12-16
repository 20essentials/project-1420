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
import { createNebulaModels } from '@/features/nebula-bloom/nebula-models';

const nebulaVertexModifier = `
uniform float uBreath;
${pointerUniformDeclaration}
uniform float uDrift;

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float radius = length(pos.xz);
  float wave = sin(radius * 4.2 - uTime * 0.85) * 0.5 + 0.5;
  vec3 displaced = pos * (1.0 + uBreath * wave * 0.26);
  displaced.y += sin(uTime * 0.55 + pos.x * 2.6) * 0.1 * uDrift;
  displaced.x += sin(uTime * 0.24) * 0.08 * uDrift;
  result.position = displaced;
  ${pointerDisplacement}
  result.pointSize = uPointSize * (0.5 + wave * 1.7);
  result.progress = progress;
  return result;
}
`;

const nebulaFragmentModifier = `
vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = pow(1.0 - smoothstep(0.04, 0.5, radius), 1.6);
  float distanceToCore = length(vPosition.xz);
  vec3 color = mix(
    vec3(1.0, 0.56, 0.76),
    vec3(0.38, 0.72, 1.0),
    smoothstep(0.12, 0.95, distanceToCore)
  );
  color += vec3(0.18) * (1.0 - smoothstep(0.0, 0.32, distanceToCore));
  return vec4(color, uAlpha * alpha * 0.78);
}
`;

type NebulaLayerProps = {
  models: THREE.Mesh[];
  isMobile: boolean;
  count: number;
  size: number;
  color: string;
  cycleRef: RefObject<number>;
  pointer: RefObject<THREE.Vector2>;
  strength: RefObject<number>;
  scale: number;
};

const NebulaLayer = ({
  models,
  isMobile,
  count,
  size,
  color,
  cycleRef,
  pointer,
  strength,
  scale
}: NebulaLayerProps) => {
  const ref = useRef<R3FPointsFXRefType>(null);
  const uniforms = useMemo(
    () => ({ uBreath: 1, uDrift: 1, ...createPointerUniforms() }),
    []
  );

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    const cycle = Math.floor(time / 10);
    const index = cycle % models.length;
    const progress = THREE.MathUtils.clamp((time % 10 - 7) / 3, 0, 1);
    const eased = progress ** 2 * (3 - 2 * progress);

    if (cycle !== cycleRef.current) {
      ref.current?.setModelA(index);
      ref.current?.setModelB((index + 1) % models.length);
      cycleRef.current = cycle;
    }

    ref.current?.updateProgress(eased);
    ref.current?.updateTime(time);
    syncPointerUniforms(ref.current?.getPointsMesh() ?? null, pointer, strength, delta);
  });

  return (
    <group scale={scale}>
      <R3FPointsFX
        ref={ref}
        models={models}
        modelA={0}
        modelB={1}
        pointsCount={isMobile ? Math.round(count * 0.4) : count}
        pointSize={size}
        baseColor={new THREE.Color(color)}
        alpha={0.68}
        uniforms={uniforms}
        vertexModifier={nebulaVertexModifier}
        fragmentModifier={nebulaFragmentModifier}
        sizeAttenutation
      />
    </group>
  );
};

const NebulaField = ({
  isMobile,
  pointer,
  strength
}: {
  isMobile: boolean;
  pointer: RefObject<THREE.Vector2>;
  strength: RefObject<number>;
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const cycleRef = useRef(-1);
  const models = useMemo(createNebulaModels, []);

  useEffect(() => {
    return () => {
      models.forEach(model => model.geometry.dispose());
      models[0]?.material.dispose();
    };
  }, [models]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.045;
      groupRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.1) * 0.12;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.35, 0, 0]}>
      <NebulaLayer
        models={models}
        isMobile={isMobile}
        count={14000}
        size={0.055}
        color='#ff8ab0'
        cycleRef={cycleRef}
        pointer={pointer}
        strength={strength}
        scale={1}
      />
      <NebulaLayer
        models={models}
        isMobile={isMobile}
        count={6000}
        size={0.11}
        color='#8ab6ff'
        cycleRef={cycleRef}
        pointer={pointer}
        strength={strength}
        scale={0.82}
      />
    </group>
  );
};

export const NebulaBloomScene = ({ homeUrl }: { homeUrl: string }) => {
  const { visible, isMobile, reducedMotion } = useSceneState();
  const { pointer, strength } = usePointerField();

  return (
    <ExperimentShell
      title='Nebula Bloom'
      index='09 / 10'
      kicker='Nebula Bloom'
      description='A cloud that breathes and expands under a slow lateral camera drift.'
      accent='#ff8ab0'
      homeUrl={homeUrl}
    >
      <Canvas
        camera={{ position: [0, 0, 4.6], fov: 44 }}
        dpr={[1, 1.35]}
        frameloop={visible && !reducedMotion ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      >
        <ExperimentCamera
          mode='sway'
          reducedMotion={reducedMotion}
          pointer={pointer}
          strength={strength}
        />
        <NebulaField isMobile={isMobile} pointer={pointer} strength={strength} />
      </Canvas>
    </ExperimentShell>
  );
};
