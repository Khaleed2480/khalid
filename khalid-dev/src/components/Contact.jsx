import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site, socials, contact } from '../data/content';
import '../styles/contact.css';

gsap.registerPlugin(ScrollTrigger);

const isUrl = (u) => /^https?:\/\//.test(u || '');
const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e || '');

const check = (name, v) => {
  const t = v.trim();
  if (name === 'name') return t ? '' : 'Please tell me your name.';
  if (name === 'email') return isEmail(t) ? '' : 'Please enter a valid email address.';
  if (name === 'message') return t.length >= 10 ? '' : 'Please write at least a short sentence (10 characters).';
  return '';
};

const FIELDS = ['name', 'email', 'message'];

export default function Contact({ env }) {
  const root = useRef(null);
  const hp = useRef(null);
  const [vals, setVals] = useState({ name: '', email: '', message: '' });
  const [errs, setErrs] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | mailto | error
  const [copied, setCopied] = useState(false);

  const mailOk = isEmail(site.email);

  /* ---------- Reveal ---------- */
  useEffect(() => {
    const el = root.current;
    if (env.reduced) {
      el.classList.add('is-in');
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo('.c-mask > span', { yPercent: 110 }, {
        yPercent: 0, duration: 1.1, stagger: 0.1, ease: 'power4.out',
        scrollTrigger: { trigger: '.c-head', start: 'top 85%', once: true, onEnter: () => el.classList.add('is-in') },
      });
      gsap.utils.toArray('.c-fade').forEach((n) => {
        gsap.fromTo(n, { opacity: 0, y: 24 }, {
          opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: n, start: 'top 90%', once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, [env.reduced]);

  /* ---------- Copy email ---------- */
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  /* ---------- Form ---------- */
  const onChange = (e) => {
    const { name, value } = e.target;
    setVals((v) => ({ ...v, [name]: value }));
    if (errs[name]) setErrs((x) => ({ ...x, [name]: check(name, value) }));
  };
  const onBlur = (e) => {
    const { name, value } = e.target;
    setErrs((x) => ({ ...x, [name]: check(name, value) }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (hp.current && hp.current.value) return; // bots fill the hidden field

    const next = {};
    FIELDS.forEach((f) => (next[f] = check(f, vals[f])));
    setErrs(next);
    const bad = FIELDS.find((f) => next[f]);
    if (bad) {
      e.target.elements[bad]?.focus();
      return;
    }

    setStatus('sending');
    try {
      if (contact.formEndpoint) {
        const res = await fetch(contact.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(vals),
        });
        if (!res.ok) throw new Error('send failed');
        setStatus('sent');
        setVals({ name: '', email: '', message: '' });
        setErrs({});
      } else if (mailOk) {
        const subject = encodeURIComponent(`Hello from ${vals.name}`);
        const body = encodeURIComponent(`${vals.message}\n\n${vals.name} (${vals.email})`);
        window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
        setStatus('mailto');
      } else {
        throw new Error('no route');
      }
    } catch {
      setStatus('error');
    }
  };

  const field = (name, label, props = {}) => {
    const Tag = props.textarea ? 'textarea' : 'input';
    return (
      <div className={`f${props.full ? ' f--full' : ''}`}>
        <Tag
          id={`f-${name}`}
          name={name}
          placeholder=" "
          value={vals[name]}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={errs[name] ? 'true' : 'false'}
          aria-describedby={`e-${name}`}
          autoComplete={props.auto}
          type={props.type}
          rows={props.textarea ? 4 : undefined}
        />
        <label htmlFor={`f-${name}`}>{label}</label>
        <p className="f__err" id={`e-${name}`}>{errs[name] ? `⚠ ${errs[name]}` : ''}</p>
      </div>
    );
  };

  return (
    <section id="contact" className="contact" ref={root} aria-label="Contact">
      <p className="label">06 / Contact</p>

      <h2 className="c-head" aria-label="Let's build something worth remembering.">
        <span className="c-mask" aria-hidden="true"><span>Let’s build</span></span>
        <span className="c-mask" aria-hidden="true"><span>something</span></span>
        <span className="c-mask" aria-hidden="true">
          <span>worth <span className="c-lime">remembering</span>.</span>
        </span>
      </h2>

      <div className="c-mailrow c-fade">
        {mailOk ? (
          <>
            <a className="c-mail" href={`mailto:${site.email}`}>{site.email}</a>
            <button className="c-copy" onClick={copy}>{copied ? 'Copied ✓' : 'Copy email'}</button>
          </>
        ) : (
          <span className="c-mail c-mail--todo">[TO ADD: your email in content.js]</span>
        )}
        <span className="sr-only" role="status" aria-live="polite">{copied ? 'Email copied' : ''}</span>
      </div>

      <div className="c-soc c-fade">
        {socials
          .filter((s) => s.label !== 'Email')
          .map((s) =>
            isUrl(s.url) ? (
              <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">
                {s.label} <i aria-hidden="true">↗</i>
              </a>
            ) : (
              <span key={s.label} className="todo">{s.label} [TO ADD]</span>
            )
          )}
      </div>

      <form className="c-form c-fade" onSubmit={submit} noValidate aria-label="Contact form">
        {field('name', 'Your name', { auto: 'name', type: 'text' })}
        {field('email', 'Your email', { auto: 'email', type: 'email' })}
        {field('message', 'Your message', { textarea: true, full: true })}

        {/* Honeypot: hidden from people, bots fill it in */}
        <div className="hp" aria-hidden="true">
          <label>Company<input ref={hp} type="text" name="company" tabIndex={-1} autoComplete="off" /></label>
        </div>

        <div className="c-act">
          <button className="btn" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send message'} <span aria-hidden="true">→</span>
          </button>

          <p className={`c-status${status === 'error' ? ' c-status--err' : ''}`} role="status" aria-live="polite">
            {status === 'sent' && 'Message sent. I’ll reply soon.'}
            {status === 'mailto' && 'Your email app should open with the message ready. If nothing happens, copy my email above.'}
            {status === 'error' &&
              (mailOk
                ? `Something went wrong. Please try again, or email me directly at ${site.email}.`
                : 'The form isn’t connected yet. Add your email in content.js.')}
          </p>
        </div>
      </form>
    </section>
  );
}