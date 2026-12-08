const config = require('../../config/env');
const ConsoleAdapter = require('./consoleAdapter');

let adapter;

switch (config.notification.adapter) {
  case 'email':
    // TODO: activate when SMTP credentials are configured
    // const EmailAdapter = require('./emailAdapter');
    // adapter = new EmailAdapter();
    throw new Error('Email notification adapter is not yet configured.');
  case 'console':
  default:
    adapter = new ConsoleAdapter();
}

module.exports = adapter;
