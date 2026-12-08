const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });
require('dotenv').config();

const required = (key) => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
};

const optional = (key, defaultValue = '') => process.env[key] || defaultValue;

const config = {
  env: optional('NODE_ENV', 'development'),
  port: parseInt(optional('PORT', '5000'), 10),
  isProduction: process.env.NODE_ENV === 'production',

  mongodb: {
    uri: required('MONGODB_URI'),
  },

  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET'),
    refreshSecret: required('JWT_REFRESH_SECRET'),
    accessExpiresIn: optional('JWT_ACCESS_EXPIRES_IN', '15m'),
    refreshExpiresIn: optional('JWT_REFRESH_EXPIRES_IN', '7d'),
  },

  cors: {
    clientUrl: optional('CLIENT_URL', 'http://localhost:5173'),
  },

  storage: {
    adapter: optional('STORAGE_ADAPTER', 'local'),
    localUploadDir: optional('LOCAL_UPLOAD_DIR', 'uploads'),
    aws: {
      accessKeyId: optional('AWS_ACCESS_KEY_ID'),
      secretAccessKey: optional('AWS_SECRET_ACCESS_KEY'),
      region: optional('AWS_REGION'),
      bucket: optional('AWS_BUCKET_NAME'),
    },
  },

  notification: {
    adapter: optional('NOTIFICATION_ADAPTER', 'console'),
    smtp: {
      host: optional('SMTP_HOST'),
      port: parseInt(optional('SMTP_PORT', '587'), 10),
      user: optional('SMTP_USER'),
      pass: optional('SMTP_PASS'),
      from: optional('SMTP_FROM', 'noreply@kgmsenergy.com'),
    },
  },

  billing: {
    adapter: optional('BILLING_ADAPTER', 'mock'),
    apiUrl: optional('BILLING_API_URL'),
    apiKey: optional('BILLING_API_KEY'),
  },

  seed: {
    adminEmail: optional('SEED_ADMIN_EMAIL', 'admin@kgmsenergy.com'),
    adminPassword: optional('SEED_ADMIN_PASSWORD', 'Admin@12345'),
    adminFirstName: optional('SEED_ADMIN_FIRST_NAME', 'Super'),
    adminLastName: optional('SEED_ADMIN_LAST_NAME', 'Admin'),
  },
};

module.exports = config;
