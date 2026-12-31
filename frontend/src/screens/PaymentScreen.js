import { Redirect } from "react-router-dom";
import React, { useState } from "react";
import { Form, Button } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import FormContainer from "../components/FormContainer";
import { savePaymentMethod } from "../actions/cartActions";


const PaymentScreen = ({ history }) => {
  const cart = useSelector((state) => state.cart);
  const { shippingAddress } = cart;

  const [paymentMethod, setPaymentMethod] = useState("PayPal");

  const dispatch = useDispatch();

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(savePaymentMethod(paymentMethod));
    history.push("/placeorder");
  };

  if (!shippingAddress.address) return <Redirect to="/shipping" />;
  return (
    <FormContainer title="Payment method" step={2}>
      <Form onSubmit={submitHandler}>
        <div className="choice-box">
          <Form.Check type="radio" label="PayPal or credit card" id="PayPal" name="paymentMethod"
            value="PayPal" checked={paymentMethod === "PayPal"} onChange={e => setPaymentMethod(e.target.value)} />
          <p className="muted">Review your order before continuing to payment.</p>
        </div>
        <Button type="submit" variant="primary">
          Review order
        </Button>
      </Form>
    </FormContainer>
  );
};

export default PaymentScreen;
