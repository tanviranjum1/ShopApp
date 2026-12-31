import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { money } from '../ui/helpers';
import Icon from '../components/Icon';
import { usePreferences } from '../context/Preferences';
import Message from "../components/Message";
import Loader from "../components/Loader";
import {
  listProductDetails,
  createProductReview,
} from "../actions/productActions";
import { PRODUCT_CREATE_REVIEW_RESET } from "../constants/productConstants";
import Meta from "../components/Meta";

const ProductScreen = ({ history, match }) => {
  const dispatch = useDispatch();

  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const productDetails = useSelector((state) => state.productDetails);
  const { loading, error, product } = productDetails;

  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  const productReviewCreate = useSelector((state) => state.productReviewCreate);
  const {
    success: successProductReview,
    loading: loadingProductReview,
    error: errorProductReview,
  } = productReviewCreate;

  const { saved, toggleSaved } = usePreferences();
  const id = match.params.id;
  const isSaved = saved.some(item => item._id === id);
  useEffect(() => {
    setQty(1);
    setRating("");
    setComment("");
    dispatch({ type: PRODUCT_CREATE_REVIEW_RESET });
    dispatch(listProductDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (successProductReview) {
      setRating("");
      setComment("");
      dispatch(listProductDetails(id));
    }
  }, [dispatch, id, successProductReview]);

  const addToCartHandler = () => {
    history.push(`/cart/${match.params.id}?qty=${qty}`);
  };

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(
      createProductReview(match.params.id, {
        rating,
        comment,
      })
    );
  };

  if (error) return <><Link className="back-link" to="/">← Shop</Link><Message variant="danger">{error}</Message></>;
  if (loading || !product._id) return <Loader />;
  const available = product.countInStock > 0;
  return <section className="detail">
    <Meta title={product.name} />
    <Link className="back-link" to="/"><Icon name="back" size={16}/> All electronics</Link>
    <div className="panel detail-main">
      <div className="detail-photo"><img src={product.image} alt={product.name}/></div>
      <div className="detail-copy">
        <p className="eyebrow">{product.brand} · {product.category}</p>
        <h1>{product.name}</h1>
        <a className="detail-rating" href="#reviews"><Icon name="star" size={17}/>
          {Number(product.rating || 0).toFixed(1)} · {product.numReviews} reviews
        </a>
        <div className="detail-price"><strong>{money(product.price)}</strong>
          <span className={'record-status status-' + (available ? 'success' : 'warning')}>
            {available ? 'In stock' : 'Sold out'}
          </span>
        </div>
        <p className="muted">{product.description}</p>
        <div className="detail-actions">
          {available && <select aria-label="Quantity" className="form-control" value={qty} onChange={e => setQty(e.target.value)}>
            {Array.from({ length: product.countInStock }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>}
          <button className="btn btn-primary" onClick={addToCartHandler} disabled={!available}>
            <Icon name="cart" size={18}/> Add to cart
          </button>
          <button className="btn btn-light" aria-label="Save product" aria-pressed={isSaved} onClick={() => toggleSaved(product)}>
            <Icon name="heart"/>
          </button>
        </div>
      </div>
    </div>
    <div className="detail-reviews" id="reviews">
      <section className="panel">
        <h2>Customer reviews</h2>
        {!product.reviews?.length && <p className="muted">No reviews yet.</p>}
        {product.reviews?.map(review => <article key={review._id}>
          <strong>{review.name}</strong>
          <p className="detail-rating"><Icon name="star" size={16}/>{review.rating}/5 · {review.createdAt?.slice(0, 10)}</p>
          <p>{review.comment}</p>
        </article>)}
      </section>
      {product.demo ? <p>Sample product · Reviews and checkout are unavailable.</p> : <section className="panel">
        <h2>Write a review</h2>
        {successProductReview && <Message variant="success">Review submitted successfully</Message>}
        {errorProductReview && <Message variant="danger">{errorProductReview}</Message>}
        {userInfo ? <form onSubmit={submitHandler}>
          <label htmlFor="rating">Rating</label>
          <select className="form-control" id="rating" required value={rating} onChange={e => setRating(e.target.value)}>
            <option value="">Select a rating</option>
            {['Poor','Fair','Good','Very good','Excellent'].map((label,i) => <option key={label} value={i+1}>{i+1} · {label}</option>)}
          </select>
          <label htmlFor="comment">Comment</label>
          <textarea id="comment" className="form-control" rows={3} required value={comment} onChange={e => setComment(e.target.value)}/>
          <button disabled={loadingProductReview} className="btn btn-primary" type="submit">{loadingProductReview ? 'Submitting…' : 'Submit review'}</button>
        </form> : <Link className="text-link" to={'/login?redirect=/product/' + id}>Sign in to review <Icon name="arrow" size={16}/></Link>}
      </section>}
    </div>
  </section>;
};

export default ProductScreen;
