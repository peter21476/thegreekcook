import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Chef from '../../img/chef.webp';

// The Greek key counter the chef leans on.
export function GreekKey() {
  return (
    <svg className="greek-key" aria-hidden="true" width="100%" height="34">
      <defs>
        <pattern id="greek-key" width="28" height="34" patternUnits="userSpaceOnUse">
          <path d="M1.5 26V8H22V20H10V14H16M0 26H28" fill="none" stroke="#fff" strokeWidth="2.6" />
        </pattern>
      </defs>
      <rect width="100%" height="34" fill="url(#greek-key)" />
    </svg>
  );
}

// A recipe photo. The chef stands in when there is none or it fails to load.
export function Photo({ src, alt = '', className = '' }) {
  const [failed, setFailed] = useState(null);
  if (!src || failed === src) {
    return <span className={`photo photo--empty ${className}`}><img src={Chef} alt={alt && `${alt} (no photo)`} /></span>;
  }
  return (
    <span className={`photo ${className}`}>
      <img src={src} alt={alt} loading="lazy" onError={() => setFailed(src)} />
    </span>
  );
}

export function Avatar({ user, size = 40 }) {
  const style = { width: size, height: size, fontSize: size * 0.45 };
  return user?.profilePicture
    ? <img className="avatar" src={user.profilePicture} alt="" style={style} />
    : <span className="avatar" aria-hidden="true" style={style}>{(user?.username || '?').charAt(0).toUpperCase()}</span>;
}

export function CrossIcon({ size = 12 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" />
    </svg>
  );
}

export function Loading({ children }) {
  return <p className="loading" role="status">{children}</p>;
}

export function Notice({ title, children, to, action, onAction }) {
  return (
    <div className="notice">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {to && <Link className="button" to={to}>{action}</Link>}
      {onAction && <button type="button" className="button" onClick={onAction}>{action}</button>}
    </div>
  );
}

export function Field({ id, label, hint, children, ...input }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children || <input id={id} name={id} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />}
      {hint && <p className="field__hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

export function PasswordField({ id = 'password', label = 'Password', hint, ...input }) {
  const [visible, setVisible] = useState(false);
  return (
    <Field id={id} label={label} hint={hint}>
      <div className="password">
        <input id={id} name={id} type={visible ? 'text' : 'password'} aria-describedby={hint ? `${id}-hint` : undefined} required {...input} />
        <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}>
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
    </Field>
  );
}
