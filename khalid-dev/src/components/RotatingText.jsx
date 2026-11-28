import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function RotatingText({ words, reduced }) {
  const ref = useRef(null);

  useEffect(() => {
    if (reduced) return; // static first word

    const root = ref.current;
    const els = [...root.querySelectorAll('.rt__word')];
    const chars = (el) => el.querySelectorAll('.rt__ch');
    let i = 0;
    let paused = false;
    let timer;

    gsap.set(els, { autoAlpha: 0 });
    gsap.set(els[0], { autoAlpha: 1 });

    const swap = () => {
      if (paused || document.hidden) {
        timer = gsap.delayedCall(0.5, swap);
        return;
      }
      const cur = els[i];
      i = (i + 1) % els.length;
      const next = els[i];
      gsap
        .timeline({ onComplete: () => (timer = gsap.delayedCall(2.4, swap)) })
        .to(chars(cur), { yPercent: -110, duration: 0.4, stagger: 0.02, ease: 'power3.in' })
        .set(cur, { autoAlpha: 0 })
        .set(chars(next), { yPercent: 110 })
        .set(next, { autoAlpha: 1 })
        .to(chars(next), { yPercent: 0, duration: 0.5, stagger: 0.02, ease: 'power4.out' });
    };

    timer = gsap.delayedCall(2.4, swap);

    const pause = () => (paused = true);
    const resume = () => (paused = false);
    root.addEventListener('mouseenter', pause);
    root.addEventListener('mouseleave', resume);
    root.addEventListener('focusin', pause);
    root.addEventListener('focusout', resume);

    // Pause when hero is off-screen
    const io = new IntersectionObserver(([e]) => (paused = !e.isIntersecting));
    io.observe(root);

    return () => {
      timer?.kill();
      gsap.killTweensOf(els);
      els.forEach((el) => gsap.killTweensOf(chars(el)));
      root.removeEventListener('mouseenter', pause);
      root.removeEventListener('mouseleave', resume);
      root.removeEventListener('focusin', pause);
      root.removeEventListener('focusout', resume);
      io.disconnect();
    };
  }, [reduced]);

  return (
    <div className="rt-wrap">
      {/* Screen readers get one stable label instead of constant changes */}
      <span className="sr-only">{words[0]}</span>
      <div className="rt" ref={ref} aria-hidden="true">
        {words.map((w) => (
          <span className="rt__word" key={w}>
            {w.split(' ').map((word, wi) => (
              <span key={wi}>
                {wi > 0 && ' '}
                <span className="rt__w">
                  {[...word].map((c, ci) => (
                    <span className="rt__ch" key={ci}>{c}</span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}