/* Built-application UI verification. All API responses below are isolated fixtures;
   this script never reads or mutates a production database or payment provider. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '../frontend/build');
const output = path.resolve(__dirname, '../artifacts/ui');
fs.mkdirSync(output, { recursive: true });
const report = { fixtureData: true, checks: [], screenshots: [], accessibility: [], runtimeErrors: [], unexpectedApi: [] };
const products = [
  ['Airpods Wireless Bluetooth Headphones', 'airpods', 'Apple', 89.99, 3, 4.8, 24],
  ['iPhone 11 Pro 256GB Memory', 'phone', 'Apple', 599.99, 10, 4.7, 38],
  ['Cannon EOS 80D DSLR Camera', 'camera', 'Cannon', 929.99, 5, 4.5, 16],
  ['Sony Playstation 4 Pro White Version', 'playstation', 'Sony', 399.99, 10, 4.9, 42],
  ['Logitech G-Series Gaming Mouse', 'mouse', 'Logitech', 49.99, 7, 4.2, 18],
  ['Amazon Echo Dot 3rd Generation', 'alexa', 'Amazon', 29.99, 0, 3.9, 12],
].map(([name, image, brand, price, countInStock, rating, numReviews], index) => ({
  _id: `65000000000000000000000${index + 1}`, name, image: `/images/${image}.jpg`, brand,
  category: 'Electronics', price, countInStock, rating, numReviews, reviews: [],
  description: 'A thoughtfully selected everyday essential for work, play, and everything in between.',
}));
const customer = { _id: '650000000000000000000101', name: 'Alex Morgan', email: 'customer@example.test', isAdmin: false, token: 'ui-fixture-customer' };
const admin = { _id: '650000000000000000000102', name: 'Taylor Reed', email: 'admin@example.test', isAdmin: true, token: 'ui-fixture-admin' };
const now = new Date();
const orders = [1299.99, 849.5, 1799.25, 929.99, 689.98, 399.99, 89.99].map((totalPrice, index) => {
  const createdAt = new Date(now.getFullYear(), now.getMonth() - Math.max(0, 5 - index), 12, 12).toISOString();
  return { _id: `65000000000000000000a00${index + 1}`, user: index % 2 ? { ...customer, name: 'Jordan Lee' } : customer,
    createdAt, paidAt: createdAt, deliveredAt: createdAt, isPaid: index !== 6, isDelivered: index < 4,
    totalPrice, itemsPrice: totalPrice, shippingPrice: 0, taxPrice: 0, paymentMethod: 'PayPal',
    shippingAddress: { address: '10 Example Street', city: 'Sample City', postalCode: '10000', country: 'US' },
    orderItems: [{ ...products[index % products.length], product: products[index % products.length]._id, qty: 1 }],
  };
});
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  let file = path.join(root, pathname);
  if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403).end(); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html');
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
let browser;
let origin;
const contexts = [];
async function check(name, fn) {
  await fn(); report.checks.push({ name, passed: true }); console.log(`PASS ${name}`);
}
async function context({ user = null, theme = 'light', mobile = false } = {}) {
  const ctx = await browser.newContext({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 1000 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, colorScheme: 'light', reducedMotion: 'reduce' });
  contexts.push(ctx);
  await ctx.addInitScript(({ user, theme }) => {
    if (sessionStorage.getItem('ui-fixture-seeded')) return;
    localStorage.clear();
    localStorage.setItem('eshop-theme', JSON.stringify(theme));
    if (user) localStorage.setItem('userInfo', JSON.stringify(user));
    sessionStorage.setItem('ui-fixture-seeded', 'yes');
  }, { user, theme });
  await ctx.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    if (!url.pathname.startsWith('/api/')) return route.continue();
    const send = (data, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) });
    const p = url.pathname;
    const token = request.headers().authorization || '';
    const account = token.includes(admin.token) ? admin : token.includes(customer.token) ? customer : null;
    if (p === '/api/users/login') {
      const body = request.postDataJSON();
      const person = body.email === admin.email ? admin : body.email === customer.email ? customer : null;
      return person && body.password === 'Test-password-42' ? send(person) : send({ message: 'Invalid email or password' }, 401);
    }
    if (p === '/api/products/top') return send(products.slice(0, 3));
    if (p === '/api/products') {
      const keyword = (url.searchParams.get('keyword') || '').toLowerCase();
      if (keyword === 'network-error') return send({ message: 'Preview connection interrupted' }, 503);
      const matches = products.filter(product => product.name.toLowerCase().includes(keyword));
      return send({ products: matches, page: 1, pages: 1 });
    }
    if (p.startsWith('/api/products/')) return send(products.find(product => product._id === p.split('/').pop()) || { message: 'Not found' });
    if (!account) return send({ message: 'Not authorized' }, 401);
    if (p === '/api/orders/myorders') return send(orders.filter((_, index) => index % 2 === 0));
    if (p === '/api/orders') return account.isAdmin ? send(orders) : send({ message: 'Not authorized as an admin' }, 403);
    if (p.startsWith('/api/orders/')) return send(orders.find(order => order._id === p.split('/').pop()) || orders[0]);
    if (p === '/api/users/profile') return send(request.method() === 'PUT' ? { ...account, ...request.postDataJSON() } : account);
    if (p === '/api/users') return account.isAdmin ? send([customer, admin]) : send({ message: 'Not authorized as an admin' }, 403);
    if (p === '/api/users/' + customer._id && account.isAdmin) return send(customer);
    report.unexpectedApi.push(`${request.method()} ${p}`);
    return send({ message: 'Unexpected UI test request' }, 500);
  });
  const page = await ctx.newPage();
  page.on('pageerror', error => report.runtimeErrors.push(error.message));
  return page;
}
async function open(page, pathname, ready) {
  await page.goto(origin + pathname);
  if (ready) await page.locator(ready).first().waitFor();
  await page.waitForLoadState('networkidle');
}
async function screenshot(page, name) {
  await page.evaluate(async () => {
    document.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
    await Promise.all(Array.from(document.images).map(image => image.complete ? Promise.resolve() : new Promise(resolve => { image.onload = resolve; image.onerror = resolve; })));
    await document.fonts.ready;
  });
  await page.screenshot({ path: path.join(output, name + '.png'), fullPage: true, animations: 'disabled' });
  report.screenshots.push({ name: name + '.png', viewport: page.viewportSize(), fullPage: true });
  if (page.viewportSize().width < 681) {
    const viewportName = name + '-viewport.png';
    await page.screenshot({ path: path.join(output, viewportName), fullPage: false, animations: 'disabled' });
    report.screenshots.push({ name: viewportName, viewport: page.viewportSize(), fullPage: false });
  }
}
async function accessibility(page, name) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const results = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return violations.map(({ id, impact, description, nodes }) => ({ id, impact, description, nodes: nodes.map(node => ({ target: node.target, summary: node.failureSummary })) }));
  });
  report.accessibility.push({ screen: name, violations: results });
  console.log(`AXE ${name}: ${results.length} violations`);
}
async function noOverflow(page) {
  const dimensions = await page.evaluate(() => ({ viewport: window.innerWidth, page: document.documentElement.scrollWidth }));
  assert(dimensions.page <= dimensions.viewport + 1, `Horizontal overflow: ${JSON.stringify(dimensions)}`);
}
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ headless: true });
  const shop = await context();
  await open(shop, '/', '.product-card');
  await screenshot(shop, 'storefront-desktop-light');
  await accessibility(shop, 'storefront desktop light');
  await check('catalog images are loaded from bundled assets', async () => {
    assert(await shop.locator('.product-media img').evaluateAll(images => images.length === 6 && images.every(image => image.complete && image.naturalWidth > 0)));
  });
  const phone = await context({ mobile: true });
  await open(phone, '/', '.product-card');
  await screenshot(phone, 'storefront-mobile-light');
  await accessibility(phone, 'storefront mobile light');
  await phone.locator('#catalog').scrollIntoViewIfNeeded();
  await phone.screenshot({ path: path.join(output, 'storefront-mobile-catalog.png'), animations: 'disabled' });
  report.screenshots.push({ name: 'storefront-mobile-catalog.png', viewport: phone.viewportSize(), fullPage: false });
  await phone.evaluate(() => window.scrollTo(0, 0));
  await check('responsive storefront has no page overflow at 320–1440px', async () => {
    for (const width of [320, 375, 390, 768, 1024, 1440]) { await shop.setViewportSize({ width, height: 1000 }); await noOverflow(shop); }
  });
  await check('mobile bottom navigation is visible and usable', async () => {
    assert(await phone.locator('.mobile-bottom-nav').isVisible());
    await phone.locator('.mobile-bottom-nav').getByRole('link', { name: 'Saved', exact: true }).click();
    await phone.getByRole('heading', { name: 'Your saved finds.' }).waitFor();
  });
  await shop.getByRole('button', { name: 'Switch to dark mode' }).click();
  await screenshot(shop, 'storefront-desktop-dark');
  await accessibility(shop, 'storefront desktop dark');
  await check('dark preference survives a reload', async () => {
    await shop.reload(); await shop.locator('.product-card').first().waitFor();
    assert.equal(await shop.locator('html').getAttribute('data-theme'), 'dark');
  });
  await shop.getByRole('button', { name: 'Switch to light mode' }).click();
  await check('wishlist saves, persists and removes without stale quick-add', async () => {
    await shop.getByRole('button', { name: `Save ${products[0].name}`, exact: true }).click();
    await open(shop, '/saved', '.product-card');
    assert.equal(await shop.locator('.product-card').count(), 1);
    assert.equal(await shop.getByRole('button', { name: /Add .* to cart/ }).count(), 0);
    await shop.getByRole('button', { name: `Unsave ${products[0].name}`, exact: true }).click();
    await shop.getByRole('heading', { name: 'Make room for your favourites.' }).waitFor();
  });
  await check('quick-add increments quantities, respects stock and updates cart', async () => {
    await open(shop, '/', '.product-card');
    for (let index = 1; index <= 3; index++) {
      await shop.getByRole('button', { name: `Add ${products[0].name} to cart`, exact: true }).click();
      await shop.locator('.header-actions').getByRole('link', { name: `Cart, ${index} items`, exact: true }).waitFor();
    }
    assert(await shop.getByRole('button', { name: `Maximum quantity of ${products[0].name} is in your cart`, exact: true }).isDisabled());
    await open(shop, '/cart', '.cart-item');
    assert.equal(await shop.getByLabel(`Quantity for ${products[0].name}`).inputValue(), '3');
    await screenshot(shop, 'cart-desktop-light');
    await shop.getByRole('link', { name: 'Continue to checkout' }).click();
    await shop.locator('#email').waitFor();
    assert(new URL(shop.url()).searchParams.get('redirect') === 'shipping');
  });
  const login = await context();
  await open(login, '/login', '#password');
  await screenshot(login, 'login-desktop-light');
  await accessibility(login, 'login desktop light');
  await open(phone, '/login', '#password');
  await screenshot(phone, 'login-mobile-light');
  await accessibility(phone, 'login mobile light');
  await check('login shows field validation, password toggle and API errors', async () => {
    assert.equal(await login.locator('#email').evaluate(element => element.validity.valueMissing), true);
    await login.locator('#email').fill('customer@example.test');
    await login.locator('#password').fill('wrong');
    await login.getByRole('button', { name: 'Show password', exact: true }).click();
    assert.equal(await login.locator('#password').getAttribute('type'), 'text');
    await login.locator('form').getByRole('button', { name: 'Sign in', exact: true }).click();
    await login.getByRole('alert').waitFor();
    assert((await login.getByRole('alert').innerText()).includes('Invalid email or password'));
  });
  await check('customer login opens the customer dashboard', async () => {
    await login.locator('#password').fill('Test-password-42');
    await login.locator('form').getByRole('button', { name: 'Sign in', exact: true }).click();
    await login.locator('.metrics-grid').waitFor();
    assert.equal(new URL(login.url()).pathname, '/dashboard');
  });
  await screenshot(login, 'customer-dashboard-desktop-light');
  await accessibility(login, 'customer dashboard desktop light');
  await check('customer cannot render any admin route or navigation', async () => {
    for (const route of ['/admin/dashboard', '/admin/productlist', '/admin/orderlist', '/admin/userlist']) {
      await open(login, route, '.metrics-grid');
      assert.equal(new URL(login.url()).pathname, '/dashboard');
      assert.equal(await login.locator('.workspace-nav a[href^="/admin"]').count(), 0);
    }
  });
  await check('my orders route works and displays only customer orders', async () => {
    await open(login, '/orders', '.orders-table');
    assert.equal(await login.locator('.orders-table tbody tr').count(), 4);
  });
  await check('guest protected routes preserve intended destination', async () => {
    const guest = await context();
    await open(guest, '/admin/dashboard', '#email');
    assert.equal(new URL(guest.url()).pathname, '/login');
    assert.equal(new URL(guest.url()).searchParams.get('redirect'), '/admin/dashboard');
  });
  const manager = await context({ user: admin, theme: 'dark' });
  await open(manager, '/admin/dashboard', '.metrics-grid');
  await screenshot(manager, 'admin-dashboard-desktop-dark');
  await accessibility(manager, 'admin dashboard desktop dark');
  const managerPhone = await context({ user: admin, theme: 'dark', mobile: true });
  await open(managerPhone, '/admin/dashboard', '.metrics-grid');
  await screenshot(managerPhone, 'admin-dashboard-mobile-dark');
  await accessibility(managerPhone, 'admin dashboard mobile dark');
  await check('admin dashboard uses actual response totals and role navigation', async () => {
    assert.equal(await manager.locator('.workspace-nav a[href="/admin/userlist"]').count(), 1);
    assert.equal(await manager.locator('.metric-card > strong').first().textContent(), '7');
    const total = orders.filter(order => order.isPaid).reduce((sum, order) => sum + order.totalPrice, 0);
    assert((await manager.locator('.metric-card').nth(1).innerText()).includes(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total)));
    assert(await managerPhone.locator('.mobile-bottom-nav').getByRole('link', { name: 'Workspace' }).isVisible());
    await noOverflow(managerPhone);
  });
  await check('search, rating filters, sorting and reset work', async () => {
    await open(shop, '/', '.product-card');
    await shop.getByRole('button', { name: 'Filters', exact: true }).click();
    await shop.getByLabel('Minimum rating').selectOption('4');
    assert.equal(await shop.locator('.product-card').count(), 5);
    await shop.getByLabel('Sort this page').selectOption('price-low');
    assert((await shop.locator('.product-card h3').first().textContent()).includes('Mouse'));
    await shop.getByRole('button', { name: 'Reset filters', exact: true }).click();
    assert.equal(await shop.locator('.product-card').count(), 6);
    await shop.getByLabel('Search electronics').fill('phone');
    await shop.getByRole('button', { name: 'Search products' }).click();
    await shop.waitForURL('**/search/phone');
    await shop.waitForFunction(() => document.querySelectorAll('.product-card').length === 2);
    await shop.getByLabel('Search electronics').fill('no-such-product');
    await shop.getByRole('button', { name: 'Search products' }).click();
    await shop.getByRole('heading', { name: 'No matches just yet.' }).waitFor();
  });
  await check('account, registration and cart layouts work on narrow screens', async () => {
    await open(phone, '/register', '#confirm-password');
    await phone.locator('#name').fill('Test Customer');
    await phone.locator('#email').fill('new@example.test');
    await phone.locator('#password').fill('Test-password-42');
    await phone.locator('#confirm-password').fill('Different-password-42');
    await phone.getByRole('button', { name: 'Create account', exact: true }).click();
    await phone.getByRole('alert').waitFor();
    assert((await phone.getByRole('alert').innerText()).includes('do not match'));
    await accessibility(phone, 'registration mobile light');
    await noOverflow(phone);
    await open(login, '/profile', '#profile-name');
    assert.equal(await login.locator('#profile-name').inputValue(), customer.name);
    await login.setViewportSize({ width: 390, height: 844 });
    await accessibility(login, 'profile mobile light');
    await noOverflow(login);
    await open(shop, '/cart', '.cart-item');
    await shop.setViewportSize({ width: 390, height: 844 });
    await accessibility(shop, 'cart mobile light');
    await noOverflow(shop);
  });
  await check('catalog errors and missing routes render useful recovery states', async () => {
    await open(shop, '/search/network-error', '[role="alert"]');
    assert(await shop.getByRole('button', { name: 'Try again' }).isVisible());
    await open(shop, '/a-page-that-does-not-exist', '.empty-state');
    assert(await shop.getByRole('heading', { name: 'A little off the circuit.' }).isVisible());
  });
  await check('customer can review an order on mobile without submitting payment', async () => {
    const buyer = await context({ user: customer, mobile: true, theme: 'dark' });
    await open(buyer, '/product/' + products[0]._id, '.detail-actions');
    await buyer.getByLabel('Quantity', { exact: true }).selectOption('2');
    await buyer.getByRole('button', { name: 'Add to cart' }).click();
    await buyer.locator('.cart-item').waitFor();
    await buyer.getByRole('link', { name: 'Continue to checkout' }).click();
    for (const [key, value] of Object.entries(orders[0].shippingAddress)) {
      await buyer.locator('#' + key).fill(value);
    }
    await buyer.getByRole('button', { name: 'Continue to payment' }).click();
    await buyer.getByRole('button', { name: 'Review order' }).click();
    await buyer.locator('.receipt-total').waitFor();
    assert.equal(await buyer.locator('.receipt-line strong').innerText(), '$179.98');
    assert.equal(await buyer.locator('.receipt-total dd').last().innerText(), '$206.98');
    await noOverflow(buyer);
    await screenshot(buyer, 'review-mobile-dark');
    await accessibility(buyer, 'review mobile dark');
    await buyer.getByRole('link', { name: 'Edit address' }).click();
    assert.equal(await buyer.locator('#address').inputValue(), orders[0].shippingAddress.address);
  });
  await check('admin lists search and open the right product, account and order', async () => {
    const staff = await context({ user: admin, mobile: true });
    await open(staff, '/admin/productlist/2', '.directory tbody');
    await staff.getByLabel('Search this page').fill('mouse');
    assert.equal(await staff.locator('.directory tbody tr').count(), 1);
    await staff.locator('.record-actions a').click();
    await staff.waitForFunction(() => document.querySelector('#stock')?.value === '7');
    assert.equal(new URL(staff.url()).pathname, '/admin/product/' + products[4]._id + '/edit');
    assert.equal(await staff.locator('#price').inputValue(), '49.99');
    await open(staff, '/admin/userlist', '.directory tbody');
    await staff.getByLabel('Search customers').fill(customer.email);
    await staff.locator('.record-actions a').click();
    await staff.waitForFunction(email => document.querySelector('#email')?.value === email, customer.email);
    await noOverflow(staff);
    await open(staff, '/admin/orderlist', '.directory tbody');
    await staff.getByLabel('Search orders').fill(orders[4]._id);
    await staff.locator('.directory tbody a').first().click();
    await staff.getByRole('button', { name: 'Mark as delivered' }).waitFor();
    await noOverflow(staff);
    await screenshot(staff, 'admin-order-mobile-light');
    await accessibility(staff, 'admin order mobile light');
  });
  assert.deepEqual(report.runtimeErrors, [], 'Uncaught browser errors');
  assert.deepEqual(report.unexpectedApi, [], 'Unexpected API calls');
  const violations = report.accessibility.flatMap(screen => screen.violations.map(violation => ({ screen: screen.screen, ...violation })));
  assert.deepEqual(violations, [], 'WCAG A/AA violations (see report.json)');
  report.passed = true;
})().catch(error => { report.passed = false; report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
  fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(output, 'README.txt'), 'E-Shop UI verification screenshots\n\nThese are captures of the real production frontend build. API data is intercepted with isolated test fixtures; names, reviews, and order statistics shown are not live store records. No real payment or production data was accessed.\nSee report.json for the executed checks, viewports and automated WCAG results.\n');
  if (browser) await browser.close();
  server.close();
});
