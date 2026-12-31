import React, { createContext, useContext, useEffect, useState } from 'react';

const PreferencesContext = createContext(null);
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (_) { return fallback; }
};
const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* Storage may be disabled. Keep the in-memory preference. */ }
};

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = read('eshop-theme', 'system');
    return ['light', 'dark', 'system'].includes(saved) ? saved : 'system';
  });
  const [systemDark, setSystemDark] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [saved, setSaved] = useState(() => {
    const value = read('eshop-saved', []);
    return Array.isArray(value) ? value.filter((item) => item && typeof item._id === 'string' && typeof item.name === 'string').slice(0, 100) : [];
  });
  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const change = (event) => setSystemDark(event.matches);
    if (media.addEventListener) media.addEventListener('change', change);
    else media.addListener(change);
    return () => { if (media.removeEventListener) media.removeEventListener('change', change); else media.removeListener(change); };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = resolvedTheme === 'dark' ? '#0b1021' : '#f4f6fc';
    write('eshop-theme', theme);
  }, [theme, resolvedTheme]);
  useEffect(() => { write('eshop-saved', saved); }, [saved]);

  const toggleSaved = (product) => setSaved((items) => items.some((item) => item._id === product._id)
    ? items.filter((item) => item._id !== product._id)
    : [{ _id: product._id, name: product.name, image: product.image, price: product.price, brand: product.brand, rating: product.rating, numReviews: product.numReviews, countInStock: product.countInStock }, ...items].slice(0, 100));

  return <PreferencesContext.Provider value={{ theme, setTheme, resolvedTheme, saved, toggleSaved }}>{children}</PreferencesContext.Provider>;
}

export const usePreferences = () => {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider');
  return value;
};
