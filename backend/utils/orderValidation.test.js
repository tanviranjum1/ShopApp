import test from 'node:test';
import assert from 'node:assert/strict';
import { canAccessOrder, calculateOrderTotals, normalizeOrderItems } from './orderValidation.js';

const products = [
  { _id: 'product-1', name: 'Headphones', image: '/headphones.png', price: 80, countInStock: 3 },
];

test('order lines use current catalog values rather than client submitted values', () => {
  const items = normalizeOrderItems([
    { product: 'product-1', qty: 2, name: 'Fake name', price: 0.01, image: 'fake.png' },
  ], products);
  assert.deepEqual(items, [{
    product: 'product-1', name: 'Headphones', image: '/headphones.png', price: 80, qty: 2,
  }]);
  assert.deepEqual(calculateOrderTotals(items), {
    itemsPrice: 160, shippingPrice: 0, taxPrice: 24, totalPrice: 184,
  });
});

test('order lines reject empty carts, missing products, and quantities beyond stock', () => {
  assert.throws(() => normalizeOrderItems([], products), /No order items/);
  assert.throws(() => normalizeOrderItems([{ product: 'missing', qty: 1 }], products), /unavailable/);
  assert.throws(() => normalizeOrderItems([{ product: 'product-1', qty: 4 }], products), /quantity/);
  assert.throws(() => normalizeOrderItems([{ product: 'product-1', qty: 1.5 }], products), /quantity/);
});

test('order access is limited to its owner or an administrator', () => {
  const order = { user: 'owner-id' };
  assert.equal(canAccessOrder({ _id: 'owner-id', isAdmin: false }, order), true);
  assert.equal(canAccessOrder({ _id: 'other-id', isAdmin: false }, order), false);
  assert.equal(canAccessOrder({ _id: 'admin-id', isAdmin: true }, order), true);
});
