import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { timeline } from '../data/content';
import '../styles/experience.css';

gsap.registerPlugin(ScrollTrigger);

export default function Experience({ env }) {
  const root = useRef(null);
  const tl = useRef(null);
  const rail = useRef(null);
  const items = timeline.filter((t) => t && t.title);

  useEffect(() => {
    const el = root.current;
    const dots = [...el.querySelectorAll('.tl__dot')];
    if (!dots.length) return;

    // Stretch the line from the first dot to the last dot
    const measure = () => {
      const base = tl.current.getBoundingClientRect().top;
      const y = (d) => {
        const r = d.getBoundingClientRect();
        return r.top - base + r.height / 2;
      };
      const a = y(dots[0]);
      const b = y(dots[dots.length - 1]);
      rail.current.style.top = `${a}px`;
      rail.current.style.height = `${Math.max(0, b - a)}px`;
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);

    // Reduced motion: show everything, no movement
    if (env.reduced) {
      el.querySelectorAll('.tl__item').forEach((li) => li.classList.add('is-on'));
      gsap.set('.tl__fill', { scaleY: 1 });
      return () => ScrollTrigger.removeEventListener('refreshInit', measure);
    }

    const ctx = gsap.context(() => {
      // The lime line grows exactly as fast as you scroll
      gsap.fromTo(
        '.tl__fill',
        { scaleY: 0 },
        {
          scaleY: 1, ease: 'none',
          scrollTrigger: { trigger: rail.current, start: 'top 60%', end: 'bottom 60%', scrub: 0.6 },
        }
      );

      el.querySelectorAll('.tl__item').forEach((li, i) => {
        const dot = li.querySelector('.tl__dot');
        const card = li.querySelector('.tl__card');
        const fromX = env.mobile ? 0 : i % 2 === 0 ? -40 : 40; // each side slides in from its own side

        ScrollTrigger.create({
          trigger: dot, start: 'top 65%', once: true,
          onEnter: () => li.classList.add('is-on'),
        });

        gsap.fromTo(
          card,
          { opacity: 0, x: fromX, y: env.mobile ? 24 : 0 },
          {
            opacity: 1, x: 0, y: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform',
            scrollTrigger: { trigger: dot, start: 'top 65%', once: true },
          }
        );
      });
    }, root);

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', measure);
      ctx.revert();
    };
  }, [env.reduced, env.mobile]);

  return (
    <section id="experience" className="exp" ref={root} aria-label="Experience">
      <p className="label">05 / Experience</p>
      <h2 className="exp__title">My journey<span>.</span></h2>

      <div className="tl" ref={tl}>
        <div className="tl__rail" ref={rail} aria-hidden="true">
          <span className="tl__fill" />
        </div>

        <ol className="tl__list">
          {items.map((t, i) => {
            const now = i === items.length - 1 && /now/i.test(t.year || '');
            return (
              <li key={i} className={`tl__item${now ? ' tl__item--now' : ''}`}>
                <span className="tl__dot" aria-hidden="true" />
                <div className="tl__card">
                  {t.year && <p className="label">{t.year}</p>}
                  <h3 className="tl__t">{t.title}</h3>
                  {t.text && <p className="tl__x">{t.text}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}