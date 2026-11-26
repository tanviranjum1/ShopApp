import asyncHandler from "express-async-handler";
import Order from "../models/orderModel.js";
import Product from "../models/productModel.js";
import { canAccessOrder, calculateOrderTotals, normalizeOrderItems } from "../utils/orderValidation.js";

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderitems = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;
  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    res.status(400);
    throw new Error("No order items");
  }

  if (!shippingAddress || !shippingAddress.address || !shippingAddress.city ||
      !shippingAddress.postalCode || !shippingAddress.country || !paymentMethod) {
    res.status(400);
    throw new Error("Shipping address and payment method are required");
  }

  const productIds = orderItems.map((item) => item.product);
  if (productIds.some((id) => !id)) {
    res.status(400);
    throw new Error("Each order item must reference a product");
  }
  const products = await Product.find({ _id: { $in: productIds } });
  let normalizedItems;
  try {
    normalizedItems = normalizeOrderItems(orderItems, products);
  } catch (error) {
    res.status(400);
    throw error;
  }
  const { itemsPrice, shippingPrice, taxPrice, totalPrice } = calculateOrderTotals(normalizedItems);
  const reservedItems = [];
  let createdOrder;
  try {
    for (const item of normalizedItems) {
      const reserved = await Product.findOneAndUpdate(
        { _id: item.product, countInStock: { $gte: item.qty } },
        { $inc: { countInStock: -item.qty } },
        { new: true }
      );
      if (!reserved) {
        const error = new Error(`Insufficient stock for ${item.name}`);
        error.statusCode = 400;
        throw error;
      }
      reservedItems.push(item);
    }
    createdOrder = await new Order({
      orderItems: normalizedItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
    }).save();
  } catch (error) {
    const rollbackResults = await Promise.allSettled(reservedItems.map((item) =>
      Product.updateOne({ _id: item.product }, { $inc: { countInStock: item.qty } })
    ));
    rollbackResults.forEach((result) => {
      if (result.status === "rejected") console.error("Failed to restore reserved product stock:", result.reason.message);
    });
    if (error.statusCode) res.status(error.statusCode);
    throw error;
  }
  res.status(201).json(createdOrder);
});

// @desc    Get order by id
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  // in addition to the order info. get user's name and email associated with order.
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email"
  );

  if (order) {
    if (!canAccessOrder(req.user, order)) {
      res.status(403);
      throw new Error("Not authorized to view this order");
    }
    res.json(order);
  } else {
    res.status(404);
    throw new Error("Order not found");
  }
});

// @desc    Update order to paid
// @route   GET /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = asyncHandler(async (req, res) => {
  // get order by id.
  const order = await Order.findById(req.params.id);

  if (order) {
    if (!req.user.isAdmin && order.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to pay for this order");
    }
    if (order.isPaid) {
      res.status(400);
      throw new Error("Order is already paid");
    }
    if (!req.body || !req.body.id || !req.body.status || !req.body.payer || !req.body.payer.email_address) {
      res.status(400);
      throw new Error("Invalid payment result");
    }
    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentResult = {
      id: req.body.id,
      status: req.body.status,
      update_time: req.body.update_time,
      email_address: req.body.payer.email_address,
    };

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } else {
    res.status(404);
    throw new Error("Order not found");
  }
});

// @desc    Update order to delivered
// @route   GET /api/orders/:id/delivered
// @access  Private/Admin
const updateOrderToDeliver = asyncHandler(async (req, res) => {
  // get order by id.
  const order = await Order.findById(req.params.id);

  if (order) {
    order.isDelivered = true;
    order.deliveredAt = Date.now();

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } else {
    res.status(404);
    throw new Error("Order not found");
  }
});

// @desc    Get logged in user orders.
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  // get order by id.
  const orders = await Order.find({ user: req.user._id });
  res.json(orders);
});

// @desc    Get all orders.
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  // from the user get the id and name.
  const orders = await Order.find({}).populate("user", "id name");
  res.json(orders);
});

export {
  addOrderitems,
  getOrderById,
  updateOrderToPaid,
  getMyOrders,
  getOrders,
  updateOrderToDeliver,
};
