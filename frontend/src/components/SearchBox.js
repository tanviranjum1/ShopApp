import React, { useEffect, useRef, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import Icon from './Icon';

export default function SearchBox() {
  const history = useHistory();
  const location = useLocation();
  const input = useRef(null);
  const [keyword, setKeyword] = useState('');
  useEffect(() => {
    const match = location.pathname.match(/^\/search\/([^/]+)/);
    try { setKeyword(match ? decodeURIComponent(match[1]) : ''); } catch (_) { setKeyword(''); }
  }, [location.pathname]);
  useEffect(() => {
    const focusSearch = (event) => {
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !/INPUT|TEXTAREA|SELECT/.test(event.target.tagName) && !event.target.isContentEditable) {
        event.preventDefault();
        input.current.focus();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);
  return <form className="search-box" role="search" onSubmit={(event) => {
    event.preventDefault();
    history.push(keyword.trim() ? `/search/${encodeURIComponent(keyword.trim())}` : '/#catalog');
  }}>
    <Icon name="search" size={18} />
    <label htmlFor="site-search" className="sr-only">Search electronics</label>
    <input ref={input} id="site-search" type="search" autoComplete="off" placeholder="Search your next upgrade…" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
    <button type="submit" className="search-submit" aria-label="Search products"><Icon name="arrow" size={17} /></button>
  </form>;
}
