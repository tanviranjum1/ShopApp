import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { listMyOrders, listOrders } from '../actions/orderAction';
import { usePreferences } from '../context/Preferences';
import { isAdmin, money, monthlyOrderValues, orderStatus, orderSummary } from '../ui/helpers';
import Icon from '../components/Icon';
import Meta from '../components/Meta';

function useOrderData(admin) {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.userLogin);
  const data = useSelector((state) => admin ? state.orderList : state.orderListMy);
  const userId = userInfo && userInfo._id;
  useEffect(() => { dispatch(admin ? listOrders() : listMyOrders()); }, [dispatch, admin, userId]);
  return { ...data, orders: (data && data.orders) || [], refresh: () => dispatch(admin ? listOrders() : listMyOrders()) };
}

const dateLabel = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
const orderLabel = (id) => `#${String(id).slice(-6).toUpperCase()}`;
const Status = ({ order }) => { const status = orderStatus(order); return <span className={`status-pill status-${status.tone}`}><span />{status.label}</span>; };

function OrderRows({ orders, admin = false }) {
  const ordered = orders.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const href = (order) => `${admin ? '/admin' : ''}/order/${order._id}`;
  if (!ordered.length) return <div className="empty-state compact-empty"><Icon name="package" size={32} /><h3>{admin ? 'Your next order starts here.' : 'Your order story is still unwritten.'}</h3><p>{admin ? 'New orders will appear here as customers check out.' : 'Find something you love. We’ll keep track of it here.'}</p><Link to="/" className="text-link">Explore the shop <Icon name="arrow" size={16} /></Link></div>;
  return <><div className="orders-table-wrapper"><table className="orders-table"><caption className="sr-only">{admin ? 'Store orders' : 'Your orders'}</caption><thead><tr><th scope="col">Order</th><th scope="col">{admin ? 'Customer' : 'Placed on'}</th><th scope="col">Status</th><th scope="col" className="amount-cell">Total</th><th scope="col"><span className="sr-only">View order</span></th></tr></thead><tbody>{ordered.map((order) => <tr key={order._id}><td><Link to={href(order)}>{orderLabel(order._id)}</Link>{admin && <small>{dateLabel(order.createdAt)}</small>}</td><td>{admin ? (order.user && order.user.name) || 'Customer' : dateLabel(order.createdAt)}</td><td><Status order={order} /></td><td className="amount-cell">{money(order.totalPrice)}</td><td><Link className="table-arrow" to={href(order)} aria-label={`View order ${orderLabel(order._id)}`}><Icon name="arrow" size={16} /></Link></td></tr>)}</tbody></table></div><div className="order-cards">{ordered.map((order) => <Link className="order-card" to={href(order)} key={order._id}><div><strong>{orderLabel(order._id)}</strong><strong>{money(order.totalPrice)}</strong></div><div><span>{admin ? (order.user && order.user.name) || 'Customer' : dateLabel(order.createdAt)}</span><Status order={order} /></div></Link>)}</div></>;
}

function DataError({ error, refresh }) {
  return <section className="empty-state panel"><Icon name="refresh" size={30} /><h2>We couldn’t load your orders.</h2><p role="alert">{error}</p><button type="button" className="btn btn-primary" onClick={refresh}>Try again</button></section>;
}

