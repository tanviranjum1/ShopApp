import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomBytes } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '..', '.env.local');

if (fs.existsSync(envPath)) {
  console.log('.env.local already exists; leaving it unchanged.');
} else {
  const envContent = `NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/el_shop_app_local
JWT_SECRET=${randomBytes(64).toString('hex')}
PAYPAL_CLIENT_ID=test
BACKEND_PORT=5000
FRONTEND_PORT=3000
`;
  fs.writeFileSync(envPath, envContent, { flag: 'wx' });
  console.log('Created .env.local for local development.');
}

console.log('Start MongoDB locally, then seed with npm run data:import.');
