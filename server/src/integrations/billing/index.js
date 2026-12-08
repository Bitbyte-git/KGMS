const config = require('../../config/env');
const MockBillingAdapter = require('./mockBillingAdapter');

let adapter;

switch (config.billing.adapter) {
  case 'live':
    // TODO: replace with LiveBillingAdapter when API credentials are available
    // const LiveBillingAdapter = require('./liveBillingAdapter');
    // adapter = new LiveBillingAdapter();
    throw new Error('Live billing adapter is not yet configured. Set BILLING_ADAPTER=mock in .env');
  case 'mock':
  default:
    adapter = new MockBillingAdapter();
}

module.exports = adapter;
