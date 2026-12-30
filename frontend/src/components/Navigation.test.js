import React from 'react';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { MemoryRouter, Route, Switch, useLocation } from 'react-router-dom';
import { PrivateRoute } from './Navigation';
import { PasswordField } from './AuthLayout';

afterEach(cleanup);
const Destination = () => { const location = useLocation(); return <div data-testid="destination">{location.pathname + location.search}</div>; };
function open(userInfo, admin, path = '/admin/dashboard') {
  const store = createStore(() => ({ userLogin: { userInfo } }));
  return render(<Provider store={store}><MemoryRouter initialEntries={[path]}><Switch>
    <PrivateRoute admin={admin} path={path} component={() => <p>Protected content</p>} />
    <Route component={Destination} />
  </Switch></MemoryRouter></Provider>);
}

test('guest is redirected with the original destination', () => {
  const view = open(null, true);
  expect(view.getByTestId('destination').textContent).toBe('/login?redirect=%2Fadmin%2Fdashboard');
  expect(view.queryByText('Protected content')).toBeNull();
});
test('customer cannot render admin screens', () => {
  expect(open({ isAdmin: false }, true).getByTestId('destination').textContent).toBe('/dashboard');
});
test('admin can render admin screens', () => {
  expect(open({ isAdmin: true }, true).getByText('Protected content')).toBeTruthy();
});
test('customer can render their account screens', () => {
  expect(open({ isAdmin: false }, false, '/orders').getByText('Protected content')).toBeTruthy();
});
test('password visibility has an accessible, non-submitting control', () => {
  const view = render(<PasswordField id="test-password" value="secret" onChange={() => {}} />);
  expect(view.getByLabelText('Password').type).toBe('password');
  const show = view.getByLabelText('Show password');
  expect(show.type).toBe('button');
  fireEvent.click(show);
  expect(view.getByLabelText('Password').type).toBe('text');
  expect(view.getByLabelText('Hide password').getAttribute('aria-pressed')).toBe('true');
});
