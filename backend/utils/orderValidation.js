export const normalizeOrderItems = (items, products) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('No order items');
  }

  return items.map((item) => {
    const product = products.find((candidate) => candidate._id.toString() === String(item.product));
    const qty = Number(item.qty);
    if (!product) throw new Error('One or more products are unavailable');
    if (!Number.isInteger(qty) || qty < 1 || qty > product.countInStock) {
      throw new Error(`Invalid quantity for ${product.name}`);
    }
    return {
      product: product._id,
      name: product.name,
      image: product.image || '/images/placeholder.png',
      price: product.price,
      qty,
    };
  });
};

export const calculateOrderTotals = (items) => {
  const itemsPrice = Number(items.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2));
  const shippingPrice = itemsPrice > 100 ? 0 : 100;
  const taxPrice = Number((itemsPrice * 0.15).toFixed(2));
  return {
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice: Number((itemsPrice + shippingPrice + taxPrice).toFixed(2)),
  };
};

export const canAccessOrder = (user, order) =>
  Boolean(user && order && (user.isAdmin || String(order.user._id || order.user) === user._id.toString()));
