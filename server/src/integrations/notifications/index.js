const config = require('../../config/env');
const logger = require('../../config/logger');
const ConsoleAdapter = require('./consoleAdapter');

let adapter;

if (config.notification.adapter === 'email') {
  const EmailAdapter = require('./emailAdapter');
  const emailAdapter = new EmailAdapter();
  if (emailAdapter.isReady()) {
    adapter = emailAdapter;
  } else {
    logger.warn('NOTIFICATION_ADAPTER=email but SMTP settings are incomplete. Using console delivery.');
    adapter = new ConsoleAdapter();
  }
} else {
  adapter = new ConsoleAdapter();
}

module.exports = adapter;
