import { lazy, Suspense, useEffect, useRef } from 'react';
import gsap from 'gsap';
import RotatingText from './RotatingText';
import { site, roles } from '../data/content';

const Monolith = lazy(() => import('./Monolith'));

export default function Hero({ ready, env, onNavigate }) {
  const root = useRef(null);

  useEffect(() => {
    if (!ready) return;
    const el = root.current;

    // Remove the CSS "waiting" state, then animate FROM hidden TO normal.
    // If anything fails, the text simply stays visible.
    el.classList.remove('hero--wait');

    if (env.reduced) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power4.out' } })
        .fromTo('.hero__canvas', { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 1.4, clearProps: 'all' }, 0)
        .fromTo('.h-mask > span', { yPercent: 110 }, { yPercent: 0, duration: 1.1, clearProps: 'all' }, 0.1)
        .fromTo('.hero__dot', { opacity: 0, scale: 0.2, y: -20 }, { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'back.out(3)', clearProps: 'all' }, 0.8)
        .fromTo('.h-fade', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, clearProps: 'all' }, 0.5);
    }, root);

    return () => ctx.revert();
  }, [ready, env.reduced]);

  const goProjects = (e) => {
    e.preventDefault();
    onNavigate('projects');
  };
  const goContact = (e) => {
    e.preventDefault();
    onNavigate('contact');
  };

  return (
    <section id="home" className="hero hero--wait" ref={root} aria-label="Introduction">
      <div className="hero__canvas">
        {env.webgl ? (
          <Suspense fallback={<div className="monolith-fallback" />}>
            <Monolith mobile={env.mobile} reduced={env.reduced} />
          </Suspense>
        ) : (
          <div className="monolith-fallback" aria-hidden="true" />
        )}
      </div>

      <div className="hero__inner">
        <p className="label h-fade hero__label">01 / Home</p>

        <h1 className="hero__name">
          <span className="h-mask">
            <span>
              {site.name}
              <span className="hero__dot">.</span>
            </span>
          </span>
        </h1>

        <div className="h-fade">
          <RotatingText words={roles} reduced={env.reduced} />
        </div>

        <p className="hero__copy h-fade">{site.intro}</p>

        <div className="hero__cta h-fade">
          <a href="#projects" className="btn" onClick={goProjects}>View Projects</a>
          <a href="#contact" className="link-arrow" onClick={goContact}>
            Get in touch <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <p className="label hero__scroll h-fade" aria-hidden="true">↓ Scroll</p>
      <p className="label hero__coords h-fade" aria-hidden="true">{site.coords}</p>
    </section>
  );
}