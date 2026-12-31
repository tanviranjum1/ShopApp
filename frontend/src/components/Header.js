import React, { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../actions/userActions';
import { usePreferences } from '../context/Preferences';
import { isAdmin } from '../ui/helpers';
import Icon from './Icon';
import SearchBox from './SearchBox';

export const Brand = () => <Link to="/" className="brand" aria-label="E-Shop home"><span className="brand-mark"><Icon name="bolt" size={22} /></span><span>E-Shop<span className="brand-dot">.</span></span></Link>;
export const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = usePreferences();
  const next = resolvedTheme === 'dark' ? 'light' : 'dark';
  return <button type="button" className="icon-button" onClick={() => setTheme(next)} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}><Icon name={resolvedTheme === 'dark' ? 'sun' : 'moon'} /></button>;
};

export default function Header() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { userInfo } = useSelector((state) => state.userLogin);
  const { cartItems = [] } = useSelector((state) => state.cart);
  const { saved } = usePreferences();
  const menu = useRef(null);
  const count = cartItems.reduce((total, item) => total + Number(item.qty), 0);
  useEffect(() => { if (menu.current) menu.current.open = false; }, [pathname]);
  useEffect(() => {
    const close = (event) => {
      if (menu.current && (event.key === 'Escape' || (event.type === 'pointerdown' && !menu.current.contains(event.target)))) {
        const wasOpen = menu.current.open;
        menu.current.open = false;
        if (wasOpen && event.key === 'Escape') menu.current.querySelector('summary').focus();
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, []);
  return <header className="site-header">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <div className="site-container header-main">
      <Brand />
      <SearchBox />
      <div className="header-actions">
        <ThemeToggle />
        <Link to="/saved" className="icon-button desktop-action" aria-label={`Saved items, ${saved.length}`} title="Saved items"><Icon name="heart" />{saved.length > 0 && <span className="count-badge">{saved.length}</span>}</Link>
        <Link to="/cart" className="icon-button cart-link" aria-label={`Cart, ${count} items`} title="Shopping cart"><Icon name="cart" />{count > 0 && <span className="count-badge">{count}</span>}</Link>
        {userInfo ? <details className="account-menu" ref={menu}>
          <summary><span className="avatar avatar-small">{(userInfo.name || 'U').charAt(0).toUpperCase()}</span><span className="account-label">{(userInfo.name || 'Account').split(' ')[0]}</span><Icon name="down" size={14} /></summary>
          <div className="account-dropdown">
            <div className="dropdown-identity"><strong>{userInfo.name}</strong><small>{isAdmin(userInfo) ? 'Administrator' : 'Customer account'}</small></div>
            <Link to="/dashboard"><Icon name="grid" size={17} /> My dashboard</Link>
            <Link to="/orders"><Icon name="package" size={17} /> My orders</Link>
            <Link to="/profile"><Icon name="settings" size={17} /> Account settings</Link>
            {isAdmin(userInfo) && <Link to="/admin/dashboard"><Icon name="chart" size={17} /> Store dashboard</Link>}
            <button type="button" onClick={() => dispatch(logout())}><Icon name="logout" size={17} /> Sign out</button>
          </div>
        </details> : <Link className="sign-in-link" to="/login" aria-label="Sign in"><Icon name="user" size={19} /><span>Sign in</span></Link>}
      </div>
    </div>
    <div className="category-nav-wrap"><nav className="site-container category-nav" aria-label="Shop categories">
      <NavLink exact to="/" activeClassName="is-active"><Icon name="grid" size={16} /> All tech</NavLink>
      <NavLink to="/search/phone" activeClassName="is-active"><Icon name="phone" size={16} /> Phones</NavLink>
      <NavLink to="/search/laptop" activeClassName="is-active"><Icon name="laptop" size={16} /> Laptops</NavLink>
      <NavLink to="/search/headphone" activeClassName="is-active"><Icon name="headphones" size={16} /> Audio</NavLink>
      <NavLink to="/search/playstation" activeClassName="is-active"><Icon name="gamepad" size={16} /> Gaming</NavLink>
      <NavLink to="/search/camera" activeClassName="is-active"><Icon name="camera" size={16} /> Cameras</NavLink>
      <NavLink to="/search/mouse" activeClassName="is-active"><Icon name="settings" size={16} /> Accessories</NavLink>
      {isAdmin(userInfo) ? <NavLink to="/admin/dashboard" className="nav-end" activeClassName="is-active">Store workspace <Icon name="arrow" size={14} /></NavLink> : userInfo ? <NavLink to="/dashboard" className="nav-end">My dashboard <Icon name="arrow" size={14} /></NavLink> : null}
    </nav></div>
  </header>;
}
