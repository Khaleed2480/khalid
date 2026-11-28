import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { skills, tools } from '../data/content';
import '../styles/skills.css';

gsap.registerPlugin(ScrollTrigger);

const CIRC = 339.292; // circumference of the ring (r = 54)

// Node positions in % of the constellation box: [x, y]
const POS = {
  HTML: [14, 21],
  CSS: [38, 14],
  Bootstrap: [64, 21],
  JavaScript: [40, 52],
  React: [18, 75],
  'Next.js': [62, 79],
  Git: [80, 46],
  GitHub: [88, 76],
};

// Which technologies are connected by a line
const LINKS = [
  ['HTML', 'CSS'],
  ['CSS', 'Bootstrap'],
  ['HTML', 'JavaScript'],
  ['CSS', 'JavaScript'],
  ['JavaScript', 'React'],
  ['React', 'Next.js'],
  ['JavaScript', 'Git'],
  ['Git', 'GitHub'],
];

const val = (s) => Math.max(0, Math.min(100, Number(s.value) || 0));
const around = (i, n) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return [50 + Math.cos(a) * 36, 50 + Math.sin(a) * 36];
};

export default function Skills({ env }) {
  const root = useRef(null);
  const ring = useRef(null);
  const num = useRef(null);
  const btns = useRef([]);
  const counter = useRef({ v: 0 });

  const [sel, setSel] = useState(() => {
    const i = skills.findIndex((s) => s.name === 'JavaScript');
    return i < 0 ? 0 : i;
  });
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(true);

  const pts = useMemo(() => skills.map((s, i) => POS[s.name] || around(i, skills.length)), []);
  const links = useMemo(
    () =>
      LINKS.map(([a, b]) => [skills.findIndex((s) => s.name === a), skills.findIndex((s) => s.name === b)]).filter(
        ([a, b]) => a >= 0 && b >= 0
      ),
    []
  );
  const shownTools = tools.filter((t) => t && !t.startsWith('['));

  /* ---------- Entrance + pause floating when off screen ---------- */
  useEffect(() => {
    const el = root.current;
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting), { rootMargin: '120px' });
    io.observe(el);

    if (env.reduced) {
      setInView(true);
      return () => io.disconnect();
    }

    const ctx = gsap.context(() => {
      const trig = {
        trigger: env.mobile ? '.sk-chips' : '.sk-stage',
        start: 'top 80%',
        once: true,
        onEnter: () => setInView(true),
      };
      if (env.mobile) {
        gsap.fromTo('.sk-chip', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out', scrollTrigger: trig });
      } else {
        gsap
          .timeline({ scrollTrigger: trig })
          .fromTo('.sk-line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, stagger: 0.06, ease: 'power2.out' })
          .fromTo('.sk-pop', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, stagger: 0.07, ease: 'back.out(2)' }, '-=0.3');
      }
      if (shownTools.length) {
        gsap.fromTo('.sk-tool', { opacity: 0, y: 12 }, {
          opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out',
          scrollTrigger: { trigger: '.sk-tools', start: 'top 90%', once: true },
        });
      }
    }, root);

    return () => {
      io.disconnect();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [env.reduced, env.mobile]);

  /* ---------- Ring + counter animate whenever the selection changes ---------- */
  useEffect(() => {
    if (!inView) return;
    const target = val(skills[sel]);
    const c = counter.current;
    const paint = (v) => {
      if (ring.current) ring.current.style.strokeDashoffset = String(CIRC * (1 - v / 100));
      if (num.current) num.current.textContent = String(Math.round(v));
    };
    gsap.killTweensOf(c);
    if (env.reduced) {
      paint(target);
      return;
    }
    c.v = 0;
    paint(0);
    gsap.to(c, { v: target, duration: 0.9, ease: 'power3.out', onUpdate: () => paint(c.v) });
    return () => gsap.killTweensOf(c);
  }, [sel, inView, env.reduced]);

  const onKey = (e, i) => {
    const n = skills.length;
    let to = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (i + 1) % n;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (i - 1 + n) % n;
    if (to === null) return;
    e.preventDefault();
    btns.current[to]?.focus(); // focusing also selects it
  };

  const cur = skills[sel];

  const readout = (
    <aside className="sk-read" aria-label="Selected skill">
      <p className="label">Proficiency</p>
      <div className="sk-read__ring" aria-hidden="true">
        <svg viewBox="0 0 140 140">
          <circle className="sk-ring-bg" cx="70" cy="70" r="54" />
          <circle ref={ring} className="sk-ring-fg" cx="70" cy="70" r="54" transform="rotate(-90 70 70)" />
        </svg>
        <div className="sk-read__num">
          <span>
            <span ref={num}>0</span>
            <small>%</small>
          </span>
        </div>
      </div>
      <h3 className="sk-read__name">{cur.name}</h3>
      <p className="sk-read__note">My own estimate, and still growing.</p>
      <p className="sr-only" aria-live="polite">{cur.name}, {val(cur)} percent</p>
    </aside>
  );

  const stage = (
    <div className="sk-stage" role="group" aria-label="Skills constellation">
      <svg className="sk-lines" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
        {links.map(([a, b]) => (
          <line
            key={`${a}-${b}`}
            className={`sk-line${a === sel || b === sel ? ' is-on' : ''}`}
            x1={pts[a][0] * 10} y1={pts[a][1] * 5.6}
            x2={pts[b][0] * 10} y2={pts[b][1] * 5.6}
            pathLength="1"
          />
        ))}
      </svg>

      {skills.map((s, i) => (
        <button
          key={s.name}
          ref={(el) => (btns.current[i] = el)}
          className={`sk-node${sel === i ? ' is-sel' : ''}`}
          style={{
            '--x': `${pts[i][0]}%`,
            '--y': `${pts[i][1]}%`,
            '--d': `${40 + val(s) * 0.4}px`,
            '--delay': `${-i * 0.7}s`,
          }}
          aria-label={`${s.name}, ${val(s)} percent`}
          aria-pressed={sel === i}
          onClick={() => setSel(i)}
          onFocus={() => setSel(i)}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setSel(i)}
          onKeyDown={(e) => onKey(e, i)}
        >
          <span className="sk-pop">
            <span className="sk-float">
              <span className="sk-circle" />
              <span className="sk-name">{s.name}</span>
            </span>
          </span>
        </button>
      ))}
    </div>
  );

  const chips = (
    <div className="sk-chips">
      {skills.map((s, i) => (
        <button key={s.name} className="sk-chip" aria-pressed={sel === i} onClick={() => setSel(i)}>
          {s.name}
        </button>
      ))}
    </div>
  );

  return (
    <section id="skills" className={`skills${paused ? ' sk-paused' : ''}`} ref={root} aria-label="Skills and tools">
      <p className="label">04 / Skills &amp; Tools</p>
      <h2 className="sk-title">Things I build with.</h2>

      <div className="sk-wrap">
        {env.mobile ? (
          <>
            {readout}
            {chips}
          </>
        ) : (
          <>
            {stage}
            {readout}
          </>
        )}
      </div>

      {shownTools.length > 0 && (
        <div className="sk-tools">
          <p className="label">Tools</p>
          <ul>
            {shownTools.map((t) => (
              <li key={t}><span className="sk-tool">{t}</span></li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}