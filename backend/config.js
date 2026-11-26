import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Keep system/hosting variables authoritative while allowing an ignored
// .env.local to override a checked-out .env for safe local development.
const inheritedEnvKeys = new Set(Object.keys(process.env));
const loadEnvFile = (filePath, localOverride = false) => {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const content = trimmed.startsWith('export ') ? trimmed.slice(7) : trimmed;
    const separator = content.indexOf('=');
    if (separator < 1) return;
    const key = content.slice(0, separator).trim();
    const value = content.slice(separator + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (key && (!inheritedEnvKeys.has(key) || !process.env[key]) && (localOverride || process.env[key] === undefined)) {
      process.env[key] = value;
    }
  });
};

loadEnvFile(path.resolve(__dirname, '..', '.env'));
loadEnvFile(path.resolve(__dirname, '.env'));
loadEnvFile(path.resolve(__dirname, '..', '.env.local'), true);

if (process.env.NODE_ENV === 'production') {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI must be set in production');
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your_jwt_secret_key_here') {
    throw new Error('A secure JWT_SECRET must be set in production');
  }
}

export const config = {
  backend: {
    port: process.env.BACKEND_PORT || process.env.PORT || 5000,
    host: process.env.BACKEND_HOST || '0.0.0.0',
    url: process.env.BACKEND_URL || `http://localhost:${process.env.BACKEND_PORT || process.env.PORT || 5000}`,
  },
  database: {
    uri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/proshop',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your_jwt_secret_key_here',
  },
  paypal: {
    clientId: process.env.PAYPAL_CLIENT_ID || 'test',
  },
  env: process.env.NODE_ENV || 'development',
};

export const getBackendUrl = () => config.backend.url;
export const getBackendPort = () => config.backend.port;
