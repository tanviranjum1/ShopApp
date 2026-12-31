import React, { useEffect } from 'react';
import { Link, NavLink, Redirect, Route, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../actions/userActions';
import { usePreferences } from '../context/Preferences';
import { accountLinks, isAdmin } from '../ui/helpers';
import Icon from './Icon';

export function PrivateRoute({ component: Component, admin = false, ...rest }) {
  const { userInfo } = useSelector((state) => state.userLogin);
  return <Route {...rest} render={(props) => !userInfo
    ? <Redirect to={`/login?redirect=${encodeURIComponent(props.location.pathname + props.location.search)}`} />
    : admin && !isAdmin(userInfo)
      ? <Redirect to="/dashboard" />
      : <Component {...props} />} />;
}

function workspaceActive(to, path) {
  return path === to || path.startsWith(to + '/') ||
    (to.endsWith('list') && path.startsWith(to.slice(0, -4) + '/')) ||
    (to === '/orders' && path.startsWith('/order/'));
}

export function AccountLayout({ children }) {
  const { pathname } = useLocation();
  const { userInfo } = useSelector((state) => state.userLogin);
  const dispatch = useDispatch();
  const { theme, setTheme } = usePreferences();
  const workspace = /^\/(admin(?:\/|$)|dashboard$|orders$|order\/|profile$)/.test(pathname);
  if (!workspace || !userInfo) return children;
  const admin = pathname.startsWith('/admin') && isAdmin(userInfo);
  return <div className="workspace-layout">
    <aside className={admin ? 'workspace-sidebar admin-sidebar' : 'workspace-sidebar'} aria-label={admin ? 'Store workspace' : 'Account workspace'}>
      <div className="workspace-identity"><span className="avatar">{(userInfo.name || 'U').charAt(0).toUpperCase()}</span><div><strong>{userInfo.name}</strong><small>{admin ? 'Store administrator' : 'Your personal space'}</small></div></div>
      <p className="eyebrow sidebar-label">{admin ? 'MANAGE YOUR STORE' : 'MY ACCOUNT'}</p>
      <nav className="workspace-nav" aria-label={admin ? 'Administration' : 'My account'}>{accountLinks(userInfo, admin).map((item) => <NavLink key={item.to} to={item.to} isActive={(_, location) => workspaceActive(item.to, location.pathname)} activeClassName="is-active"><Icon name={item.icon} size={18} /><span>{item.label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom">
        {isAdmin(userInfo) && <Link className="sidebar-switch" to={admin ? '/dashboard' : '/admin/dashboard'}><Icon name={admin ? 'user' : 'chart'} size={17} />{admin ? 'My customer account' : 'Store workspace'}<Icon name="arrow" size={14} /></Link>}
        <label className="theme-select-label" htmlFor="workspace-theme">Appearance</label>
        <select id="workspace-theme" className="form-control" value={theme} onChange={(event) => setTheme(event.target.value)}><option value="system">Use device setting</option><option value="light">Light</option><option value="dark">Dark</option></select>
        <button className="sidebar-signout" type="button" onClick={() => dispatch(logout())}><Icon name="logout" size={17} /> Sign out</button>
      </div>
    </aside>
    <div className="workspace-content">{children}</div>
  </div>;
}

export function MobileNav() {
  const { userInfo } = useSelector((state) => state.userLogin);
  const { cartItems = [] } = useSelector((state) => state.cart);
  const count = cartItems.reduce((total, item) => total + Number(item.qty), 0);
  const { pathname } = useLocation();
  if (isAdmin(userInfo) && pathname.startsWith('/admin')) {
    return <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <NavLink exact to="/"><Icon name="home" /><span>Shop</span></NavLink>
      {accountLinks(userInfo, true).filter(item => item.to.startsWith('/admin/')).map(item =>
        <NavLink key={item.to} to={item.to} isActive={(_, location) => workspaceActive(item.to, location.pathname)}><Icon name={item.icon} /><span>{item.label === 'Overview' ? 'Workspace' : item.label}</span></NavLink>
      )}
    </nav>;
  }
  const account = !userInfo ? '/login' : isAdmin(userInfo) ? '/admin/dashboard' : '/dashboard';
  return <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
    <NavLink exact to="/" isActive={(_, location) => location.pathname === '/' && !location.hash}><Icon name="home" /><span>Shop</span></NavLink>
    <NavLink to="/#catalog" isActive={(_, location) => /^\/(search|page|product)\//.test(location.pathname) || location.hash === '#catalog'}><Icon name="grid" /><span>Explore</span></NavLink>
    <NavLink to="/saved"><Icon name="heart" /><span>Saved</span></NavLink>
    <NavLink to="/cart" isActive={(_, location) => /^\/(cart|shipping|payment|placeorder)(\/|$)/.test(location.pathname)}>
      <span className="mobile-icon" aria-hidden="true"><Icon name="cart" />{count > 0 && <span className="count-badge">{count}</span>}</span>
      <span>Cart<span className="sr-only">, {count} {count === 1 ? 'item' : 'items'}</span></span>
    </NavLink>
    <NavLink to={account} isActive={(_, location) => /^\/(admin|dashboard|orders?|profile|login|register)(\/|$)/.test(location.pathname)}><Icon name={isAdmin(userInfo) ? 'chart' : 'user'} /><span>{isAdmin(userInfo) ? 'Workspace' : 'Account'}</span></NavLink>
  </nav>;
}

export function RouteEffects() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ block: 'start' });
    } else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
