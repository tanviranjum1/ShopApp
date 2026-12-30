import { money, safeRedirect, isAdmin, accountLinks, orderStatus, orderSummary, monthlyOrderValues, filterProducts } from './helpers';

describe('safe checkout and role routing', () => {
  test.each([
    ['', '/dashboard'], ['?redirect=shipping', '/shipping'], ['?redirect=%2Forders', '/orders'],
    ['?redirect=%2Forder%2F123%3Ftab%3Ddetails', '/order/123?tab=details'],
    ['?redirect=https%3A%2F%2Fevil.example', '/dashboard'], ['?redirect=%2F%2Fevil.example', '/dashboard'],
    ['?redirect=javascript%3Aalert(1)', '/dashboard'], ['?redirect=%5C%5Cevil.example', '/dashboard'],
    ['?redirect=%2Flogin%3Fredirect%3Dshipping', '/dashboard'], ['?redirect=%2Fregister', '/dashboard'],
    ['?redirect=%0A%2Forders', '/dashboard'],
  ])('safeRedirect(%s)', (search, expected) => expect(safeRedirect(search)).toBe(expected));
  test('supports an administrator fallback', () => expect(safeRedirect('', '/admin/dashboard')).toBe('/admin/dashboard'));
  test('only a true boolean administrator flag enables admin links', () => {
    expect(isAdmin({ isAdmin: 'true' })).toBe(false);
    expect(isAdmin(null)).toBe(false);
    expect(accountLinks({ isAdmin: false }, true).some(link => link.to.startsWith('/admin'))).toBe(false);
    expect(accountLinks({ isAdmin: true }, true).map(link => link.to)).toContain('/admin/userlist');
  });
});

describe('real order aggregation', () => {
  const orders = [
    { isPaid: true, totalPrice: '100.25', isDelivered: true, paidAt: '2026-11-15T12:00:00Z' },
    { isPaid: true, totalPrice: 25.5, isDelivered: false, paidAt: '2026-12-15T12:00:00Z' },
    { isPaid: false, totalPrice: 9999, isDelivered: false, createdAt: '2026-12-15T12:00:00Z' },
  ];
  test('excludes unpaid totals without hiding outstanding orders', () => {
    expect(orderSummary(orders)).toEqual({ count: 3, paid: 125.75, active: 2, delivered: 1 });
    expect(orderSummary([])).toEqual({ count: 0, paid: 0, active: 0, delivered: 0 });
  });
  test('produces six real months and handles a year boundary', () => {
    const months = monthlyOrderValues(orders, new Date(2026, 11, 30));
    expect(months.map(month => month.label)).toEqual(['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
    expect(months.map(month => month.total)).toEqual([0, 0, 0, 0, 100.25, 25.5]);
    expect(monthlyOrderValues([], new Date(2027, 0, 10))[0].label).toBe('Aug');
  });
  test('uses explicit status words, not just color', () => {
    expect(orderStatus(orders[0]).label).toBe('Delivered');
    expect(orderStatus(orders[1]).label).toBe('Processing');
    expect(orderStatus(orders[2]).label).toBe('Awaiting payment');
  });
  test('formats prices consistently', () => expect(money(12.5)).toBe('$12.50'));
});

describe('page-scoped filters', () => {
  const products = [
    { brand: 'A', rating: 4.2, price: 200, countInStock: 2 },
    { brand: 'B', rating: 5, price: 100, countInStock: 0 },
    { brand: 'A', rating: 3, price: 50, countInStock: 1 },
  ];
  test('4+ stars includes 5 stars', () => expect(filterProducts(products, { rating: '4' })).toHaveLength(2));
  test('combines filters and preserves input order', () => {
    const before = JSON.stringify(products);
    expect(filterProducts(products, { sort: 'price-low' })[0].price).toBe(50);
    expect(JSON.stringify(products)).toBe(before);
    expect(filterProducts(products, { brand: 'A', inStock: true, maxPrice: 100 })).toEqual([products[2]]);
  });
  test('zero maximum is a real filter', () => expect(filterProducts(products, { maxPrice: '0' })).toEqual([]));
});
