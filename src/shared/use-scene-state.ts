import { useEffect, useState } from 'react';

export const useSceneState = () => {
  const [visible, setVisible] = useState(!document.hidden);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  const [reducedMotion, setReducedMotion] = useState(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateVisibility = () => setVisible(!document.hidden);
    const updateViewport = () => setIsMobile(window.innerWidth < 640);
    const updateMotion = () => setReducedMotion(motionPreference.matches);

    document.addEventListener('visibilitychange', updateVisibility);
    motionPreference.addEventListener('change', updateMotion);
    window.addEventListener('resize', updateViewport, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', updateVisibility);
      motionPreference.removeEventListener('change', updateMotion);
      window.removeEventListener('resize', updateViewport);
    };
  }, []);

  return { visible, isMobile, reducedMotion };
};
