export const isUrl = (u) => typeof u === 'string' && /^https?:\/\//.test(u);
export const pad = (n) => String(n).padStart(2, '0');

export function Shot({ src, label, alt }) {
  if (src) return <img className="shot" src={src} alt={alt} loading="lazy" decoding="async" />;
  return (
    <div className="shot shot--ph" role="img" aria-label={`${label} (placeholder)`}>
      <span>IMAGE PLACEHOLDER</span>
      <small>{label}</small>
    </div>
  );
}

// One image slot per project. Works on desktop and mobile.
export function Devices({ project }) {
  const src = project.image || project.screenshots?.desktop || '';
  return (
    <div className="p-devices">
      <div className="frame frame--one">
        <div className="frame__bar" aria-hidden="true"><i /><i /><i /></div>
        <Shot src={src} label={`${project.name} / add one image`} alt={`${project.name} screenshot`} />
      </div>
    </div>
  );
}

export function Facts({ project }) {
  return (
    <dl className="p-facts">
      <dt className="label">Stack</dt>
      <dd>
        <ul className="p-tags">
          {project.stack.map((s, i) => (
            <li className="tag" key={i}>{s}</li>
          ))}
        </ul>
      </dd>
      <dt className="label">Role</dt>
      <dd>{project.role}</dd>
    </dl>
  );
}

export function Links({ project }) {
  return (
    <>
      {isUrl(project.live) ? (
        <a className="plink" href={project.live} target="_blank" rel="noopener noreferrer">
          Live site <span aria-hidden="true">↗</span>
        </a>
      ) : (
        <span className="plink plink--todo">Live site [TO ADD]</span>
      )}
      {isUrl(project.github) && (
        <a className="plink" href={project.github} target="_blank" rel="noopener noreferrer">
          GitHub <span aria-hidden="true">↗</span>
        </a>
      )}
    </>
  );
}