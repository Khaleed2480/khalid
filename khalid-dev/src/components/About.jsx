import { Fragment, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { about } from '../data/content';

gsap.registerPlugin(ScrollTrigger);

// Turns "Learning [building] it" into words, marking the [bracketed] ones as lime
function parseHeadline(str) {
  const parts = str.split(/(\[[^\]]+\])/g).filter(Boolean);
  const words = [];
  parts.forEach((p) => {
    const lime = p.startsWith('[') && p.endsWith(']');
    const text = lime ? p.slice(1, -1) : p;
    text.split(/\s+/).filter(Boolean).forEach((w) => words.push({ w, lime }));
  });
  return words;
}

export default function About({ env }) {
  const root = useRef(null);
  const [open, setOpen] = useState(null);
  const words = parseHeadline(about.headline);
  const plain = about.headline.replace(/[[\]]/g, '');

  useEffect(() => {
    const el = root.current;
    if (env.reduced) {
      el.classList.add('is-in');
      return;
    }
    const ctx = gsap.context(() => {
      gsap.set('.about .fr', { opacity: 0, y: 24 });

      gsap.fromTo(
        '.wm__in',
        { yPercent: 110 },
        {
          yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.06,
          scrollTrigger: { trigger: '.about__headline', start: 'top 85%', once: true, onEnter: () => el.classList.add('is-in') },
        }
      );

      ScrollTrigger.batch('.about .fr', {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', overwrite: true }),
      });

      gsap.to('.about__k', {
        y: -60, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    }, root);
    return () => ctx.revert();
  }, [env.reduced]);

  const glow = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <section id="about" className="about" ref={root} aria-label="About">
      <span className="about__k" aria-hidden="true">K</span>

      <p className="label">02 / About</p>
      <h2 className="about__headline" aria-label={plain}>
        {words.map((x, i) => (
          <Fragment key={i}>
            <span className="wm" aria-hidden="true">
              <span className={`wm__in${x.lime ? ' is-lime' : ''}`}>{x.w}</span>
            </span>{' '}
          </Fragment>
        ))}
      </h2>

      <div className="about__grid">
        <ul className="about__cards pcs">
          {about.principles.map((p, i) => (
            <li key={p.title} className="fr">
              <button
                className="pc"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? null : i)}
                onPointerMove={glow}
              >
                <span className="pc__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="pc__title">{p.title}</span>
                <span className="pc__plus" aria-hidden="true">+</span>
                <span className="pc__body">
                  <span className="pc__text"><span>{p.text}</span></span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="about__story">
          {about.story.map((t, i) => (
            <p key={i} className="fr">{t}</p>
          ))}

          <div className="path fr">
            <p className="label">The path</p>
            <ol>
              {about.path.map((s, i) => (
                <li key={s}>
                  <span className="chip">{s}</span>
                  {i < about.path.length - 1 && <i aria-hidden="true">→</i>}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}