import React from 'react';
import Meta from './Meta';
import CheckoutSteps from './CheckoutSteps';

export default function FormContainer({ children, title, step, wide }) {
  return <section className={`editor ${wide ? 'editor-wide' : ''}`}>
    <Meta title={title + ' | E-Shop'} />
    {step && <CheckoutSteps step={step} />}
    <div className="panel">
      <p className="eyebrow">{step ? 'CHECKOUT' : 'STORE WORKSPACE'}</p>
      <h1>{title}</h1>
      {children}
    </div>
  </section>;
}
