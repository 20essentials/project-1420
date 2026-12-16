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

const wellVertexModifier = `
uniform float uPull;
${pointerUniformDeclaration}

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float radius = length(pos.xz);
  float angle = atan(pos.z, pos.x) + uTime * (0.55 / (radius + 0.28));
  float gravity = 1.0 - smoothstep(0.0, 1.15, radius);
  float collapse = mix(1.0, 0.22, gravity * (0.6 + 0.4 * sin(uTime * 0.45)) * uPull);
  vec3 swirl = vec3(
    cos(angle) * radius * collapse,
    pos.y * (0.72 + gravity * 0.4) + sin(uTime * 0.9 + radius * 5.0) * 0.05,
    sin(angle) * radius * collapse
  );
  result.position = swirl;
  ${pointerDisplacement}
  result.pointSize = uPointSize * (0.55 + gravity * 2.4);
  result.progress = progress;
  return result;
}
`;

const wellFragmentModifier = `
vec3 hsvToRgb(vec3 hsv) {
  vec3 rgb = clamp(
    abs(mod(hsv.x * 6.0 + vec3(0.0, 4.0, 2.0), vec3(6.0)) - vec3(3.0)) - vec3(1.0),
    vec3(0.0),
    vec3(1.0)
  );
  return hsv.z * mix(vec3(1.0), rgb * rgb * (vec3(3.0) - vec3(2.0) * rgb), hsv.y);
}

vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.18, 0.5, radius);
  float distanceToCore = length(vPosition.xz);
  float hue = mix(0.08, 0.62, smoothstep(0.05, 0.95, distanceToCore));
  vec3 color = hsvToRgb(vec3(hue, 0.88, 1.0));
  float core = 1.0 - smoothstep(0.0, 0.28, distanceToCore);
  color += vec3(1.0, 0.72, 0.28) * core * 0.75;
  return vec4(color, uAlpha * alpha * (0.72 + core * 0.28));
}
`;

const GravityField = ({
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
  const pointsRef = useRef<R3FPointsFXRefType>(null);
  const groupRef = useRef<THREE.Group>(null);
  const activeModel = useRef(-1);
  const models = useMemo(createMorphModels, []);
  const uniforms = useMemo(() => ({ uPull: 1, ...createPointerUniforms() }), []);

  useEffect(() => {
    return () => {
      models.forEach(model => model.geometry.dispose());
      models[0]?.material.dispose();
    };
  }, [models]);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    const cycle = Math.floor(time / 8);
    const index = cycle % 4;
    const progress = THREE.MathUtils.clamp((time % 8 - 5.5) / 2.5, 0, 1);
    const eased = progress ** 2 * (3 - 2 * progress);

    if (index !== activeModel.current) {
      pointsRef.current?.setModelA(index);
      pointsRef.current?.setModelB((index + 1) % 4);
      activeModel.current = index;
    }

    pointsRef.current?.updateProgress(eased);
    pointsRef.current?.updateTime(time);
    syncPointerUniforms(pointsRef.current?.getPointsMesh() ?? null, pointer, strength, delta);

    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.z = Math.sin(time * 0.14) * 0.1;
      groupRef.current.scale.setScalar(isMobile ? 0.82 : 1);
    }
  });

  return (
    <group ref={groupRef} scale={isMobile ? 0.82 : 1}>
      <R3FPointsFX
        ref={pointsRef}
        models={models}
        modelA={0}
        modelB={1}
        pointsCount={isMobile ? 7000 : 20000}
        pointSize={0.07}
        baseColor={new THREE.Color('#ffb347')}
        alpha={0.92}
        uniforms={uniforms}
        vertexModifier={wellVertexModifier}
        fragmentModifier={wellFragmentModifier}
        sizeAttenutation
      />
    </group>
  );
};

export const GravityWellScene = ({ homeUrl }: { homeUrl: string }) => {
  const { visible, isMobile, reducedMotion } = useSceneState();
  const { pointer, strength } = usePointerField();

  return (
    <ExperimentShell
      title='Gravity Well'
      index='08 / 10'
      kicker='Gravity Well'
      description='Matter falls into a vortex as the camera moves toward its centre.'
      accent='#ffb347'
      homeUrl={homeUrl}
    >
      <Canvas
        camera={{ position: [0, 0, 3.8], fov: 46 }}
        dpr={[1, 1.35]}
        frameloop={visible && !reducedMotion ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      >
        <ExperimentCamera
          mode='dive'
          reducedMotion={reducedMotion}
          pointer={pointer}
          strength={strength}
        />
        <GravityField
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          pointer={pointer}
          strength={strength}
        />
      </Canvas>
    </ExperimentShell>
  );
};
