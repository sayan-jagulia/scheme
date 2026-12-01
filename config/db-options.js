const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

function buildSslOptions() {
  if (process.env.DB_SSL !== 'true') return undefined;
  const options = {
    minVersion: 'TLSv1.2',
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true'
  };
  if (process.env.DB_CA_PATH) {
    options.ca = fs.readFileSync(path.resolve(process.env.DB_CA_PATH));
  }
  return options;
}

function databaseOptions() {
  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'scheme_finder',
    ssl: buildSslOptions(),
    charset: 'utf8mb4'
  };
}

module.exports = { databaseOptions, buildSslOptions };
