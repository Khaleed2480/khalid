import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { featured as f } from '../data/content';
import { Shot, isUrl, pad } from './ProjectBits';
import '../styles/finora.css';

gsap.registerPlugin(ScrollTrigger);

export default function Finora({ env }) {
  const root = useRef(null);
  const gallery = Array.isArray(f.gallery) ? f.gallery.filter(Boolean) : [];

  useEffect(() => {
    if (env.reduced) return; // everything is visible by default
    const ctx = gsap.context(() => {
      gsap.fromTo('.fin__mask > span', { yPercent: 110 }, {
        yPercent: 0, duration: 1.1, ease: 'power4.out',
        scrollTrigger: { trigger: '.fin__title', start: 'top 85%', once: true },
      });
      gsap.fromTo('.fin__shot .frame', { clipPath: 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: '.fin__shot', start: 'top 85%', once: true },
      });
      gsap.utils.toArray('.fin .fr').forEach((n) => {
        gsap.fromTo(n, { opacity: 0, y: 24 }, {
          opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform',
          scrollTrigger: { trigger: n, start: 'top 90%', once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [env.reduced]);

  return (
    <section
      id="finora"
      className="fin"
      ref={root}
      aria-label={`Featured project: ${f.name}`}
      style={{ '--tint': f.tint, '--accent': f.accent }}
    >
      <p className="label">Featured project / Latest work</p>

      <div className="fin__top">
        <div className="fin__text">
          <p className="label fin__cat fr">{f.category}</p>
          <h2 className="fin__title" aria-label={f.name}>
            <span className="fin__mask" aria-hidden="true"><span>{f.name}</span></span>
          </h2>
          <div className="fin__sum fr">
            {f.summary.map((t, i) => <p key={i}>{t}</p>)}
          </div>
          <div className="fin__cta fr">
            {isUrl(f.live) ? (
              <a className="btn" href={f.live} target="_blank" rel="noopener noreferrer">
                Live demo <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="fin__todo">Live demo [TO ADD]</span>
            )}
            {isUrl(f.github) && (
              <a className="link-arrow" href={f.github} target="_blank" rel="noopener noreferrer">
                GitHub <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>

        <div className="fin__shot">
          <div className="frame frame--one">
            <div className="frame__bar" aria-hidden="true"><i /><i /><i /></div>
            <Shot src={f.image} label={`${f.name} / add one image`} alt={`${f.name} application screenshot`} />
          </div>
        </div>
      </div>

      {gallery.length > 0 && (
        <div className="fin__gallery fr">
          {gallery.map((src, i) => (
            <img key={src} src={src} alt={`${f.name} screenshot ${i + 2}`} loading="lazy" decoding="async" />
          ))}
        </div>
      )}

      <div className="fin__sub fr">
        <p className="label">Key features</p>
        <h3>What it does.</h3>
      </div>
      <ol className="fin__feats">
        {f.features.map((t, i) => (
          <li className="fin__feat fr" key={t}>
            <b>{pad(i + 1)}</b>
            <span>{t}</span>
          </li>
        ))}
      </ol>

      <div className="fin__info">
        <div className="fr">
          <h3 className="label">Technologies</h3>
          <ul className="p-tags">
            {f.stack.map((s) => <li className="tag" key={s}>{s}</li>)}
          </ul>
        </div>
        <div className="fr">
          <h3 className="label">Development tools</h3>
          <ul className="fin__tools">
            {f.tools.map((t) => (
              <li key={t.name}>
                {t.name}
                {t.note && <small>{t.note}</small>}
              </li>
            ))}
          </ul>
        </div>
        <div className="fr">
          <h3 className="label">My role</h3>
          <p>{f.role}</p>
          <p>{f.roleText}</p>
        </div>
        <div className="fr">
          <h3 className="label">What I learned</h3>
          <p>{f.learned}</p>
        </div>
      </div>
    </section>
  );
}