import React from 'react';
import { Spinner } from 'react-bootstrap';

export default function Loader() {
  return <div className="loading-state" role="status">
    <Spinner animation="border" size="sm" /> Loading…
  </div>;
}
