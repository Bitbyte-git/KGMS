const SystemSetting = require('../../modules/users/systemSetting.model');

const SETTINGS = [
  {
    key: 'GST_RATES',
    group: 'TAX',
    label: 'GST Rates',
    description: 'Available GST percentage rates for products and services.',
    value: [
      { rate: 0,  label: '0% (Exempt)' },
      { rate: 5,  label: '5% GST' },
      { rate: 12, label: '12% GST' },
      { rate: 18, label: '18% GST' },
      { rate: 28, label: '28% GST' },
    ],
  },
  {
    key: 'CURRENCY',
    group: 'SYSTEM',
    label: 'Currency',
    value: { code: 'INR', symbol: '₹', locale: 'en-IN' },
    isEditable: false,
  },
  {
    key: 'TIMEZONE',
    group: 'SYSTEM',
    label: 'Application Timezone',
    value: 'Asia/Kolkata',
    isEditable: false,
  },
  {
    key: 'PASSWORD_POLICY',
    group: 'SECURITY',
    label: 'Password Policy',
    value: { minLength: 8, requireUpper: true, requireNumber: true, requireSpecial: true, expiryDays: 0 },
  },
  {
    key: 'SESSION_POLICY',
    group: 'SECURITY',
    label: 'Session Policy',
    value: { singleSession: true, accessTokenExpiry: '15m', refreshTokenExpiry: '7d' },
  },
  {
    key: 'AMC_REMINDER_DAYS',
    group: 'NOTIFICATION',
    label: 'AMC Renewal Reminder Days',
    description: 'Send renewal reminders this many days before expiry.',
    value: [90, 30],
  },
  {
    key: 'WARRANTY_REMINDER_DAYS',
    group: 'NOTIFICATION',
    label: 'Warranty Expiry Reminder Days',
    value: [90, 30],
  },
  {
    key: 'COMPONENT_DUE_ALERT_DAYS',
    group: 'NOTIFICATION',
    label: 'Component Service Due Alert Days',
    description: 'Alert when a component is due within this many days.',
    value: 7,
  },
  {
    key: 'LOW_STOCK_CHECK_HOUR',
    group: 'INVENTORY',
    label: 'Low Stock Check Hour (IST)',
    value: 2,
  },
  {
    key: 'UNITS_OF_MEASURE',
    group: 'INVENTORY',
    label: 'Units of Measure',
    value: [
      { code: 'NOS',  label: 'Numbers' },
      { code: 'SET',  label: 'Set' },
      { code: 'MTR',  label: 'Metres' },
      { code: 'KG',   label: 'Kilograms' },
      { code: 'LTR',  label: 'Litres' },
      { code: 'BOX',  label: 'Box' },
      { code: 'PAIR', label: 'Pair' },
      { code: 'PKT',  label: 'Packet' },
    ],
  },
  {
    key: 'PAYMENT_TERMS_OPTIONS',
    group: 'SYSTEM',
    label: 'Payment Terms Options',
    value: [
      'Advance Payment',
      '50% Advance, 50% on Delivery',
      '100% on Delivery',
      'Net 30 Days',
      'Net 45 Days',
      'Net 60 Days',
    ],
  },
  {
    key: 'DELIVERY_TERMS_OPTIONS',
    group: 'SYSTEM',
    label: 'Delivery Terms Options',
    value: ['Ex-Works', 'Door Delivery', 'F.O.R Destination', 'CIF'],
  },
  {
    key: 'QUOTATION_APPROVAL_THRESHOLD',
    group: 'FINANCE',
    label: 'Quotation Auto-Approval Limit (INR)',
    description: 'Quotations at or below this amount are approved on creation. 0 means every quotation needs approval.',
    value: 0,
  },
  {
    key: 'QUOTATION_VALIDITY_DAYS',
    group: 'SYSTEM',
    label: 'Default Quotation Validity (Days)',
    value: 30,
  },
  {
    key: 'BILLING_ADAPTER_MODE',
    group: 'FINANCE',
    label: 'Billing Adapter Mode',
    description: 'mock = development placeholder. Set to live when API credentials are configured.',
    value: 'mock',
    isEditable: false,
  },
];

const seedSystemSettings = async () => {
  for (const setting of SETTINGS) {
    await SystemSetting.findOneAndUpdate(
      { key: setting.key },
      { $set: setting },
      { upsert: true, new: true }
    );
  }
  console.log(`✓ Seeded ${SETTINGS.length} system settings`);
};

module.exports = seedSystemSettings;
