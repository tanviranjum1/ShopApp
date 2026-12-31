import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

const stages = ['Shipping', 'Payment', 'Review'];
export default function CheckoutSteps({ step }) {
  return <nav className="progress-steps" aria-label="Checkout progress">
    {stages.map((stage, index) => index < step - 1
      ? <Link key={stage} to={'/' + stage.toLowerCase()}><b><Icon name="check" size={14}/></b>{stage}</Link>
      : <span key={stage} aria-current={index === step - 1 ? 'step' : undefined}><b>{index + 1}</b>{stage}</span>
    )}
  </nav>;
}
