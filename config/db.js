const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');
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

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'scheme_finder',
  ssl: buildSslOptions(),
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_SIZE || 10),
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  dateStrings: true,
  supportBigNumbers: true,
  bigNumberStrings: true
});

// Verify connectivity once at startup without crashing the process. The health
// endpoint reports the current state, so a transient TiDB hiccup can recover.
pool.getConnection()
  .then((connection) => {
    console.log('Database connected successfully');
    connection.release();
  })
  .catch((error) => {
    console.error('Database connection error:', error.message);
    console.error('Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME and SSL settings in .env');
  });

module.exports = pool;
module.exports.buildSslOptions = buildSslOptions;