export default function DashboardScreen({ location }) {
  const { userInfo } = useSelector((state) => state.userLogin);
  const { saved } = usePreferences();
  const admin = isAdmin(userInfo) && location.pathname.startsWith('/admin');
  const { orders, loading, error, refresh } = useOrderData(admin);
  const summary = orderSummary(orders);
  const months = monthlyOrderValues(orders);
  const maximum = Math.max(1, ...months.map((month) => month.total));
  const recent = orders.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const metrics = [
    ['package', 'Total orders', summary.count, admin ? 'Across your store' : 'Your order history'],
    ['card', admin ? 'Collected' : 'Total spent', money(summary.paid), 'Paid orders, including tax & shipping'],
    ['truck', 'In progress', summary.active, 'Not yet delivered'],
    ['check', 'Delivered', summary.delivered, 'Completed deliveries'],
  ];
  const actions = admin ? [
    ['package', 'Product catalogue', 'Edit products and stock', '/admin/productlist'],
    ['receipt', 'Order management', 'Review payment and delivery', '/admin/orderlist'],
    ['users', 'Customer accounts', 'Manage customers and access', '/admin/userlist'],
  ] : [
    ['package', 'Your orders', 'Follow your latest purchases', '/orders'],
    ['heart', 'Saved for later', `${saved.length} finds on this device`, '/saved'],
    ['settings', 'Account details', 'Keep your information up to date', '/profile'],
  ];
  return <><Meta title={`${admin ? 'Store dashboard' : 'My dashboard'} · E-Shop`} /><div className="dashboard-heading"><div><p className="eyebrow">{admin ? 'STORE WORKSPACE / OVERVIEW' : 'MY ACCOUNT / OVERVIEW'}</p><h1>{admin ? 'Your store, at a glance.' : `Hello, ${(userInfo.name || 'there').split(' ')[0]}.`}</h1><p>{admin ? 'The essentials to keep your store moving.' : 'A little space for everything that’s yours.'}</p></div><Link className="btn btn-primary" to={admin ? '/admin/productlist' : '/'}>{admin ? 'Manage products' : 'Explore the shop'}<Icon name="arrow" size={16} /></Link></div>
    {loading ? <div className="dashboard-loading" role="status"><span className="button-spinner" /> Loading your workspace…</div> : error ? <DataError error={error} refresh={refresh} /> : <>
      <div className="metrics-grid">{metrics.map(([icon, label, value, detail]) => <article className="metric-card" key={label}><div><span>{label}</span><span className="metric-icon"><Icon name={icon} size={18} /></span></div><strong>{value}</strong><small>{detail}</small></article>)}</div>
      <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h2>{admin ? 'Paid order value' : 'Your spending'}</h2><p>Paid orders over the last six months</p></div><span className="pill">6 months</span></div><div className="bar-chart" role="img" aria-label={months.map((month) => `${month.label}: ${money(month.total)}`).join('; ')}>{months.map((month, index) => <div className="chart-column" key={month.key}><span className={`chart-bar ${index === months.length - 1 ? 'latest-bar' : ''}`} style={{ height: `${month.total / maximum * 100}%` }} title={`${month.label}: ${money(month.total)}`} /><span className="chart-label">{month.label}</span></div>)}</div><div className="chart-footnote"><span><span className="status-dot" /> Paid order totals</span><strong>{money(months.reduce((total, month) => total + month.total, 0))}</strong></div></section>
      <section className="panel quick-links-panel"><div className="panel-heading"><div><h2>{admin ? 'Keep things moving' : 'Make yourself at home'}</h2><p>Your most-used shortcuts</p></div><Icon name="bolt" size={20} /></div><div className="quick-links">{actions.map(([icon, title, description, to]) => <Link to={to} key={to}><span className="quick-link-icon"><Icon name={icon} size={20} /></span><span><strong>{title}</strong><small>{description}</small></span><Icon name="chevron" size={16} /></Link>)}</div></section></div>
      <section className="panel recent-orders"><div className="panel-heading"><div><h2>Recent orders</h2><p>{admin ? 'The latest activity in your store' : 'Every purchase, all in one place'}</p></div><Link className="text-link" to={admin ? '/admin/orderlist' : '/orders'}>View all <Icon name="arrow" size={15} /></Link></div><OrderRows orders={recent} admin={admin} /></section>
    </>}
  </>;
}

export function OrdersScreen() {
  const { orders, loading, error, refresh } = useOrderData(false);
  return <><Meta title="My orders · E-Shop" /><div className="section-heading"><div><p className="eyebrow">MY ACCOUNT / ORDERS</p><h1>Your orders<span className="heading-dot">.</span></h1><p>From your first click to your doorstep.</p></div><button className="btn btn-outline-secondary" type="button" disabled={loading} onClick={refresh}><Icon name="refresh" size={16} /> Refresh</button></div>{loading ? <div className="dashboard-loading" role="status">Loading your orders…</div> : error ? <DataError error={error} refresh={refresh} /> : <section className="panel"><OrderRows orders={orders} /></section>}</>;
}
