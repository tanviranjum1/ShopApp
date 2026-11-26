import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { config } from './config.js';
import Order from './models/orderModel.js';
import Product from './models/productModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDirectory = path.resolve(__dirname, '..');
const apiUrl = 'http://127.0.0.1:5000';
const frontendUrl = 'http://127.0.0.1:3000';
const credentialsPath = path.join(rootDirectory, '.local-test-credentials.json');
const databaseName = 'el_shop_app_local';

const ensureLocalDatabase = () => {
  const uri = new URL(config.database.uri);
  assert(['localhost', '127.0.0.1', '::1'].includes(uri.hostname), 'Smoke test refuses a non-local MongoDB host');
  assert.equal(uri.pathname, `/${databaseName}`, 'Smoke test requires the dedicated local database');
};

const request = async (baseUrl, endpoint, options = {}) => {
  const response = await fetch(`${baseUrl}${endpoint}`, options);
  const body = await response.text();
  let data = body;
  try { data = JSON.parse(body); } catch {}
  return { response, data };
};

const assertStatus = (result, status, label) => {
  assert.equal(result.response.status, status, `${label}: expected HTTP ${status}, received ${result.response.status}`);
};

const main = async () => {
  ensureLocalDatabase();
  assert(fs.existsSync(credentialsPath), 'Run npm run data:import to create local test accounts first');
  const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
  const adminCredentials = credentials.accounts.find((account) => account.role === 'admin');
  const customerCredentials = credentials.accounts.find((account) => account.role === 'user' && account.email === 'amina@el-shop.local');
  const secondCustomerCredentials = credentials.accounts.find((account) => account.role === 'user' && account.email === 'rafi@el-shop.local');
  assert(adminCredentials && customerCredentials && secondCustomerCredentials, 'Local test accounts are incomplete');

  const health = await request(apiUrl, '/');
  assertStatus(health, 200, 'Backend health');
  assert.match(health.data, /API is running/);

  const browserHeaders = { headers: { Accept: 'text/html' } };
  const frontend = await request(frontendUrl, '/', browserHeaders);
  assertStatus(frontend, 200, 'Frontend home route');
  assert.match(frontend.data, /id="root"/);
  const ordersRoute = await request(frontendUrl, '/orders', browserHeaders);
  assertStatus(ordersRoute, 200, 'Frontend orders route');

  const productList = await request(apiUrl, '/api/products');
  assertStatus(productList, 200, 'Product catalog');
  const knownProduct = productList.data.products.find((product) => product.name === 'Airpods Wireless Bluetooth Headphones');
  assert(knownProduct, 'Seeded Airpods product is missing from the catalog');

  const categories = await request(apiUrl, '/api/products/categories');
  const brands = await request(apiUrl, '/api/products/brands');
  assertStatus(categories, 200, 'Product categories');
  assertStatus(brands, 200, 'Product brands');
  assert(categories.data.includes('Electronics'));
  assert(brands.data.includes('Apple'));

  const filtered = await request(apiUrl, '/api/products?category=Electronics&brand=Apple&minPrice=100&maxPrice=700');
  assertStatus(filtered, 200, 'Catalog filters');
  assert(filtered.data.products.some((product) => product.name === 'iPhone 11 Pro 256GB Memory'));
  assert(!filtered.data.products.some((product) => product.name === 'Airpods Wireless Bluetooth Headphones'));

  const adminLogin = await request(apiUrl, '/api/users/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: adminCredentials.email, password: adminCredentials.password }),
  });
  const customerLogin = await request(apiUrl, '/api/users/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: customerCredentials.email, password: customerCredentials.password }),
  });
  const secondCustomerLogin = await request(apiUrl, '/api/users/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: secondCustomerCredentials.email, password: secondCustomerCredentials.password }),
  });
  assertStatus(adminLogin, 200, 'Admin login');
  assertStatus(customerLogin, 200, 'Customer login');
  assertStatus(secondCustomerLogin, 200, 'Second customer login');
  assert.equal(adminLogin.data.isAdmin, true);
  assert.equal(customerLogin.data.isAdmin, false);

  const adminHeaders = { Authorization: `Bearer ${adminLogin.data.token}` };
  const customerHeaders = { Authorization: `Bearer ${customerLogin.data.token}` };
  const adminUsers = await request(apiUrl, '/api/users', { headers: adminHeaders });
  assertStatus(adminUsers, 200, 'Admin user list');
  assert(adminUsers.data.length >= 3);
  assert(adminUsers.data.every((user) => !Object.hasOwn(user, 'password')));
  const customerCannotListUsers = await request(apiUrl, '/api/users', { headers: customerHeaders });
  assertStatus(customerCannotListUsers, 401, 'Customer admin-route restriction');

  const customerOrders = await request(apiUrl, '/api/orders/myorders', { headers: customerHeaders });
  const secondCustomerOrders = await request(apiUrl, '/api/orders/myorders', { headers: { Authorization: `Bearer ${secondCustomerLogin.data.token}` } });
  const adminOrders = await request(apiUrl, '/api/orders', { headers: adminHeaders });
  assertStatus(customerOrders, 200, 'Customer order history');
  assertStatus(secondCustomerOrders, 200, 'Second customer order history');
  assertStatus(adminOrders, 200, 'Admin order list');
  assert(customerOrders.data.length >= 2);
  assert(secondCustomerOrders.data.length >= 1);
  const anotherCustomersOrder = secondCustomerOrders.data[0];
  const forbiddenOrder = await request(apiUrl, `/api/orders/${anotherCustomersOrder._id}`, { headers: customerHeaders });
  assertStatus(forbiddenOrder, 403, 'Order ownership restriction');

  const unpaidOrder = adminOrders.data.find((order) => !order.isPaid);
  assert(unpaidOrder, 'Seeded unpaid order is missing');
  const normalUserCannotDeliver = await request(apiUrl, `/api/orders/${unpaidOrder._id}/deliver`, {
    method: 'PUT', headers: { ...customerHeaders, 'Content-Type': 'application/json' }, body: '{}',
  });
  assertStatus(normalUserCannotDeliver, 401, 'Customer delivery restriction');

  let smokeOrderId;
  let smokeOrderAddress;
  let smokeProductId;
  let smokeUploadFilename;
  await mongoose.connect(config.database.uri, { useNewUrlParser: true, useUnifiedTopology: true });
  try {
    const currentProduct = await Product.findById(knownProduct._id);
    assert(currentProduct.countInStock > 0, 'Seeded smoke-test product is out of stock');
    smokeProductId = currentProduct._id;
    smokeOrderAddress = `Local smoke test ${Date.now()}`;
    const orderResult = await request(apiUrl, '/api/orders', {
      method: 'POST',
      headers: { ...customerHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderItems: [{ product: String(currentProduct._id), qty: 1, name: 'Forged item', price: 0.01, image: '/forged.png' }],
        shippingAddress: { address: smokeOrderAddress, city: 'Dhaka', postalCode: '1207', country: 'Bangladesh' },
        paymentMethod: 'PayPal', itemsPrice: 0.01, shippingPrice: 0, taxPrice: 0, totalPrice: 0.01,
      }),
    });
    assertStatus(orderResult, 201, 'Checkout API');
    smokeOrderId = orderResult.data._id;
    assert.equal(orderResult.data.orderItems[0].price, currentProduct.price);
    assert.equal(orderResult.data.orderItems[0].name, currentProduct.name);
    assert.equal(orderResult.data.itemsPrice, currentProduct.price);
    assert.equal(orderResult.data.totalPrice, currentProduct.price + 100 + Number((currentProduct.price * 0.15).toFixed(2)));

    const storedProduct = await Product.findById(smokeProductId);
    assert.equal(storedProduct.countInStock, currentProduct.countInStock - 1, 'Checkout should reserve stock');

    const imagePath = path.join(rootDirectory, 'frontend', 'public', 'images', 'airpods.jpg');
    const form = new FormData();
    form.append('image', new Blob([fs.readFileSync(imagePath)], { type: 'image/jpeg' }), 'smoke.jpg');
    const upload = await request(apiUrl, '/api/upload', { method: 'POST', headers: adminHeaders, body: form });
    assertStatus(upload, 200, 'Admin image upload');
    assert.match(upload.data, /^\/uploads\/image-.*\.jpg$/);
    smokeUploadFilename = path.basename(upload.data);
    const uploadedImage = await request(apiUrl, upload.data);
    assertStatus(uploadedImage, 200, 'Uploaded image retrieval');
    console.log('PASS: admin-authenticated JPG upload and retrieval');
  } finally {
    if (smokeOrderId && smokeOrderAddress && smokeProductId) {
      const removed = await Order.deleteOne({
        _id: smokeOrderId,
        user: customerLogin.data._id,
        'shippingAddress.address': smokeOrderAddress,
      });
      if (removed.deletedCount === 1) {
        await Product.updateOne({ _id: smokeProductId }, { $inc: { countInStock: 1 } });
      }
    }
    if (smokeUploadFilename) {
      const uploadedPath = path.join(rootDirectory, 'uploads', smokeUploadFilename);
      if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath);
    }
    await mongoose.disconnect();
  }

  console.log('PASS: local database and backend/frontend HTTP health');
  console.log('PASS: catalog, categories, brands, filters, and seeded image paths');
  console.log('PASS: admin and customer authentication, protected user/admin routes, and order privacy');
  console.log('PASS: checkout ignores client prices/totals and reserves stock (smoke order removed and stock restored)');
};

main().catch((error) => {
  console.error(`FAIL: ${error.message}`);
  process.exitCode = 1;
});
