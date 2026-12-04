import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { useEnv } from './hooks/useEnv';
import { sections } from './data/content';
import Intro, { clearIntroFlag } from './components/Intro';
import Nav from './components/Nav';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Finora from './components/Finora';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const env = useEnv();
  const [introDone, setIntroDone] = useState(false);
  const [active, setActive] = useState('home');
  const lenis = useRef(null);

  // Smooth scroll: desktop with a mouse, motion allowed. Native scroll elsewhere.
  useEffect(() => {
    if (env.reduced || !env.fine) return;
    const l = new Lenis({ lerp: 0.1 });
    lenis.current = l;
    l.on('scroll', ScrollTrigger.update);
    const tick = (t) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis.current = null;
    };
  }, [env.reduced, env.fine]);

  // Lock scroll during the intro, then recalculate positions
  useEffect(() => {
    document.documentElement.style.overflow = introDone ? '' : 'hidden';
    if (introDone) {
      lenis.current?.start();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    } else {
      lenis.current?.stop();
    }
  }, [introDone, env.reduced, env.fine]);

  // Recalculate once fonts are in (they change text sizes)
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  // Track the active section for the menu
  useEffect(() => {
    const triggers = sections.map((s) =>
      ScrollTrigger.create({
        trigger: `#${s.id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setActive(s.id),
      })
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  const navigate = useCallback(
    (id) => {
      window.dispatchEvent(new Event('khalid:navigate')); // closes any open project layer
      const el = document.getElementById(id);
      if (!el) return;
      if (lenis.current) lenis.current.scrollTo(el, { duration: 1.2 });
      else el.scrollIntoView({ behavior: env.reduced ? 'auto' : 'smooth' });
    },
    [env.reduced]
  );

  const scrollToY = useCallback(
    (y) => {
      if (lenis.current) lenis.current.scrollTo(y, { duration: 1.2 });
      else window.scrollTo({ top: y, behavior: env.reduced ? 'auto' : 'smooth' });
    },
    [env.reduced]
  );

  // Footer "Replay intro": clear the saved flag, jump to top, play the full intro
  const replay = useCallback(() => {
    clearIntroFlag();
    if (lenis.current) lenis.current.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    setIntroDone(false);
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      {!introDone && <Intro env={env} onDone={() => setIntroDone(true)} />}

      <Nav active={active} onNavigate={navigate} env={env} />

      <main id="main" tabIndex={-1}>
        <Hero ready={introDone} env={env} onNavigate={navigate} />
        <About env={env} />
        <Finora env={env} />
        <Projects env={env} scrollToY={scrollToY} />
        <Skills env={env} />
        <Experience env={env} />
        <Contact env={env} />
        <Footer env={env} onNavigate={navigate} onReplay={replay} />
      </main>
    </>
  );
}