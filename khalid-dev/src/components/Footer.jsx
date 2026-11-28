import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { sections, socials, site } from '../data/content';
import '../styles/contact.css';

gsap.registerPlugin(ScrollTrigger);

const isUrl = (u) => /^https?:\/\//.test(u || '');

export default function Footer({ env, onNavigate, onReplay }) {
  const root = useRef(null);

  // The big faded wordmark gets slightly brighter as you reach the bottom
  useEffect(() => {
    if (env.reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.ft__big', { opacity: 0.04 }, {
        opacity: 0.12, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, [env.reduced]);

  return (
    <footer className="ft" ref={root}>
      <div className="ft__row">
        <p className="ft__brand">
          {site.brand}
          <span className="beat" aria-hidden="true" />
        </p>

        <nav className="ft__nav" aria-label="Footer">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); onNavigate(s.id); }}>
              {s.label}
            </a>
          ))}
        </nav>

        <div className="ft__soc">
          {socials.map((s) =>
            isUrl(s.url) ? (
              <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
            ) : (
              <span key={s.label}>{s.label} [TO ADD]</span>
            )
          )}
        </div>
      </div>

      <div className="ft__bottom">
        <p className="label">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <button className="ft__replay" onClick={onReplay}>Replay intro ↺</button>
      </div>

      <p className="ft__big" aria-hidden="true">{site.brand}</p>
    </footer>
  );
}