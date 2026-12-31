import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, removeFromCart } from '../actions/cartActions';
import { money } from '../ui/helpers';
import Icon from '../components/Icon';
import Meta from '../components/Meta';

export default function CartScreen({ match, location, history }) {
  const dispatch = useDispatch();
  const { cartItems = [] } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.userLogin);
  const [error, setError] = useState('');
  const [pending, setPending] = useState('');
  const productId = match.params.id;
  const quantity = Math.max(1, Math.floor(Number(new URLSearchParams(location.search).get('qty')) || 1));
  useEffect(() => {
    if (!productId) return undefined;
    let active = true;
    dispatch(addToCart(productId, quantity)).then(() => { if (active) history.replace('/cart'); }).catch(() => { if (active) setError('We could not add that item. Please try again from its product page.'); });
    return () => { active = false; };
  }, [dispatch, productId, quantity, history]);
  const changeQuantity = async (id, qty) => {
    setError(''); setPending(id);
    try { await dispatch(addToCart(id, qty)); }
    catch (_) { setError('We could not update the quantity. Please try again.'); }
    finally { setPending(''); }
  };
  const count = cartItems.reduce((total, item) => total + Number(item.qty), 0);
  const subtotal = cartItems.reduce((total, item) => total + Number(item.qty) * Number(item.price), 0);
  return <><Meta title="Your cart · E-Shop" /><div className="section-heading"><div><p className="eyebrow">SHOPPING CART</p><h1>Your shopping bag<span className="heading-dot">.</span></h1><p>{count} {count === 1 ? 'item' : 'items'} in your bag.</p></div><Link className="text-link" to="/"><Icon name="back" size={16} /> Keep exploring</Link></div>{error && <div className="alert alert-danger" role="alert">{error}</div>}<div className="cart-layout"><section className="panel cart-items" aria-label="Shopping bag items">{cartItems.length === 0 ? <div className="empty-state"><Icon name="cart" size={38} /><h2>Your bag is taking a breather.</h2><p>Let’s find something that makes your everyday better.</p><Link className="btn btn-primary" to="/">Explore the shop <Icon name="arrow" size={16} /></Link></div> : cartItems.map((item) => <article className="cart-item" key={item.product}><Link to={`/product/${item.product}`} className="cart-item-image"><img src={item.image} alt={item.name} /></Link><div className="cart-item-info"><Link to={`/product/${item.product}`}><h2>{item.name}</h2></Link><span className="muted">{money(item.price)} each</span><div className="cart-item-controls"><label className="sr-only" htmlFor={`qty-${item.product}`}>Quantity for {item.name}</label><select id={`qty-${item.product}`} className="compact-select" value={item.qty} disabled={pending === item.product} onChange={(event) => changeQuantity(item.product, Number(event.target.value))}>{Array.from({ length: Math.max(1, Number(item.countInStock), Number(item.qty)) }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select><button type="button" className="text-button remove-item" aria-label={`Remove ${item.name}`} disabled={pending === item.product} onClick={() => dispatch(removeFromCart(item.product))}><Icon name="trash" size={15} /> Remove</button></div></div><strong className="cart-item-total">{money(Number(item.price) * Number(item.qty))}</strong></article>)}</section><aside className="panel cart-summary"><h2>Order summary</h2><div><span>Items ({count})</span><strong>{money(subtotal)}</strong></div><p className="muted">Shipping and tax are calculated at checkout.</p><div className="summary-total"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>{cartItems.some(item => String(item.product).startsWith("demo-")) ? <p role="status">Sample cart · Remove demo products to check out.</p> : cartItems.length ? <Link className="btn btn-primary" to={userInfo ? '/shipping' : '/login?redirect=shipping'}>Continue to checkout <Icon name="arrow" size={17} /></Link> : <button className="btn btn-primary" disabled>Continue to checkout</button>}<p className="summary-note"><Icon name="package" size={16} /> Review your order before payment.</p></aside></div></>;
}
