const nodemailer = require('nodemailer');
const NotificationAdapter = require('./notificationAdapter');
const config = require('../../config/env');
const logger = require('../../config/logger');

class EmailAdapter extends NotificationAdapter {
  constructor() {
    super();
    const { host, port, user, pass, from } = config.notification.smtp;
    this.from = from;
    this.ready = Boolean(host && user && pass);
    this.transporter = this.ready
      ? nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: { user, pass },
        })
      : null;
  }

  isReady() {
    return this.ready;
  }

  async send(recipient, template, data) {
    const message = recipient && typeof recipient === 'object'
      ? recipient
      : { to: recipient, subject: template, body: data?.body || '' };

    if (!this.transporter) {
      logger.warn('[Notification:email] SMTP is not configured. Message was not sent.');
      return;
    }

    await this.transporter.sendMail({
      from: this.from,
      to: message.to,
      subject: message.subject || 'KGMS Energy ERP',
      text: message.body || '',
    });
  }
}

module.exports = EmailAdapter;
