import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function AuthLayout({ children }) {
  return <section className="auth-layout">
    <aside className="auth-story signal">
      <span className="eyebrow"><Icon name="bolt" size={17} /> E-Shop</span>
      <h2>Your gear.<br /><span>Your space.</span></h2>
      <p>Track deliveries, revisit saved products and manage your account.</p>
      <img src="/pad.svg" width="420" height="224" alt="" />
    </aside>
    <div className="auth-form-panel"><Link className="back-link" to="/"><Icon name="back" size={16} /> Back to the shop</Link>{children}</div>
  </section>;
}

export function PasswordField({ id, label = 'Password', value, onChange, autoComplete = 'current-password', minLength, help, required = true }) {
  const [visible, setVisible] = useState(false);
  return <div className="form-group"><label htmlFor={id}>{label}</label><div className="password-input"><input className="form-control" id={id} name={id} type={visible ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} required={required} minLength={minLength} maxLength={128} aria-describedby={help ? `${id}-help` : undefined} /><button className="icon-button" type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-pressed={visible} onClick={() => setVisible(!visible)}><Icon name={visible ? 'eye-off' : 'eye'} size={18} /></button></div>{help && <small className="field-help" id={`${id}-help`}>{help}</small>}</div>;
}
