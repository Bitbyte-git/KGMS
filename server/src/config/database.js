const dns = require('dns');
const mongoose = require('mongoose');
const config = require('./env');
const logger = require('./logger');

// Fix for Node.js on Windows/local networks querying MongoDB Atlas SRV records (querySrv ECONNREFUSED)
if (config.mongodb?.uri && config.mongodb.uri.startsWith('mongodb+srv://')) {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch (dnsErr) {
    logger.warn(`Could not set custom DNS servers for SRV resolution: ${dnsErr.message}`);
  }
}

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongodb.uri, {
      serverSelectionTimeoutMS: 10000,
    });
    logger.info(`MongoDB connected: ${conn.connection.host} (Database: ${conn.connection.name})`);
    return conn;
  } catch (err) {
    logger.error(`MongoDB connection failed: ${err.message}`);
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  logger.info('MongoDB reconnected');
});

module.exports = connectDB;
