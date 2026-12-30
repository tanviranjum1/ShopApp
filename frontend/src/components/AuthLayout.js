import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function AuthLayout({ children }) {
  return <section className="auth-layout">
    <aside className="auth-story">
      <span className="eyebrow">YOUR EVERYDAY TECH, TOGETHER</span>
      <h2>A smarter space<br />for your next<br /><span>upgrade.</span></h2>
      <p>Keep your orders, your favourites, and your next great find in one place.</p>
      <div className="auth-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-tile tile-phone"><Icon name="phone" size={68} /></div><div className="art-tile tile-audio"><Icon name="headphones" size={58} /></div><div className="art-mini"><Icon name="bolt" size={24} /></div></div>
      <div className="auth-story-foot"><Icon name="shield" size={19} /><span>One sign-in. The right workspace.</span></div>
    </aside>
    <div className="auth-form-panel"><Link className="back-link" to="/"><Icon name="back" size={16} /> Back to the shop</Link>{children}</div>
  </section>;
}

export function PasswordField({ id, label = 'Password', value, onChange, autoComplete = 'current-password', minLength, help, required = true }) {
  const [visible, setVisible] = useState(false);
  return <div className="form-group"><label htmlFor={id}>{label}</label><div className="password-input"><input className="form-control" id={id} name={id} type={visible ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} required={required} minLength={minLength} maxLength={128} aria-describedby={help ? `${id}-help` : undefined} /><button className="icon-button" type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-pressed={visible} onClick={() => setVisible(!visible)}><Icon name={visible ? 'eye-off' : 'eye'} size={18} /></button></div>{help && <small className="field-help" id={`${id}-help`}>{help}</small>}</div>;
}
