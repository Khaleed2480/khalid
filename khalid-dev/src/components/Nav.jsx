import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { sections, site, socials } from '../data/content';

export default function Nav({ active, onNavigate, env }) {
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState('');
  const btn = useRef(null);
  const overlay = useRef(null);
  const wasOpen = useRef(false);
  const k = env.reduced ? 0.01 : 1; // time multiplier for reduced motion

  // Live local time
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: site.timezone });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  // Open / close animation + page inert state
  useEffect(() => {
    const o = overlay.current;
    const main = document.getElementById('main');

    if (open) {
      wasOpen.current = true;
      main?.setAttribute('inert', '');
      gsap.killTweensOf(o);
      gsap.set(o, { visibility: 'visible' });
      const lines = o.querySelectorAll('.menu__line');
      const fades = o.querySelectorAll('.menu__fade');
      gsap
        .timeline()
        .fromTo(o, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7 * k, ease: 'expo.inOut' })
        .fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 0.8 * k, stagger: 0.07 * k, ease: 'power4.out' }, '-=0.3')
        .fromTo(fades, { opacity: 0 }, { opacity: 1, duration: 0.5 * k, stagger: 0.05 * k }, '-=0.5');
      o.querySelector('a')?.focus();
    } else if (wasOpen.current) {
      wasOpen.current = false;
      main?.removeAttribute('inert');
      gsap.killTweensOf(o);
      gsap.to(o, {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.5 * k,
        ease: 'expo.inOut',
        onComplete: () => gsap.set(o, { visibility: 'hidden' }),
      });
    }
  }, [open, k]);

  // Esc to close + focus trap
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = [btn.current, ...overlay.current.querySelectorAll('a')];
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    onNavigate(id);
  };

  const isLink = (u) => u && !u.startsWith('[');

  return (
    <>
      <header className="header">
        <a className="logo" href="#home" onClick={(e) => go(e, 'home')} aria-label="Khalid.dev, go to top">
          KHALID.DEV<i>.</i>
        </a>
        <button
          ref={btn}
          className="burger"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </header>

      <nav id="menu" ref={overlay} className="menu" role="dialog" aria-modal="true" aria-label="Main menu">
        <ul className="menu__list">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => go(e, s.id)}
                aria-current={active === s.id ? 'true' : undefined}
              >
                <span className="menu__num menu__fade">{String(i + 1).padStart(2, '0')}</span>
                <span className="menu__mask">
                  <span className="menu__line">{s.label}</span>
                </span>
                <span className="menu__hint">{s.hint}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot menu__fade">
          <div className="menu__socials">
            {socials.map((s) =>
              isLink(s.url) ? (
                <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
              ) : (
                <span key={s.label} style={{ padding: '8px 0' }}>{s.label} [TO ADD]</span>
              )
            )}
          </div>
          <div>{site.location} / {time}</div>
        </div>
      </nav>
    </>
  );
}