import { useEffect, useState } from 'react';

function detectWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

const size = () => ({
  mobile: window.innerWidth < 768,
  compact: window.innerWidth < 1024 || window.innerHeight < 560,
});

export function useEnv() {
  const [env, setEnv] = useState(() => ({
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    fine: window.matchMedia('(pointer: fine)').matches,
    webgl: detectWebGL(),
    ...size(),
  }));

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => setEnv((e) => ({ ...e, reduced: mq.matches }));
    const onResize = () =>
      setEnv((e) => {
        const s = size();
        return e.mobile === s.mobile && e.compact === s.compact ? e : { ...e, ...s };
      });
    mq.addEventListener('change', onMotion);
    window.addEventListener('resize', onResize);
    return () => {
      mq.removeEventListener('change', onMotion);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return env;
}