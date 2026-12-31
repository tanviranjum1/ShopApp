import React, { useEffect } from "react";
import Receipt from "../components/Receipt";
import { useDispatch, useSelector } from "react-redux";
import Message from "../components/Message";
import CheckoutSteps from "../components/CheckoutSteps";
import { Redirect } from "react-router-dom";
import { createOrder } from "../actions/orderAction";
import { ORDER_CREATE_RESET } from "../constants/orderConstants";
import { USER_DETAILS_RESET } from "../constants/userConstant";

const PlaceOrderScreen = ({ history }) => {
  const dispatch = useDispatch();

  const cart = { ...useSelector((state) => state.cart) };

  // for two decimal places.
  const addDecimals = (num) => {
    return (Math.round(num * 100) / 100).toFixed(2);
  };

  //Calculate prices.
  cart.itemsPrice = addDecimals(
    cart.cartItems.reduce((acc, item) => acc + item.price * item.qty, 0)
  );

  cart.shippingPrice = addDecimals(cart.itemsPrice > 100 ? 0 : 100);

  cart.taxPrice = addDecimals(Number((0.15 * cart.itemsPrice).toFixed(2)));

  cart.totalPrice = (
    Number(cart.itemsPrice) +
    Number(cart.shippingPrice) +
    Number(cart.taxPrice)
  ).toFixed(2);

  const orderCreate = useSelector((state) => state.orderCreate);
  const { order, success, error } = orderCreate;

  useEffect(() => {
    if (success && order && order._id) {
      history.push(`/order/${order._id}`);
      dispatch({ type: USER_DETAILS_RESET });
      dispatch({ type: ORDER_CREATE_RESET });
    }
  }, [history, success, dispatch, order]);

  const placeOrderHandler = () => {
    dispatch(
      createOrder({
        orderItems: cart.cartItems,
        shippingAddress: cart.shippingAddress,
        paymentMethod: cart.paymentMethod,
        itemsPrice: cart.itemsPrice,
        shippingPrice: cart.shippingPrice,
        taxPrice: cart.taxPrice,
        totalPrice: cart.totalPrice,
      })
    );
  };

  if (!cart.shippingAddress.address) return <Redirect to="/shipping" />;
  if (!cart.paymentMethod) return <Redirect to="/payment" />;
  return <>
    <CheckoutSteps step={3} />
    <Receipt order={cart}>
      {error && <Message variant="danger">{error}</Message>}
      <button className="btn btn-primary" disabled={!cart.cartItems.length || orderCreate.loading}
        onClick={placeOrderHandler}>{orderCreate.loading ? 'Placing order…' : 'Place order'}</button>
    </Receipt>
  </>;
};

export default PlaceOrderScreen;
