import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getUserDetails, updateUserProfile } from '../actions/userActions';
import { USER_UPDATE_PROFILE_RESET } from '../constants/userConstant';
import { usePreferences } from '../context/Preferences';
import { PasswordField } from '../components/AuthLayout';
import { isAdmin } from '../ui/helpers';
import Icon from '../components/Icon';
import Meta from '../components/Meta';

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.userLogin);
  const { loading, error, user } = useSelector((state) => state.userDetails);
  const { loading: saving, success, error: saveError } = useSelector((state) => state.userUpdateProfile);
  const { theme, setTheme } = usePreferences();
  const [name, setName] = useState(userInfo.name || '');
  const [email, setEmail] = useState(userInfo.email || '');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const userId = userInfo._id;
  useEffect(() => { dispatch({ type: USER_UPDATE_PROFILE_RESET }); dispatch(getUserDetails('profile')); }, [dispatch, userId]);
  useEffect(() => { if (user && user._id === userId) { setName(user.name); setEmail(user.email); } }, [user, userId]);
  useEffect(() => { if (success) { setPassword(''); setConfirmation(''); } }, [success]);
  const submit = (event) => {
    event.preventDefault();
    if (!name.trim()) { setMessage('Please enter your name.'); return; }
    if (password !== confirmation) { setMessage('Your passwords do not match.'); return; }
    setMessage('');
    dispatch(updateUserProfile({ name: name.trim(), email: email.trim(), ...(password ? { password } : {}) }));
  };
  return <><Meta title="Account settings · E-Shop" /><div className="section-heading"><div><p className="eyebrow">MY ACCOUNT / SETTINGS</p><h1>The details that matter<span className="heading-dot">.</span></h1><p>Keep your account feeling like you.</p></div><span className="pill">{isAdmin(userInfo) ? 'Administrator' : 'Customer'}</span></div>
    <div className="settings-grid"><section className="panel settings-panel"><h2>Personal information</h2><p className="muted">Your name, email, and sign-in details.</p>{(message || error || saveError) && <div className="alert alert-danger" role="alert">{message || error || saveError}</div>}{success && <div className="alert alert-success" role="status">Your profile has been updated.</div>}
      {loading ? <p role="status">Loading your details…</p> : <form onSubmit={submit} aria-busy={Boolean(saving)}><div className="form-group"><label htmlFor="profile-name">Full name</label><input id="profile-name" name="name" className="form-control" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required /></div><div className="form-group"><label htmlFor="profile-email">Email address</label><input id="profile-email" name="email" className="form-control" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required /></div><div className="form-divider" /><h3>Change password</h3><PasswordField id="profile-password" label="New password" value={password} onChange={(event) => setPassword(event.target.value)} required={false} autoComplete="new-password" minLength={8} help="Leave blank to keep your current password." /><PasswordField id="profile-confirmation" label="Confirm new password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required={Boolean(password)} autoComplete="new-password" minLength={8} /><button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}<Icon name="check" size={16} /></button></form>}
    </section><section className="panel settings-panel"><span className="metric-icon"><Icon name="sun" size={21} /></span><h2 className="mt-3">Make it your own</h2><p className="muted">Choose a comfortable appearance. Your preference is saved on this device.</p><label htmlFor="profile-theme">Appearance</label><select id="profile-theme" className="form-control" value={theme} onChange={(event) => setTheme(event.target.value)}><option value="system">Use device setting</option><option value="light">Light</option><option value="dark">Dark</option></select><p className="field-help">Device setting follows your operating system automatically.</p></section></div>
  </>;
}
