import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { listProducts } from '../actions/productActions';
import Product from '../components/Product';
import Paginate from '../components/Paginate';
import Meta from '../components/Meta';
import Icon from '../components/Icon';
import { filterProducts, money } from '../ui/helpers';

const defaults = { brand: '', rating: '', maxPrice: '', inStock: false, sort: 'featured' };
const categories = [
  ['phone', 'phone', 'Phones'], ['laptop', 'laptop', 'Laptops'], ['headphones', 'headphone', 'Audio'],
  ['gamepad', 'playstation', 'Gaming'], ['camera', 'camera', 'Cameras'], ['settings', 'mouse', 'Accessories'],
];

export default function HomeScreen({ match }) {
  let keyword = match.params.keyword || '';
  try { keyword = decodeURIComponent(keyword); } catch (_) { /* Keep malformed URL text readable. */ }
  const pageNumber = match.params.pageNumber || 1;
  const dispatch = useDispatch();
  const { loading, error, products = [], page, pages } = useSelector((state) => state.productList);
  const [filters, setFilters] = useState(defaults);
  const [showFilters, setShowFilters] = useState(false);
  useEffect(() => {
    dispatch(listProducts(encodeURIComponent(keyword), pageNumber));
    setFilters(defaults);
  }, [dispatch, keyword, pageNumber]);
  const filtered = useMemo(() => filterProducts(products, filters), [products, filters]);
  const brands = Array.from(new Set(products.map((product) => product.brand).filter(Boolean))).sort();
  const featured = products.find((product) => /headphone|airpod/i.test(product.name)) || products[0];
  const activeFilters = Boolean(filters.brand || filters.rating || filters.maxPrice !== '' || filters.inStock);
  const update = (name, value) => setFilters((current) => ({ ...current, [name]: value }));
  return <><Meta title={keyword ? `${keyword} · E-Shop` : 'E-Shop · Good tech. Great everyday.'} />
    {!keyword && Number(pageNumber) === 1 && <>
      <section className="shop-hero" aria-labelledby="hero-title">
        <div className="hero-copy"><span className="eyebrow"><span className="status-dot" /> THE EVERYDAY EDIT</span><h1 id="hero-title">Small upgrades.<br /><span>Big possibilities.</span></h1><p>For the way you work, play, and live.<br className="desktop-break" /> Find the tech that feels like you.</p><div className="hero-actions"><a href="#catalog" className="btn btn-primary">Explore the collection <Icon name="arrow" size={17} /></a><Link to="/search/headphone" className="text-link">Find your sound <Icon name="chevron" size={15} /></Link></div><span className="hero-footnote">Less searching. More discovering.</span></div>
        <div className="hero-visual"><div className="hero-orbit" /><span className="hero-visual-label">DESIGNED FOR YOUR EVERYDAY</span>{featured && !loading && !error ? <Link to={`/product/${featured._id}`} className="hero-featured"><img src={featured.image} alt={featured.name} /><span className="hero-product-caption"><span><small>{featured.brand || 'In the collection'}</small><strong>{featured.name}</strong></span><span className="hero-product-price">{money(featured.price)} <Icon name="arrow" size={17} /></span></span></Link> : <div className="hero-placeholder" aria-hidden="true"><Icon name="headphones" size={110} /></div>}<span className="hero-sticker"><Icon name="bolt" size={15} /> A fresh perspective on tech</span></div>
      </section>
      <nav className="category-tiles" aria-label="Explore electronics">{categories.map(([icon, query, label]) => <Link key={query} to={`/search/${query}`}><span><Icon name={icon} size={21} /></span>{label}<Icon name="chevron" size={13} /></Link>)}</nav>
    </>}
    <section id="catalog" className="catalog-section" aria-labelledby="catalog-heading">
      {keyword && <Link to="/" className="back-link"><Icon name="back" size={16} /> All electronics</Link>}
      <div className="section-heading"><div><p className="eyebrow">{keyword ? 'FIND YOUR NEXT FAVOURITE' : 'WELL-CHOSEN. EVERY DAY.'}</p><h2 id="catalog-heading">{keyword ? `Results for “${keyword}”` : 'The everyday essentials'}<span className="heading-dot">.</span></h2><p>{keyword ? 'A little closer to your next upgrade.' : 'Great finds for your desk, your pocket, and everywhere in between.'}</p></div><div className="catalog-controls"><button type="button" className={`btn btn-outline-secondary filter-toggle ${showFilters ? 'is-active' : ''}`} aria-expanded={showFilters} aria-controls="catalog-filters" onClick={() => setShowFilters(!showFilters)}><Icon name="sliders" size={16} /> Filters{activeFilters && <span className="filter-dot" />}</button><label className="sr-only" htmlFor="catalog-sort">Sort this page</label><select id="catalog-sort" className="compact-select" value={filters.sort} onChange={(event) => update('sort', event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></div></div>
      {showFilters && <div id="catalog-filters" className="filter-panel"><div className="filter-panel-heading"><strong>Refine this page</strong><span>Filters and sorting apply to the products on the current page.</span><button type="button" className="text-button" onClick={() => setFilters(defaults)}>Reset filters</button></div><div className="filter-fields"><label>Brand<select value={filters.brand} onChange={(event) => update('brand', event.target.value)}><option value="">All brands</option>{brands.map((brand) => <option key={brand}>{brand}</option>)}</select></label><label>Minimum rating<select value={filters.rating} onChange={(event) => update('rating', event.target.value)}><option value="">Any rating</option><option value="4">4 stars & above</option><option value="3">3 stars & above</option></select></label><label>Maximum price (USD)<input type="number" min="0" step="0.01" placeholder="Any price" value={filters.maxPrice} onChange={(event) => update('maxPrice', event.target.value)} /></label><label className="checkbox-field"><input type="checkbox" checked={filters.inStock} onChange={(event) => update('inStock', event.target.checked)} /> In stock only</label></div></div>}
      <div className="catalog-meta" role="status">{loading ? 'Finding your next upgrade…' : error ? 'Catalog unavailable' : `${filtered.length} products${pages > 1 ? ` · Page ${page || pageNumber} of ${pages}` : ''}${activeFilters ? ' · Filters applied' : ''}`}<span>Prices in USD</span></div>
      {loading ? <div className="product-grid" aria-busy="true" aria-label="Loading products">{Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton-product"><div /><span /><span /><span /></div>)}</div> : error ? <div className="empty-state panel"><Icon name="package" size={32} /><h3>We couldn’t load the collection.</h3><p role="alert">{error}</p><button className="btn btn-primary" onClick={() => dispatch(listProducts(encodeURIComponent(keyword), pageNumber))}><Icon name="refresh" size={16} /> Try again</button></div> : filtered.length === 0 ? <div className="empty-state panel"><Icon name="search" size={36} /><h3>No matches just yet.</h3><p>{activeFilters ? 'Try a different filter or explore the next page.' : 'Try another search or explore all electronics.'}</p>{activeFilters ? <button className="btn btn-primary" onClick={() => setFilters(defaults)}>Reset filters</button> : <Link className="btn btn-primary" to="/">Explore all tech</Link>}</div> : <div className="product-grid">{filtered.map((product) => <Product key={product._id} product={product} />)}</div>}
      {!loading && !error && <div className="catalog-pagination"><Paginate pages={pages} page={page} keyword={keyword ? encodeURIComponent(keyword) : ''} /></div>}
    </section>
    {!keyword && <section className="shop-note"><span className="shop-note-icon"><Icon name="bolt" size={25} /></span><div><h3>A little upgrade goes a long way.</h3><p>Save what catches your eye. Come back when the time is right.</p></div><Link to="/saved" className="text-link">Your saved finds <Icon name="arrow" size={16} /></Link></section>}
  </>;
}
