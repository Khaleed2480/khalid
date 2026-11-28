import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const KEY = 'khalid.intro.seen';
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

export function introSeenRecently() {
  try {
    const t = Number(localStorage.getItem(KEY));
    return !!t && Date.now() - t < SEVEN_DAYS;
  } catch {
    return false;
  }
}

export function clearIntroFlag() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

export default function Intro({ env, onDone }) {
  const root = useRef(null);
  const line = useRef(null);
  const logo = useRef(null);
  const dev = useRef(null);
  const tlRef = useRef(null);
  const done = useRef(false);
  const [pct, setPct] = useState(0);
  const [short] = useState(() => env.reduced || introSeenRecently());

  const finish = () => {
    if (done.current) return;
    done.current = true;
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch {}
    onDone();
  };

  useEffect(() => {
    let cancelled = false;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, onComplete: finish });
      tlRef.current = tl;
      gsap.set(logo.current, { opacity: 0 });

      if (short) {
        // Returning visitor / reduced motion: quick logo fade
        tl.to(logo.current, { opacity: 1, duration: 0.25 })
          .to(dev.current, { color: '#C8FF3D', duration: 0.2 }, '<')
          .to(root.current, { opacity: 0, duration: 0.35 }, '+=0.15');
      } else {
        tl.fromTo(line.current, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power4.out' })
          .fromTo(logo.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power4.out' }, '-=0.3')
          .fromTo(logo.current, { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 1.4, ease: 'power2.inOut' }, '<')
          .to(dev.current, { color: '#C8FF3D', duration: 0.8 }, '<+=0.4')
          .to(logo.current, { scale: env.mobile ? 1.08 : 1.5, duration: 0.9, ease: 'expo.in' }, '+=0.5')
          .to(root.current, { opacity: 0, duration: 0.5 }, '-=0.35');
      }

      // Real progress: fonts + page load
      const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
      const loaded =
        document.readyState === 'complete'
          ? Promise.resolve()
          : new Promise((r) => window.addEventListener('load', r, { once: true }));

      const o = { v: 0 };
      const bump = (to) =>
        gsap.to(o, { v: to, duration: 0.5, onUpdate: () => setPct(Math.round(o.v)) });
      let n = 0;
      fonts.then(() => bump((n += 50)));
      loaded.then(() => bump((n += 50)));

      Promise.race([Promise.all([fonts, loaded]), new Promise((r) => setTimeout(r, 4000))]).then(() => {
        if (cancelled) return;
        bump(100);
        tl.play();
      });
    }, root);

    return () => {
      cancelled = true;
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skip = () => {
    if (done.current) return;
    tlRef.current?.kill();
    gsap.to(logo.current, { scale: env.mobile ? 1.05 : 1.25, opacity: 1, duration: 0.7, ease: 'expo.in' });
    gsap.to(root.current, { opacity: 0, duration: 0.7, ease: 'power2.in', onComplete: finish });
  };

  useEffect(() => {
    if (short) return;
    const onKey = (e) => e.key === 'Escape' && skip();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [short]);

  return (
    <div className="intro" ref={root} role="dialog" aria-label="Loading Khalid.dev">
      <div className="intro__line" ref={line} />
      <div className="intro__logo" ref={logo} aria-hidden="true">
        <span>KHALID</span>
        <span className="intro__dev" ref={dev}>.DEV</span>
      </div>
      {!short && (
        <div className="intro__count" aria-hidden="true">
          {String(pct).padStart(3, '0')}%
        </div>
      )}
      {!short && (
        <button className="intro__skip" onClick={skip}>
          Skip <span aria-hidden="true">→</span>
        </button>
      )}
    </div>
  );
}