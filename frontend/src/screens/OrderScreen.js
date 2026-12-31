import React, { useState, useEffect } from "react";
import Receipt from "../components/Receipt";
import { useDispatch, useSelector } from "react-redux";
import Message from "../components/Message";
import Loader from "../components/Loader";
import { Link } from "react-router-dom";
import {
  getOrderDetails,
  payOrder,
  deliverOrder,
} from "../actions/orderAction";
import axios from "axios";
import apiConfig from "../config";
import { PayPalButton } from "react-paypal-button-v2";
import {
  ORDER_PAY_RESET,
  ORDER_DELIVER_RESET,
} from "../constants/orderConstants";

const OrderScreen = ({ match, history }) => {
  const orderId = match.params.id;

  const dispatch = useDispatch();

  const [sdkReady, setSdkReady] = useState(false);

  const orderDetails = useSelector((state) => state.orderDetails);
  const { order, loading, error } = orderDetails;

  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  const orderPay = useSelector((state) => state.orderPay);
  // just renaming
  const { loading: loadingPay, success: successPay } = orderPay;

  const orderDeliver = useSelector((state) => state.orderDeliver);
  // just renaming
  const { loading: loadingDeliver, success: successDeliver } = orderDeliver;

  useEffect(() => {
    if (!userInfo) {
      history.push("/login");
    }

    const addPayPalScript = async () => {
      try {
        const { data: clientId } = await axios.get(`${apiConfig.API_BASE_URL}/api/config/paypal`);
        
        // Check if we have a valid PayPal client ID
        if (!clientId || clientId === 'test' || clientId === 'sb') {
          console.log('PayPal not configured - skipping PayPal integration');
          setSdkReady(true); // Set to true to avoid blocking the UI
          return;
        }
        
        const script = document.createElement("script");
        script.type = "text/javascript";
        script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}`;
        script.async = true;
        script.onload = () => {
          setSdkReady(true);
        };
        script.onerror = () => {
          console.log('PayPal SDK failed to load - continuing without PayPal');
          setSdkReady(true);
        };
        document.body.appendChild(script);
      } catch (error) {
        console.log('Failed to load PayPal configuration - continuing without PayPal');
        setSdkReady(true);
      }
    };

    if (!order || successPay || successDeliver || order._id !== orderId) {
      dispatch({ type: ORDER_PAY_RESET });
      dispatch({ type: ORDER_DELIVER_RESET });

      dispatch(getOrderDetails(orderId));
    } else if (!order.isPaid) {
      if (!window.paypal) {
        addPayPalScript();
      } else {
        setSdkReady(true);
      }
    }
  }, [dispatch, orderId, successPay, successDeliver, order, history, userInfo]);

  const successPaymentHandler = (paymentResult) => {

    dispatch(payOrder(orderId, paymentResult));
    //
  };

  const deliverHandler = () => {
    dispatch(deliverOrder(order));
  };

  if (error) return <Message variant="danger">{error}</Message>;
  if (loading || !order || order._id !== orderId) return <Loader />;
  const itemsPrice = order.orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  return <>
    <Link className="back-link" to={match.path.startsWith('/admin/') ? '/admin/orderlist' : '/orders'}>← Orders</Link>
    <Receipt order={{ ...order, itemsPrice }}>
      {(orderPay.error || orderDeliver.error) && <Message variant="danger">{orderPay.error || orderDeliver.error}</Message>}
      {!order.isPaid && (loadingPay || !sdkReady ? <Loader /> : window.paypal ?
        <PayPalButton amount={order.totalPrice} onSuccess={successPaymentHandler} /> :
        <p className="muted">PayPal is currently unavailable. Please try again later.</p>)}
      {userInfo?.isAdmin && order.isPaid && !order.isDelivered &&
        <button className="btn btn-primary" disabled={loadingDeliver} onClick={deliverHandler}>
          {loadingDeliver ? "Updating…" : "Mark as delivered"}
        </button>}
    </Receipt>
  </>;
};

export default OrderScreen;
