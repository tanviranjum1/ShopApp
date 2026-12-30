export const money = (value) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 2,
}).format(Number(value) || 0);

// The old checkout uses ?redirect=shipping; accept it without allowing external URLs.
export const safeRedirect = (search, fallback = '/dashboard') => {
  const value = new URLSearchParams(search).get('redirect');
  if (!value || /^[a-z][a-z\d+.-]*:/i.test(value) || Array.from(value).some((character) => character === '\\' || character.charCodeAt(0) <= 32)) return fallback;
  const path = value.startsWith('/') ? value : `/${value}`;
  if (path.startsWith('//') || /^\/(login|register)([/?#]|$)/i.test(path)) return fallback;
  return path;
};

export const isAdmin = (user) => Boolean(user && user.isAdmin === true);

export const accountLinks = (user, admin = false) => admin && isAdmin(user) ? [
  { to: '/admin/dashboard', label: 'Overview', icon: 'grid' },
  { to: '/admin/productlist', label: 'Products', icon: 'package' },
  { to: '/admin/orderlist', label: 'Orders', icon: 'receipt' },
  { to: '/admin/userlist', label: 'Customers', icon: 'users' },
  { to: '/profile', label: 'My profile', icon: 'settings' },
] : [
  { to: '/dashboard', label: 'Overview', icon: 'grid' },
  { to: '/orders', label: 'My orders', icon: 'package' },
  { to: '/saved', label: 'Saved items', icon: 'heart' },
  { to: '/profile', label: 'Account settings', icon: 'settings' },
];

export const orderStatus = (order) => order.isDelivered
  ? { label: 'Delivered', tone: 'success' }
  : order.isPaid
    ? { label: 'Processing', tone: 'info' }
    : { label: 'Awaiting payment', tone: 'warning' };

export const orderSummary = (orders = []) => {
  const paid = orders.filter((order) => order.isPaid);
  return {
    count: orders.length,
    paid: paid.reduce((sum, order) => sum + (Number(order.totalPrice) || 0), 0),
    active: orders.filter((order) => !order.isDelivered).length,
    delivered: orders.filter((order) => order.isDelivered).length,
  };
};

// Aggregate the actual paid order amounts. No synthetic trends or growth rates.
export const monthlyOrderValues = (orders = [], now = new Date()) => {
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return { key: `${date.getFullYear()}-${date.getMonth()}`, label: date.toLocaleDateString('en-US', { month: 'short' }), total: 0 };
  });
  orders.filter((order) => order.isPaid).forEach((order) => {
    const date = new Date(order.paidAt || order.createdAt);
    const month = months.find((item) => item.key === `${date.getFullYear()}-${date.getMonth()}`);
    if (month) month.total += Number(order.totalPrice) || 0;
  });
  return months;
};

export const filterProducts = (products, { brand = '', rating = '', maxPrice = '', inStock = false, sort = 'featured' }) => {
  const result = (products || []).filter((product) =>
    (!brand || product.brand === brand) &&
    (!rating || Number(product.rating) >= Number(rating)) &&
    (maxPrice === '' || Number(product.price) <= Number(maxPrice)) &&
    (!inStock || Number(product.countInStock) > 0)
  );
  const compare = {
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
  }[sort];
  return compare ? result.sort(compare) : result;
};
