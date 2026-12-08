const app = require('./app');
const connectDB = require('./config/database');
const config = require('./config/env');
const logger = require('./config/logger');

const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  // Start scheduled background jobs (Phase 09)
  const { startScheduler } = require('./jobs/scheduler');
  startScheduler();

  const server = app.listen(config.port, () => {
    logger.info(`
╔══════════════════════════════════════════════════════╗
║        KGMS Energy ERP Server                        ║
╠══════════════════════════════════════════════════════╣
║  Environment : ${config.env.padEnd(37)}║
║  Port        : ${String(config.port).padEnd(37)}║
║  API Base    : http://localhost:${config.port}/api/v1${' '.repeat(37 - String(config.port).length - 8)}║
║  API Docs    : http://localhost:${config.port}/api-docs${' '.repeat(37 - String(config.port).length - 9)}║
╚══════════════════════════════════════════════════════╝
    `);
  });

  // Graceful shutdown
  const shutdown = (signal) => {
    logger.info(`${signal} received – shutting down gracefully`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error(`Unhandled Rejection: ${reason}`);
  });
};

startServer();
