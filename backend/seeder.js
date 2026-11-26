import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import users from './data/users.js';
import products from './data/products.js';
import User from './models/userModel.js';
import Product from './models/productModel.js';
import Order from './models/orderModel.js';
import { config } from './config.js';
import { calculateOrderTotals } from './utils/orderValidation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const credentialsPath = path.resolve(__dirname, '../.local-test-credentials.json');
const databaseName = 'el_shop_app_local';

const assertIsolatedDatabase = () => {
  let uri;
  try {
    uri = new URL(config.database.uri);
  } catch (error) {
    throw new Error('MONGO_URI must be a valid local MongoDB URI');
  }
  if (!['localhost', '127.0.0.1', '::1'].includes(uri.hostname) || uri.pathname !== `/${databaseName}`) {
    throw new Error(`Refusing to seed. Use a local MongoDB URI for the isolated ${databaseName} database.`);
  }
};

const loadCredentials = () => {
  if (fs.existsSync(credentialsPath)) {
    const saved = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
    const complete = users.every((fixture) => saved.accounts?.some(
      (account) => account.role === fixture.role && account.email === fixture.email && account.password
    ));
    if (complete) return saved;
  }

  const generated = {
    database: databaseName,
    generatedAt: new Date().toISOString(),
    accounts: users.map(({ role, name, email }) => ({
      role,
      name,
      email,
      password: randomBytes(18).toString('hex'),
    })),
  };
  fs.writeFileSync(credentialsPath, `${JSON.stringify(generated, null, 2)}\n`, {
    encoding: 'utf8',
    mode: 0o600,
  });
  return generated;
};

const assertNoFixtureCollisions = async () => {
  for (const fixture of users) {
    const matchingEmail = await User.findOne({ email: fixture.email }).select('+seedKey');
    if (matchingEmail && matchingEmail.seedKey !== fixture.seedKey) {
      throw new Error(`Seed account email ${fixture.email} already belongs to an untagged record; no data was changed.`);
    }
  }

  for (const fixture of products) {
    const matchingName = await Product.findOne({ name: fixture.name }).select('+seedKey');
    const fixtureKey = `local-product-${fixture.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    if (matchingName && matchingName.seedKey !== fixtureKey) {
      throw new Error(`Seed product ${fixture.name} already exists without this seed marker; no data was changed.`);
    }
  }
};

const seedUsers = async (credentials) => {
  const seededUsers = {};
  for (const fixture of users) {
    const account = credentials.accounts.find((entry) => entry.email === fixture.email);
    const passwordHash = await bcrypt.hash(account.password, 10);
    const user = await User.findOneAndUpdate(
      { seedKey: fixture.seedKey },
      {
        $set: {
          name: fixture.name,
          email: fixture.email,
          password: passwordHash,
          isAdmin: fixture.isAdmin,
          seedKey: fixture.seedKey,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    seededUsers[fixture.seedKey] = user;
  }
  return seededUsers;
};

const seedProducts = async (seededUsers) => {
  const customerOne = seededUsers['local-customer-one'];
  const customerTwo = seededUsers['local-customer-two'];
  const seededProducts = {};

  for (const fixture of products) {
    const seedKey = `local-product-${fixture.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const reviews = [
      {
        name: customerOne.name,
        rating: 5,
        comment: 'Works as described and arrived in good condition.',
        user: customerOne._id,
      },
      {
        name: customerTwo.name,
        rating: 4,
        comment: 'Good value for everyday use.',
        user: customerTwo._id,
      },
    ];
    const product = await Product.findOneAndUpdate(
      { seedKey },
      {
        $set: {
          ...fixture,
          seedKey,
          user: seededUsers['local-admin']._id,
          reviews,
          rating: 4.5,
          numReviews: reviews.length,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    seededProducts[fixture.name] = product;
  }
  return seededProducts;
};

const orderFixture = (seedKey, user, selectedProducts, { isPaid, isDelivered }) => {
  const orderItems = selectedProducts.map(({ product, qty }) => ({
    name: product.name,
    qty,
    image: product.image || '/images/placeholder.png',
    price: product.price,
    product: product._id,
  }));
  const totals = calculateOrderTotals(orderItems);
  const paidAt = isPaid ? new Date() : undefined;
  const deliveredAt = isDelivered ? new Date() : undefined;
  return {
    seedKey,
    user: user._id,
    orderItems,
    shippingAddress: {
      address: '12 Sample Road',
      city: 'Dhaka',
      postalCode: '1207',
      country: 'Bangladesh',
    },
    paymentMethod: 'PayPal',
    ...totals,
    isPaid,
    paidAt,
    isDelivered,
    deliveredAt,
    ...(isPaid ? {
      paymentResult: {
        id: `local-seed-${seedKey}`,
        status: 'SYNTHETIC SAMPLE - NOT A PROVIDER PAYMENT',
        update_time: new Date().toISOString(),
        email_address: user.email,
      },
    } : {}),
  };
};

const seedOrders = async (seededUsers, seededProducts) => {
  const airpods = seededProducts['Airpods Wireless Bluetooth Headphones'];
  const phone = seededProducts['iPhone 11 Pro 256GB Memory'];
  const camera = seededProducts['Cannon EOS 80D DSLR Camera'];
  const mouse = seededProducts['Logitech G-Series Gaming Mouse'];
  const fixtures = [
    orderFixture('local-order-unpaid', seededUsers['local-customer-one'], [{ product: airpods, qty: 1 }], {
      isPaid: false,
      isDelivered: false,
    }),
    orderFixture('local-order-awaiting-delivery', seededUsers['local-customer-one'], [
      { product: camera, qty: 1 },
      { product: mouse, qty: 1 },
    ], { isPaid: true, isDelivered: false }),
    orderFixture('local-order-delivered', seededUsers['local-customer-two'], [{ product: phone, qty: 1 }], {
      isPaid: true,
      isDelivered: true,
    }),
  ];

  for (const fixture of fixtures) {
    await Order.findOneAndUpdate(
      { seedKey: fixture.seedKey },
      { $set: fixture },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
  }
};

const main = async () => {
  if (process.argv.includes('-d')) {
    throw new Error('Destructive seeding is disabled. This command only upserts tagged local fixtures.');
  }
  assertIsolatedDatabase();
  const credentials = loadCredentials();
  await mongoose.connect(config.database.uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  try {
    await assertNoFixtureCollisions();
    const seededUsers = await seedUsers(credentials);
    const seededProducts = await seedProducts(seededUsers);
    await seedOrders(seededUsers, seededProducts);
    console.log(`Seeded ${users.length} local accounts, ${products.length} products, and 3 sample orders in ${databaseName}.`);
    console.log('Generated local account passwords are stored in .local-test-credentials.json (ignored by Git).');
  } finally {
    await mongoose.disconnect();
  }
};

main().catch((error) => {
  console.error(error.message);
  mongoose.disconnect().finally(() => { process.exitCode = 1; });
});
