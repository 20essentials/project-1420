import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { R3FPointsFX, type R3FPointsFXRefType } from 'r3f-points-fx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import * as THREE from 'three';
import { timedMorphModels } from '@/features/timed-morph/timed-morph-models';
import { createMorphModels } from '@/shared/morph-models';

const cycleDuration = 5;
const particleColor = new THREE.Color();
const modelColors = timedMorphModels.map(model => new THREE.Color(model.color));
const particleFragmentModifier = `
vec3 rgbToHsv(vec3 color) {
  vec4 weights = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 first = mix(
    vec4(color.bg, weights.wz),
    vec4(color.gb, weights.xy),
    step(color.b, color.g)
  );
  vec4 second = mix(
    vec4(first.xyw, color.r),
    vec4(color.r, first.yzx),
    step(first.x, color.r)
  );
  float chroma = second.x - min(second.w, second.y);

  return vec3(
    abs(second.z + (second.w - second.y) / (6.0 * chroma + 0.000001)),
    chroma / (second.x + 0.000001),
    second.x
  );
}

vec3 hsvToRgb(vec3 hsv) {
  vec3 rgb = clamp(
    abs(mod(hsv.x * 6.0 + vec3(0.0, 4.0, 2.0), vec3(6.0)) - vec3(3.0)) - vec3(1.0),
    vec3(0.0),
    vec3(1.0)
  );

  return hsv.z * mix(vec3(1.0), rgb * rgb * (vec3(3.0) - 2.0 * rgb), hsv.y);
}

vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float pointAlpha = 1.0 - smoothstep(0.22, 0.5, radius);
  vec3 lightDirection = normalize(vec3(0.32, 0.58, 0.75));
  float facing = max(dot(normalize(vPosition), lightDirection), 0.0);
  float localDepth = dot(normalize(vPosition), lightDirection) * 0.5 + 0.5;
  float cameraDepth = clamp((1.0 - gl_FragCoord.z) * 4.0, 0.0, 1.0);
  float depth = clamp(localDepth * 0.82 + cameraDepth * 0.18, 0.0, 1.0);
  float angle = atan(vPosition.y, vPosition.x) / 6.28318530718 + 0.5;
  vec3 baseColor = rgbToHsv(uColor);
  float hue = fract(
    baseColor.x +
    (angle - 0.5) * 0.22 +
    (depth - 0.5) * 0.12 +
    sin(float(index) * 0.07) * 0.025 +
    uTime * 0.003
  );
  vec3 color = hsvToRgb(vec3(
    hue,
    clamp(baseColor.y * (0.78 + depth * 0.2), 0.65, 1.0),
    clamp(baseColor.z * (0.8 + depth * 0.2), 0.0, 1.0)
  ));
  float highlight = pow(facing, 6.0) * 0.4;
  color = color * (0.76 + depth * 0.42) + vec3(highlight);

  return vec4(color, uAlpha * pointAlpha * (0.78 + depth * 0.22));
}
`;

