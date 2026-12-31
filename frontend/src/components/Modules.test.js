import React from 'react';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Directory from './Directory';
import CheckoutSteps from './CheckoutSteps';

afterEach(cleanup);

test('checkout only links to completed steps', () => {
  const view = render(<MemoryRouter><CheckoutSteps step={2}/></MemoryRouter>);
  expect(view.getByText('Shipping').closest('a').getAttribute('href')).toBe('/shipping');
  expect(view.getByText('Payment').getAttribute('aria-current')).toBe('step');
  expect(view.getByText('Review').closest('a')).toBeNull();
});

test('store search filters the current list and clears a missing result', () => {
  const view = render(<Directory title="Customers" placeholder="Search customers"
    rows={[{ _id:'a', name:'Alex' }, { _id:'b', name:'Jordan' }]}
    searchable={row => [row.name]} columns={[[ 'Customer', row => row.name ]]} />);
  const search = view.getByLabelText('Search customers');
  fireEvent.change(search, { target:{ value:' ALEX ' } });
  expect(view.queryByText('Jordan')).toBeNull();
  expect(view.getByText('Alex')).toBeTruthy();
  fireEvent.change(search, { target:{ value:'missing' } });
  fireEvent.click(view.getByText('Clear search'));
  expect(view.getByText('Jordan')).toBeTruthy();
});
