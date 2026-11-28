import { useEffect, useState } from 'react';

function detectWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

export function useEnv() {
  const [env, setEnv] = useState(() => ({
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    fine: window.matchMedia('(pointer: fine)').matches,
    webgl: detectWebGL(),
    mobile: window.innerWidth < 768,
  }));

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setEnv((e) => ({ ...e, reduced: mq.matches }));
    const onResize = () => setEnv((e) => (e.mobile === window.innerWidth < 768 ? e : { ...e, mobile: window.innerWidth < 768 }));
    mq.addEventListener('change', onMotion);
    window.addEventListener('resize', onResize);
    return () => {
      mq.removeEventListener('change', onMotion);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return env;
}