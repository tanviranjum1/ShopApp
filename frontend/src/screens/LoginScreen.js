import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../actions/userActions';
import AuthLayout, { PasswordField } from '../components/AuthLayout';
import Icon from '../components/Icon';
import Meta from '../components/Meta';
import { isAdmin, safeRedirect } from '../ui/helpers';

export default function LoginScreen({ location, history }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const { loading, error, userInfo } = useSelector((state) => state.userLogin);
  const redirect = safeRedirect(location.search, isAdmin(userInfo) ? '/admin/dashboard' : '/dashboard');
  useEffect(() => { if (userInfo) history.replace(redirect); }, [history, userInfo, redirect]);
  return <><Meta title="Sign in · E-Shop" /><AuthLayout>
    <p className="eyebrow">YOUR E-SHOP ACCOUNT</p><h1>Welcome back.</h1><p className="auth-subtitle">Good to see you. Sign in to pick up where you left off.</p>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    <form onSubmit={(event) => { event.preventDefault(); dispatch(login(email.trim(), password)); }} aria-busy={Boolean(loading)}>
      <div className="form-group"><label htmlFor="email">Email address</label><input id="email" name="email" className="form-control" type="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" maxLength={254} required /></div>
      <PasswordField id="password" value={password} onChange={(event) => setPassword(event.target.value)} />
      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>{loading ? <><span className="button-spinner" /> Signing in…</> : <>Sign in <Icon name="arrow" size={17} /></>}</button>
    </form>
    <div className="auth-register">New to E-Shop? <Link to={`/register${location.search ? `?redirect=${encodeURIComponent(safeRedirect(location.search))}` : ''}`}>Create an account <Icon name="arrow" size={14} /></Link></div>
    <div className="auth-note"><Icon name="shield" size={17} /><p>Shopping or managing the store? Your account automatically opens the right workspace.</p></div>
  </AuthLayout></>;
}
