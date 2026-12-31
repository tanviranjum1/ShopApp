import React, { useEffect } from "react";
import Directory, { Badge } from "../components/Directory";
import { money } from "../ui/helpers";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Message from "../components/Message";
import Loader from "../components/Loader";
import { listOrders } from "../actions/orderAction";

const OrderListScreen = ({ history }) => {
  const dispatch = useDispatch();

  const orderList = useSelector((state) => state.orderList);
  const { loading, error, orders } = orderList;

  const userLogin = useSelector((state) => state.userLogin);
  const { userInfo } = userLogin;

  useEffect(() => {
    if (userInfo && userInfo.isAdmin) {
      dispatch(listOrders());
    } else {
      history.push("/login");
    }
  }, [dispatch, history, userInfo]);

  if (loading) return <Loader />;
  if (error) return <Message variant="danger">{error}</Message>;

  return (
    <>
      <Directory title="Orders" rows={orders} placeholder="Search orders"
        searchable={o => [o._id, o.user?.name]}
        columns={[
          ['Order', o => <Link to={`/admin/order/${o._id}`}>#{o._id.slice(-6).toUpperCase()}<small>{o.createdAt?.slice(0, 10)}</small></Link>],
          ['Customer', o => o.user?.name || 'Unavailable'],
          ['Total', o => <strong>{money(o.totalPrice)}</strong>],
          ['Payment', o => <><Badge active={o.isPaid}>{o.isPaid ? 'Paid' : 'Unpaid'}</Badge>{o.isPaid && <small>{o.paidAt?.slice(0, 10)}</small>}</>],
          ['Delivery', o => <><Badge active={o.isDelivered}>{o.isDelivered ? 'Delivered' : 'Pending'}</Badge>{o.isDelivered && <small>{o.deliveredAt?.slice(0, 10)}</small>}</>],
          ['Actions', o => <Link className="btn btn-light" to={`/admin/order/${o._id}`}>Details</Link>]
        ]}/>
    </>
  );
};

export default OrderListScreen;
