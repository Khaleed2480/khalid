import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { Devices, Facts, Links, pad } from './ProjectBits';

export default function ProjectDetail({ project, index, total, next, onClose, onNext, env }) {
  const layer = useRef(null);
  const first = useRef(true);
  const closing = useRef(false);
  const touchY = useRef(-1);

  // Slide the layer up when it opens
  useLayoutEffect(() => {
    const el = layer.current;
    if (env.reduced) gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    else
      gsap.fromTo(
        el,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.inOut', clearProps: 'clipPath' }
      );
    el.focus();
    return () => gsap.killTweensOf(el);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reveal content whenever the project changes
  useEffect(() => {
    const el = layer.current;
    el.scrollTop = 0;
    if (env.reduced) {
      first.current = false;
      return;
    }
    const tw = gsap.fromTo(
      el.querySelectorAll('.d-rv'),
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power4.out', delay: first.current ? 0.45 : 0.1, clearProps: 'all' }
    );
    first.current = false;
    return () => tw.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (env.reduced) return onClose();
    gsap.fromTo(
      layer.current,
      { clipPath: 'inset(0% 0% 0% 0%)' },
      { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.7, ease: 'expo.inOut', onComplete: onClose }
    );
  };

  // Esc to close + keep Tab inside the layer
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab') return;
      const f = [...layer.current.querySelectorAll('a[href], button')];
      if (!f.length) return;
      const a = f[0];
      const z = f[f.length - 1];
      const cur = document.activeElement;
      if (e.shiftKey && (cur === a || cur === layer.current)) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && cur === z) {
        e.preventDefault();
        a.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gallery = Array.isArray(project.gallery) ? project.gallery.filter(Boolean) : [];

  return (
    <div
      className="detail"
      ref={layer}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} project details`}
      tabIndex={-1}
      data-lenis-prevent="true"
      style={{ '--tint': project.tint, '--accent': project.accent }}
      onTouchStart={(e) => (touchY.current = layer.current.scrollTop === 0 ? e.touches[0].clientY : -1)}
      onTouchEnd={(e) => {
        if (touchY.current >= 0 && e.changedTouches[0].clientY - touchY.current > 140) close();
      }}
    >
      <button className="detail__close" onClick={close}>Close ✕</button>

      <div className="detail__in">
        <p className="label d-rv">{pad(index + 1)} / {pad(total)}</p>
        <h2 className="detail__title d-rv">{project.name}</h2>
        <p className="detail__sum d-rv">{project.summary}</p>

        <div className="detail__hero d-rv">
          <Devices project={project} />
        </div>

        <div className="detail__meta d-rv">
          <div>
            <h3 className="label">Stack and role</h3>
            <Facts project={project} />
          </div>
          <div>
            <h3 className="label">Links</h3>
            <div className="p-links"><Links project={project} /></div>
          </div>
        </div>

        {gallery.length > 0 && (
          <div className="detail__gallery d-rv">
            {gallery.map((src, i) => (
              <img key={src} src={src} alt={`${project.name} screenshot ${i + 1}`} loading="lazy" decoding="async" />
            ))}
          </div>
        )}

        <button className="detail__next d-rv" onClick={onNext}>
          Next project: {next.name} <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}