const TimedMorphParticles = ({
  reducedMotion,
  onModelChange,
  immersive
}: {
  reducedMotion: boolean;
  onModelChange: (index: number) => void;
  immersive: boolean;
}) => {
  const pointsRef = useRef<R3FPointsFXRefType>(null);
  const groupRef = useRef<THREE.Group>(null);
  const activeModel = useRef(-1);
  const models = useMemo(createMorphModels, []);
  const { size } = useThree();
  const isMobile = size.width < 640;

  useEffect(() => {
    return () => {
      models.forEach(model => model.geometry.dispose());
      models[0]?.material.dispose();
    };
  }, [models]);

  useFrame(({ clock }) => {
    const elapsedTime = clock.elapsedTime;
    const cycleIndex = Math.floor(elapsedTime / cycleDuration);
    const modelIndex = cycleIndex % models.length;
    const nextModelIndex = (modelIndex + 1) % models.length;
    const cycleProgress = elapsedTime % cycleDuration;
    const transitionProgress = cycleProgress / cycleDuration;
    const easedProgress = transitionProgress ** 2 * (3 - 2 * transitionProgress);
    const focusProgress = Math.sin(Math.PI * transitionProgress) ** 2;

    if (modelIndex !== activeModel.current) {
      pointsRef.current?.setModelA(modelIndex);
      pointsRef.current?.setModelB(nextModelIndex);
      activeModel.current = modelIndex;
      onModelChange(modelIndex);
    }

    pointsRef.current?.updateProgress(easedProgress);
    pointsRef.current?.updateTime(elapsedTime);
    particleColor
      .copy(modelColors[modelIndex])
      .lerp(modelColors[nextModelIndex], easedProgress);

    if (groupRef.current && !reducedMotion) {
      groupRef.current.position.y = Math.sin(elapsedTime * 0.32) * 0.07;
      groupRef.current.position.z = focusProgress * 0.12;
      groupRef.current.rotation.set(
        0.12 + Math.sin(elapsedTime * 0.18) * 0.06,
        elapsedTime * 0.16,
        Math.cos(elapsedTime * 0.14) * 0.06
      );
      groupRef.current.scale.setScalar(
        (isMobile ? 0.76 : 1.06) * (1 + focusProgress * 0.08)
      );
    }

    const pointsMesh = pointsRef.current?.getPointsMesh();
    if (pointsMesh?.material instanceof THREE.ShaderMaterial) {
      pointsMesh.material.uniforms.uColor.value.copy(particleColor);
    }
  });

  return (
    <group ref={groupRef} scale={isMobile ? 0.76 : 1.06}>
      <R3FPointsFX
        ref={pointsRef}
        models={models}
        modelA={0}
        modelB={1}
        pointsCount={isMobile ? 8000 : 24000}
        pointSize={0.075}
        baseColor={particleColor}
        alpha={immersive ? 1 : 0.9}
        sizeAttenutation
        fragmentModifier={particleFragmentModifier}
      />
    </group>
  );
};

export const TimedMorphParticleScene = ({
  homeUrl,
  immersive = false
}: {
  homeUrl: string;
  immersive?: boolean;
}) => {
  const [activeModelIndex, setActiveModelIndex] = useState(0);
  const [visible, setVisible] = useState(!document.hidden);
  const [reducedMotion, setReducedMotion] = useState(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  const activeModel = timedMorphModels[activeModelIndex];
  const updateActiveModel = useCallback((index: number) => {
    setActiveModelIndex(index);
  }, []);

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateVisibility = () => setVisible(!document.hidden);
    const updateMotionPreference = () => setReducedMotion(motionPreference.matches);
    const updateViewport = () => setIsMobile(window.innerWidth < 640);

    document.addEventListener('visibilitychange', updateVisibility);
    motionPreference.addEventListener('change', updateMotionPreference);
    window.addEventListener('resize', updateViewport, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', updateVisibility);
      motionPreference.removeEventListener('change', updateMotionPreference);
      window.removeEventListener('resize', updateViewport);
    };
  }, []);

  return (
    <main className={`timed-morph${immersive ? ' timed-morph--immersive' : ''}`}>
      <div className='timed-morph__scene' aria-hidden='true'>
        <Canvas
          camera={{ position: [0, 0, isMobile ? 5.3 : 4.2], fov: 40 }}
          dpr={[1, 1.35]}
          frameloop={visible && !reducedMotion ? 'always' : 'demand'}
          gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
        >
          <TimedMorphParticles
            reducedMotion={reducedMotion}
            onModelChange={updateActiveModel}
            immersive={immersive}
          />
        </Canvas>
      </div>

      {!immersive && (
        <>
          <header className='timed-morph__header'>
            <a className='timed-morph__brand' href={homeUrl}>MODERN<span>WEB</span></a>
            <a className='timed-morph__back' href={homeUrl}>Back to studio</a>
          </header>

          <section className='timed-morph__intro' aria-labelledby='timed-morph-title'>
            <h1 id='timed-morph-title'>Form, in flux.</h1>
            <p>
              {reducedMotion
                ? 'Motion is paused by your system preference.'
                : 'Six shapes change every five seconds.'}
            </p>
          </section>

          <footer className='timed-morph__footer'>
            <p className='timed-morph__active' aria-live='polite' aria-atomic='true'>
              <span style={{ backgroundColor: activeModel.color }} aria-hidden='true' />
              {activeModel.name}
            </p>
            <ol className='timed-morph__sequence' aria-label='Morph sequence'>
              {timedMorphModels.map((model, index) => (
                <li
                  aria-current={index === activeModelIndex ? 'step' : undefined}
                  key={model.name}
                  style={{ '--model-color': model.color } as CSSProperties}
                >
                  <span aria-hidden='true' />
                  {model.name}
                </li>
              ))}
            </ol>
          </footer>
        </>
      )}
    </main>
  );
};
