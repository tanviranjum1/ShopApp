import React from 'react';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { PreferencesProvider, usePreferences } from './Preferences';
function Probe() {
  const { resolvedTheme, theme, setTheme, saved, toggleSaved } = usePreferences();
  return <><p data-testid="theme">{theme}:{resolvedTheme}</p><button onClick={() => setTheme('dark')}>Dark</button><button onClick={() => toggleSaved({ _id: 'one', name: 'Headphones' })}>Save</button><p data-testid="count">{saved.length}</p></>;
}
beforeEach(() => localStorage.clear());
afterEach(cleanup);
test('theme selection persists and changes the document', () => {
  const view = render(<PreferencesProvider><Probe /></PreferencesProvider>);
  fireEvent.click(view.getByText('Dark'));
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(localStorage.getItem('eshop-theme')).toBe('"dark"');
  expect(view.getByTestId('theme').textContent).toBe('dark:dark');
});
test('corrupt stored preferences do not crash startup', () => {
  localStorage.setItem('eshop-saved', 'not json');
  localStorage.setItem('eshop-theme', 'not json');
  const view = render(<PreferencesProvider><Probe /></PreferencesProvider>);
  expect(view.getByTestId('count').textContent).toBe('0');
});
test('saved items toggle without duplicates and persist', () => {
  const view = render(<PreferencesProvider><Probe /></PreferencesProvider>);
  fireEvent.click(view.getByText('Save'));
  expect(JSON.parse(localStorage.getItem('eshop-saved'))).toHaveLength(1);
  fireEvent.click(view.getByText('Save'));
  expect(view.getByTestId('count').textContent).toBe('0');
});
