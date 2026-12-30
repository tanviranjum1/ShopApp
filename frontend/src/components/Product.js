import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../actions/cartActions';
import { usePreferences } from '../context/Preferences';
import { money } from '../ui/helpers';
import Icon from './Icon';

export default function Product({ product, savedSnapshot = false }) {
  const dispatch = useDispatch();
  const { saved, toggleSaved } = usePreferences();
  const { cartItems = [] } = useSelector((state) => state.cart);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState('');
  const [failedImage, setFailedImage] = useState(false);
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  const isSaved = saved.some((item) => item._id === product._id);
  const quantity = Number((cartItems.find((item) => item.product === product._id) || {}).qty) || 0;
  const stock = Number(product.countInStock) || 0;
  const atLimit = quantity >= stock;
  const add = async () => {
    if (pending || atLimit) return;
    setPending(true);
    try {
      await dispatch(addToCart(product._id, quantity + 1));
      if (mounted.current) setNotice('Added to your cart');
    } catch (_) { if (mounted.current) setNotice('Could not add item. Please try again.'); }
    finally { if (mounted.current) setPending(false); }
  };
  return <article className="product-card">
    <div className="product-media">
      <Link to={`/product/${product._id}`} className="product-image-link" aria-label={`View ${product.name}`}>
        {product.image && !failedImage ? <img src={product.image} alt={product.name} loading="lazy" decoding="async" onError={() => setFailedImage(true)} /> : <span className="image-fallback"><Icon name="package" size={42} /><span>Image unavailable</span></span>}
      </Link>
      {stock === 0 && !savedSnapshot && <span className="stock-badge">Out of stock</span>}
      <button type="button" className={`save-button ${isSaved ? 'is-saved' : ''}`} onClick={() => toggleSaved(product)} aria-pressed={isSaved} aria-label={`${isSaved ? 'Unsave' : 'Save'} ${product.name}`}><Icon name="heart" size={18} /></button>
    </div>
    <div className="product-info"><span className="product-brand">{product.brand || 'Electronics'}</span><h3><Link to={`/product/${product._id}`}>{product.name}</Link></h3>
      <div className="product-rating"><Icon name="star" size={14} /><span>{Number(product.rating || 0).toFixed(1)}</span><span className="muted">({Number(product.numReviews) || 0} reviews)</span></div>
      <div className="product-bottom"><strong className="product-price">{money(product.price)}</strong>{savedSnapshot ? <Link className="quick-add" to={`/product/${product._id}`} aria-label={`Check current price and availability for ${product.name}`}><Icon name="arrow" size={18} /></Link> : <button className="quick-add" type="button" onClick={add} disabled={pending || atLimit} aria-label={stock === 0 ? `${product.name} is out of stock` : atLimit ? `Maximum quantity of ${product.name} is in your cart` : `Add ${product.name} to cart`}>{pending ? <span className="button-spinner" /> : <Icon name={atLimit && stock > 0 ? 'check' : 'plus'} size={18} />}</button>}</div>
      <span className="product-notice" role="status">{notice}</span>
    </div>
  </article>;
}
