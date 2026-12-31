import React from 'react';
import { Link } from 'react-router-dom';
import { usePreferences } from '../context/Preferences';
import Product from '../components/Product';
import Icon from '../components/Icon';
import Meta from '../components/Meta';

export default function SavedScreen() {
  const { saved } = usePreferences();
  return <><Meta title="Saved items · E-Shop" /><div className="section-heading"><div><p className="eyebrow">WISHLIST</p><h1>Your saved finds<span className="heading-dot">.</span></h1><p>Saved on this device. Current price and availability are confirmed on the product page.</p></div><span className="pill">{saved.length} {saved.length === 1 ? 'item' : 'items'}</span></div>{saved.length ? <div className="product-grid">{saved.map((product) => <Product key={product._id} product={product} savedSnapshot />)}</div> : <section className="empty-state panel"><Icon name="heart" size={38} /><h2>Make room for your favourites.</h2><p>Tap the heart on any product to save it here.</p><Link className="btn btn-primary" to="/">Discover the collection <Icon name="arrow" size={16} /></Link></section>}</>;
}
