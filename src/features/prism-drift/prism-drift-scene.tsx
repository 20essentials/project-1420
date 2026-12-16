import { Canvas, useFrame } from '@react-three/fiber';
import { R3FPointsFX, type R3FPointsFXRefType } from 'r3f-points-fx';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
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

const prismVertexModifier = `
uniform vec3 uShift;
${pointerUniformDeclaration}

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float facet = sin(pos.y * 3.2 + uTime * 0.7) * 0.5 + 0.5;
  float ripple = sin(pos.z * 4.0 - uTime * 0.5) * 0.5 + 0.5;
  vec3 displaced = pos + uShift * facet;
  displaced += vec3(
    sin(uTime * 0.4 + pos.z * 2.0) * 0.035 * ripple,
    cos(uTime * 0.33 + pos.x * 2.4) * 0.03,
    sin(uTime * 0.27 + pos.y * 2.0) * 0.035
  );
  result.position = displaced;
  ${pointerDisplacement}
  result.pointSize = uPointSize * (0.65 + facet * 1.35);
  result.progress = progress;
  return result;
}
`;

const prismFragmentModifier = `
vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.12, 0.5, radius);
  float facet = step(0.5, fract(vPosition.x * 2.0 + vPosition.y * 3.0 + uTime * 0.08));
  vec3 color = mix(uColor * 0.62, uColor * 1.15, facet);
  return vec4(color, uAlpha * alpha * 0.72);
}
`;

const layers = [
  { color: '#ff4d7d', shift: new THREE.Vector3(0.14, 0.04, -0.06) },
  { color: '#5ce6ff', shift: new THREE.Vector3(-0.12, -0.05, 0.08) },
  { color: '#ffe066', shift: new THREE.Vector3(0.03, 0.13, -0.1) }
];

const PrismLayer = ({
  layer,
  models,
  isMobile,
  cycleRef,
  pointer,
  strength
}: {
  layer: (typeof layers)[number];
  models: THREE.Mesh[];
  isMobile: boolean;
  cycleRef: RefObject<number>;
  pointer: RefObject<THREE.Vector2>;
  strength: RefObject<number>;
}) => {
  const ref = useRef<R3FPointsFXRefType>(null);
  const uniforms = useMemo(
    () => ({ uShift: layer.shift.clone(), ...createPointerUniforms() }),
    [layer.shift]
  );

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    const cycle = Math.floor(time / 7);
    const index = cycle % models.length;
    const progress = THREE.MathUtils.clamp((time % 7 - 4.5) / 2.5, 0, 1);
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
    <R3FPointsFX
      ref={ref}
      models={models}
      modelA={0}
      modelB={1}
      pointsCount={isMobile ? 4200 : 11000}
      pointSize={0.052}
      baseColor={new THREE.Color(layer.color)}
      alpha={0.78}
      uniforms={uniforms}
      vertexModifier={prismVertexModifier}
      fragmentModifier={prismFragmentModifier}
      sizeAttenutation
    />
  );
};

const PrismField = ({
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
  const models = useMemo(createMorphModels, []);

  useEffect(() => {
    return () => {
      models.forEach(model => model.geometry.dispose());
      models[0]?.material.dispose();
    };
  }, [models]);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.09;
      groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.16) * 0.12;
    }
  });

  return (
    <group ref={groupRef}>
      {layers.map(layer => (
        <PrismLayer
          key={layer.color}
          layer={layer}
          models={models}
          isMobile={isMobile}
          cycleRef={cycleRef}
          pointer={pointer}
          strength={strength}
        />
      ))}
    </group>
  );
};

export const PrismDriftScene = ({ homeUrl }: { homeUrl: string }) => {
  const { visible, isMobile, reducedMotion } = useSceneState();
  const { pointer, strength } = usePointerField();

  return (
    <ExperimentShell
      title='Prism Drift'
      index='07 / 10'
      kicker='Prism Drift'
      description='Three colour channels separate and recombine as the camera rolls.'
      accent='#ff6f9c'
      homeUrl={homeUrl}
    >
      <Canvas
        camera={{ position: [0, 0, 4.2], fov: 42 }}
        dpr={[1, 1.35]}
        frameloop={visible && !reducedMotion ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      >
        <ExperimentCamera
          mode='roll'
          reducedMotion={reducedMotion}
          pointer={pointer}
          strength={strength}
        />
        <PrismField isMobile={isMobile} pointer={pointer} strength={strength} />
      </Canvas>
    </ExperimentShell>
  );
};
