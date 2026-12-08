/**
 * Notification Adapter Interface
 */
class NotificationAdapter {
  /**
   * @param {string} recipient  Email address or phone number
   * @param {string} template   Template identifier
   * @param {object} data       Template variables
   * @returns {Promise<void>}
   */
  async send(recipient, template, data) {
    throw new Error('send() not implemented');
  }
}

module.exports = NotificationAdapter;
