import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../actions/userActions';
import AuthLayout, { PasswordField } from '../components/AuthLayout';
import Icon from '../components/Icon';
import Meta from '../components/Meta';
import { isAdmin, safeRedirect } from '../ui/helpers';

export default function RegisterScreen({ location, history }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.userRegister);
  const { userInfo } = useSelector((state) => state.userLogin);
  const redirect = safeRedirect(location.search, isAdmin(userInfo) ? '/admin/dashboard' : '/dashboard');
  useEffect(() => { if (userInfo) history.replace(redirect); }, [history, userInfo, redirect]);
  const submit = (event) => {
    event.preventDefault();
    if (!name.trim()) { setMessage('Please enter your name.'); return; }
    if (password !== confirmation) { setMessage('Your passwords do not match. Please try again.'); return; }
    setMessage('');
    dispatch(register(name.trim(), email.trim(), password));
  };
  return <><Meta title="Create an account · E-Shop" /><AuthLayout>
    <p className="eyebrow">MAKE YOURSELF AT HOME</p><h1>Your next chapter in tech.</h1><p className="auth-subtitle">Create an account to check out and keep track of your orders.</p>
    {(message || error) && <div className="alert alert-danger" role="alert">{message || error}</div>}
    <form onSubmit={submit} aria-busy={Boolean(loading)}>
      <div className="form-group"><label htmlFor="name">Full name</label><input id="name" name="name" className="form-control" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required /></div>
      <div className="form-group"><label htmlFor="email">Email address</label><input id="email" name="email" className="form-control" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required /></div>
      <PasswordField id="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} help="Use at least 8 characters." />
      <PasswordField id="confirm-password" label="Confirm password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" minLength={8} />
      <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>{loading ? 'Creating your account…' : <>Create account <Icon name="arrow" size={17} /></>}</button>
    </form>
    <div className="auth-register">Already part of E-Shop? <Link to={`/login${location.search ? `?redirect=${encodeURIComponent(safeRedirect(location.search))}` : ''}`}>Sign in</Link></div>
  </AuthLayout></>;
}
