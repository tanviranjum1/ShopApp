import React from 'react';
import { Link } from 'react-router-dom';
import { money } from '../ui/helpers';
import Icon from './Icon';
import Meta from './Meta';

function State({ complete, date, label, pending }) {
  return <span className={'record-status status-' + (complete ? 'success' : 'warning')}>
    {complete ? label + (date ? ' · ' + date.slice(0, 10) : '') : pending}
  </span>;
}

export default function Receipt({ order, children }) {
  const { shippingAddress, paymentMethod, user, _id } = order;
  const items = order.orderItems || order.cartItems;
  const title = _id ? '#' + _id.slice(-6).toUpperCase() : 'Review your order';
  return <section className="receipt">
    <Meta title={title + ' | E-Shop'} />
    <div className="section-heading">
      <div><p className="eyebrow">{_id ? 'ORDER DETAILS' : 'CHECKOUT'}</p>
        <h1>{title}</h1>{_id && <small className="muted">Order ID · {_id}</small>}
      </div>
      {!_id && <Link className="text-link" to="/cart">Edit cart</Link>}
    </div>
    <div className="receipt-layout">
      <div className="receipt-info">
        <section className="panel">
          <h2><Icon name="truck"/> Shipping</h2>
          {user && <p>{user.name}<br/><a href={'mailto:' + user.email}>{user.email}</a></p>}
          <p>{[shippingAddress.address, shippingAddress.city, shippingAddress.postalCode, shippingAddress.country].filter(Boolean).join(', ')}</p>
          {_id ? <State complete={order.isDelivered} date={order.deliveredAt} label="Delivered" pending="Awaiting delivery"/>
            : <Link className="text-link" to="/shipping">Edit address</Link>}
        </section>
        <section className="panel">
          <h2><Icon name="card"/> Payment</h2>
          <p>{paymentMethod}</p>
          {_id ? <State complete={order.isPaid} date={order.paidAt} label="Paid" pending="Awaiting payment"/>
            : <Link className="text-link" to="/payment">Edit payment</Link>}
        </section>
        <section className="panel receipt-items">
          <h2><Icon name="package"/> Order items</h2>
          {!items.length && <p>No items in this order.</p>}
          {items.map((item, index) => <div key={item._id || index} className="receipt-line">
            <img alt="" src={item.image}/>
            <div><Link to={'/product/' + item.product}>{item.name}</Link><small>{item.qty} × {money(item.price)}</small></div>
            <strong>{money(item.price * item.qty)}</strong>
          </div>)}
        </section>
      </div>
      <aside className="panel receipt-total">
        <h2>Order summary</h2>
        <dl>
          <div><dt>Items</dt><dd>{money(order.itemsPrice)}</dd></div>
          <div><dt>Shipping</dt><dd>{money(order.shippingPrice)}</dd></div>
          <div><dt>Tax</dt><dd>{money(order.taxPrice)}</dd></div>
          <div><dt>Total</dt><dd>{money(order.totalPrice)}</dd></div>
        </dl>
        {children}
      </aside>
    </div>
  </section>;
}
