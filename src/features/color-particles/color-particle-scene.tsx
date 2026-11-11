import { Canvas, useFrame } from '@react-three/fiber';
import { R3FPointsFX, type R3FPointsFXRefType } from 'r3f-points-fx';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  createColorParticleModels,
  type ColorParticleModels
} from '@/features/color-particles/color-particle-models';

const coreColor = new THREE.Color('#f34832');
const detailColor = new THREE.Color('#ffd45a');
const particleFragmentModifier = `
vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float pointAlpha = 1.0 - smoothstep(0.24, 0.5, radius);
  vec3 lightDirection = normalize(vec3(0.38, 0.62, 0.68));
  vec3 surfaceDirection = normalize(vPosition + vec3(0.001));
  float light = 0.72 + max(dot(surfaceDirection, lightDirection), 0.0) * 0.42;
  float highlight = pow(max(dot(surfaceDirection, lightDirection), 0.0), 8.0) * 0.24;
  vec3 color = uColor * light + vec3(highlight);

  return vec4(color, uAlpha * pointAlpha);
}
`;

const ColorParticleModelsView = ({
  models,
  isMobile
}: {
  models: ColorParticleModels;
  isMobile: boolean;
}) => {
  const coreRef = useRef<R3FPointsFXRefType>(null);
  const detailRef = useRef<R3FPointsFXRefType>(null);
  const groupRef = useRef<THREE.Group>(null);
  const activeModel = useRef(0);
  const smoothProgress = useRef(0);
  const pointer = useRef(new THREE.Vector2());
  const modelsPerColor = models.core.length;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const updatePointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;

      pointer.current.set(
        (event.clientX / window.innerWidth - 0.5) * 2,
        (event.clientY / window.innerHeight - 0.5) * 2
      );
    };

    window.addEventListener('pointermove', updatePointer, { passive: true });

    return () => {
      window.removeEventListener('pointermove', updatePointer);
      models.core.forEach(model => model.geometry.dispose());
      models.detail.forEach(model => model.geometry.dispose());
      const coreMaterial = models.core[0]?.material;
      const detailMaterial = models.detail[0]?.material;
      if (coreMaterial instanceof THREE.Material) coreMaterial.dispose();
      else coreMaterial?.forEach(material => material.dispose());
      if (detailMaterial instanceof THREE.Material) detailMaterial.dispose();
      else detailMaterial?.forEach(material => material.dispose());
    };
  }, [models]);

  useFrame(({ clock }, delta) => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress =
      !reducedMotion && scrollableHeight > 0
        ? (window.scrollY / scrollableHeight) * (modelsPerColor - 1)
        : 0;
    const smoothing = 1 - Math.exp(-delta * 2.4);

    smoothProgress.current += (scrollProgress - smoothProgress.current) * smoothing;

    const modelIndex = Math.min(
      Math.floor(smoothProgress.current),
      modelsPerColor - 2
    );
    const transitionProgress = THREE.MathUtils.clamp(
      smoothProgress.current - modelIndex,
      0,
      1
    );
    const easedProgress = transitionProgress ** 2 * (3 - 2 * transitionProgress);
    const focusProgress = Math.sin(Math.PI * transitionProgress) ** 2;
    const pageProgress = THREE.MathUtils.clamp(
      smoothProgress.current / (modelsPerColor - 1),
      0,
      1
    );

    if (modelIndex !== activeModel.current) {
      coreRef.current?.setModelA(modelIndex);
      coreRef.current?.setModelB(modelIndex + 1);
      detailRef.current?.setModelA(modelIndex);
      detailRef.current?.setModelB(modelIndex + 1);
      activeModel.current = modelIndex;
    }

    coreRef.current?.updateProgress(easedProgress);
    detailRef.current?.updateProgress(easedProgress);
    coreRef.current?.updateTime(clock.elapsedTime);
    detailRef.current?.updateTime(clock.elapsedTime);

    if (groupRef.current && !reducedMotion) {
      groupRef.current.position.x = isMobile ? 0 : 0.72;
      groupRef.current.position.y =
        Math.sin(pageProgress * Math.PI) * 0.08 + (isMobile ? 0.6 : 0);
      groupRef.current.position.z = focusProgress * 0.18;
      groupRef.current.scale.setScalar(
        (isMobile ? 0.7 : 1.02) * (1 + focusProgress * 0.18)
      );
      groupRef.current.rotation.set(
        0.12 + pointer.current.y * 0.1,
        pageProgress * Math.PI * 2 + pointer.current.x * 0.14,
        Math.sin(pageProgress * Math.PI * 2) * 0.08
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={isMobile ? [0, 0.6, 0] : [0.72, 0, 0]}
      scale={isMobile ? 0.7 : 1.02}
    >
      <R3FPointsFX
        ref={coreRef}
        models={models.core}
        modelA={0}
        modelB={1}
        pointsCount={isMobile ? 3600 : 5400}
        pointSize={0.027}
        baseColor={coreColor}
        alpha={0.9}
        fragmentModifier={particleFragmentModifier}
        sizeAttenutation
      />
      <R3FPointsFX
        ref={detailRef}
        models={models.detail}
        modelA={0}
        modelB={1}
        pointsCount={isMobile ? 2500 : 3900}
        pointSize={0.028}
        baseColor={detailColor}
        alpha={0.94}
        fragmentModifier={particleFragmentModifier}
        sizeAttenutation
      />
    </group>
  );
};

export const ColorParticleScene = () => {
  const [visible, setVisible] = useState(!document.hidden);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const models = useMemo(createColorParticleModels, []);

  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden);
    const updateViewport = () => setIsMobile(window.innerWidth < 640);

    document.addEventListener('visibilitychange', updateVisibility);
    window.addEventListener('resize', updateViewport, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', updateVisibility);
      window.removeEventListener('resize', updateViewport);
    };
  }, []);

  return (
    <div className='particle-scene' aria-hidden='true'>
      <Canvas
        camera={{ position: [0, 0, isMobile ? 5.3 : 4.2], fov: 40 }}
        dpr={[1, 1.35]}
        frameloop={visible && !reducedMotion ? 'always' : 'demand'}
        gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
      >
        <ColorParticleModelsView models={models} isMobile={isMobile} />
      </Canvas>
    </div>
  );
};
