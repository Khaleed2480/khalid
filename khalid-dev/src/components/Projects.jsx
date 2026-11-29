import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '../data/content';
import { Devices, Facts, Links, pad } from './ProjectBits';
import ProjectDetail from './ProjectDetail';

gsap.registerPlugin(ScrollTrigger);

export default function Projects({ env, scrollToY }) {
  const root = useRef(null);
  const stage = useRef(null);
  const stRef = useRef(null);
  const durRef = useRef(1);
  const idxRef = useRef(0);
  const pushed = useRef(false);
  const openRef = useRef(null);
  const opener = useRef(null);

  const [idx, setIdx] = useState(0);
  const [openId, setOpenId] = useState(null);

  const n = projects.length;
  const pinned = !env.compact && !env.reduced;

  /* ---------- Section opener reveal ---------- */
  useEffect(() => {
    if (env.reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.p-open > *',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power4.out',
          scrollTrigger: { trigger: '.p-open', start: 'top 75%', once: true } }
      );
    }, root);
    return () => ctx.revert();
  }, [env.reduced]);

  /* ---------- Desktop: pinned chapters ---------- */
  useEffect(() => {
    if (!pinned) return;
    const st = stage.current;
    let move;

    const ctx = gsap.context(() => {
      const chaps = gsap.utils.toArray('.p-chap');
      const bg = st.querySelector('.p-bg');
      const frames = (c) => c.querySelectorAll('.frame');
      const rvs = (c) => c.querySelectorAll('.p-rv');

      gsap.set(chaps.slice(1), { autoAlpha: 0 });
      gsap.set(bg, { backgroundColor: projects[0].tint });

      // First chapter reveals once when the stage arrives
      gsap.fromTo(rvs(chaps[0]), { opacity: 0, y: 40 }, {
        opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power4.out', clearProps: 'all',
        scrollTrigger: { trigger: st, start: 'top 70%', once: true },
      });
      gsap.fromTo(frames(chaps[0]), { clipPath: 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, stagger: 0.12, ease: 'power4.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: st, start: 'top 70%', once: true },
      });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: st, start: 'top top', end: `+=${(n - 1) * 120}%`,
          pin: true, scrub: 0.6, anticipatePin: 1,
          onUpdate: () => {
            const i = Math.max(0, Math.min(n - 1, Math.round((tl.time() + 0.85) / 2)));
            if (i !== idxRef.current) {
              idxRef.current = i;
              setIdx(i);
            }
          },
        },
      });

      for (let i = 1; i < n; i++) {
        const at = i * 2 - 1.5;
        tl.to(chaps[i - 1], { autoAlpha: 0, y: -60, duration: 0.8, ease: 'power2.in' }, at)
          .to(bg, { backgroundColor: projects[i].tint, duration: 0.8 }, at)
          .fromTo(chaps[i], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' }, at + 0.5)
          .fromTo(frames(chaps[i]), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, stagger: 0.1, ease: 'power2.out' }, at + 0.55)
          .fromTo(rvs(chaps[i]), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' }, at + 0.7)
          .fromTo(chaps[i].querySelector('.p-big'), { xPercent: 12 }, { xPercent: 0, duration: 1.2, ease: 'power2.out' }, at + 0.3);
      }

      stRef.current = tl.scrollTrigger;
      durRef.current = tl.duration();

      // Cursor tilt on the devices (mouse only)
      if (env.fine) {
        const devs = gsap.utils.toArray('.p-devices');
        gsap.set(devs, { transformPerspective: 1100 });
        const rx = devs.map((d) => gsap.quickTo(d, 'rotationX', { duration: 0.7, ease: 'power3.out' }));
        const ry = devs.map((d) => gsap.quickTo(d, 'rotationY', { duration: 0.7, ease: 'power3.out' }));
        move = (e) => {
          const r = st.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * 2 - 1;
          const y = ((e.clientY - r.top) / r.height) * 2 - 1;
          rx.forEach((f) => f(-y * 6));
          ry.forEach((f) => f(x * 6));
        };
        st.addEventListener('pointermove', move);
      }
    }, root);

    return () => {
      if (move) st.removeEventListener('pointermove', move);
      ctx.revert();
      stRef.current = null;
      idxRef.current = 0;
      setIdx(0);
    };
  }, [pinned, n, env.fine]);

  /* ---------- Mobile / reduced: stacked cards ---------- */
  useEffect(() => {
    if (pinned || env.reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.p-chap').forEach((c) => {
        gsap.fromTo(c.querySelectorAll('.p-rv'), { opacity: 0, y: 30 }, {
          opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out',
          scrollTrigger: { trigger: c, start: 'top 80%', once: true },
        });
        gsap.fromTo(c.querySelectorAll('.frame'), { clipPath: 'inset(100% 0% 0% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: 1, stagger: 0.1, ease: 'power4.out', clearProps: 'clipPath',
          scrollTrigger: { trigger: c, start: 'top 80%', once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [pinned, env.reduced]);

  /* ---------- Jump to a chapter from the dots ---------- */
  const goTo = (i) => {
    const st = stRef.current;
    if (!st) return;
    const dur = durRef.current;
    const t = i === 0 ? 0 : Math.min(2 * i - 0.1, dur);
    scrollToY(st.start + (t / dur) * (st.end - st.start));
  };

  /* ---------- Detail layer + URL hash ---------- */
  openRef.current = openId;

  const openProject = (id) => {
    opener.current = document.activeElement;
    history.pushState(null, '', `#${id}`);
    pushed.current = true;
    setOpenId(id);
  };

  const closeProject = () => {
    if (pushed.current) {
      pushed.current = false;
      history.back(); // popstate below clears openId
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      setOpenId(null);
    }
  };

  const nextProject = () => {
    const i = projects.findIndex((p) => p.id === openRef.current);
    const nx = projects[(i + 1) % n];
    history.replaceState(null, '', `#${nx.id}`);
    setOpenId(nx.id);
  };

  useEffect(() => {
    const sync = () => {
      const id = location.hash.slice(1);
      setOpenId(projects.some((p) => p.id === id) ? id : null);
    };
    const onNav = () => openRef.current && closeProject();
    sync(); // open directly if someone shares a #lsync style link
    window.addEventListener('popstate', sync);
    window.addEventListener('khalid:navigate', onNav);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('khalid:navigate', onNav);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Freeze the page behind the layer, and give focus back on close
  useEffect(() => {
    const main = document.getElementById('main');
    if (openId) {
      main?.setAttribute('inert', '');
      return () => main?.removeAttribute('inert');
    }
    opener.current?.focus?.();
    opener.current = null;
  }, [openId === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const openIndex = projects.findIndex((p) => p.id === openId);
  const current = openIndex >= 0 ? projects[openIndex] : null;

  return (
    <section id="projects" className={`projects ${pinned ? 'p--pinned' : 'p--stack'}`} ref={root} aria-label="Projects">
      <div className="p-open">
        <p className="label">03 / Projects</p>
        <h2 className="p-open__title">
          Selected Work<sup aria-label={`${n} projects`}>({pad(n)})</sup>
        </h2>
        <p className="p-open__line">Four products. Four identities.</p>
      </div>

      <div className="p-stage" ref={stage}>
        <div className="p-bg" aria-hidden="true" />

        {pinned && (
          <div className="p-track">
            <p className="p-count" aria-live="polite">
              <b>{pad(idx + 1)}</b> / {pad(n)}
            </p>
            <div className="p-dots">
              {projects.map((p, i) => (
                <button
                  key={p.id}
                  className="p-dot"
                  aria-label={`Go to project ${i + 1}: ${p.name}`}
                  aria-current={idx === i ? 'true' : undefined}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
          </div>
        )}

        {projects.map((p, i) => (
          <article className="p-chap" key={p.id} aria-label={p.name} style={{ '--tint': p.tint, '--accent': p.accent }}>
            <span className="p-big" aria-hidden="true">{pad(i + 1)}</span>
            <div className="p-chap__in">
              <div className="p-click" onClick={() => openProject(p.id)}>
                <Devices project={p} />
              </div>

              <div className="p-meta">
                <div>
                  <p className="label p-rv">{pad(i + 1)} / {pad(n)}</p>
                  <h3 className="p-title p-rv">{p.name}</h3>
                  <p className="p-sum p-rv">{p.summary}</p>
                </div>
                <div className="p-rv">
                  <Facts project={p} />
                  <div className="p-links">
                    <Links project={p} />
                    <button className="p-case" onClick={() => openProject(p.id)}>
                      View case study <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {current &&
        createPortal(
          <ProjectDetail
            project={current}
            index={openIndex}
            total={n}
            next={projects[(openIndex + 1) % n]}
            onClose={closeProject}
            onNext={nextProject}
            env={env}
          />,
          document.body
        )}
    </section>
  );
}