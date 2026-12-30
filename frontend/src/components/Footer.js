import React from 'react';
import { Link } from 'react-router-dom';
import { Brand } from './Header';

export default function Footer() {
  return <footer className="site-footer"><div className="site-container footer-content"><div><Brand /><p>Good tech. Great everyday.</p></div><nav aria-label="Footer"><Link to="/#catalog">Explore the shop</Link><Link to="/saved">Saved items</Link><Link to="/dashboard">My account</Link></nav><small>© {new Date().getFullYear()} E-Shop<br />Prices in USD</small></div></footer>;
}
