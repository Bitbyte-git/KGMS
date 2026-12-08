const NotificationAdapter = require('./notificationAdapter');
const logger = require('../../config/logger');

/**
 * ConsoleAdapter – logs notifications to the console.
 * Used in development. Notifications are always saved to the DB first;
 * this adapter only handles external delivery.
 */
class ConsoleAdapter extends NotificationAdapter {
  async send(recipient, template, data) {
    logger.debug(`[Notification:console] → ${recipient} | template: ${template} | data: ${JSON.stringify(data)}`);
  }
}

module.exports = ConsoleAdapter;
