const BillingAdapter = require('./billingAdapter');
const logger = require('../../config/logger');

/**
 * MockBillingAdapter
 * Returns synthetic invoice and payment data for development.
 * ⚠  This adapter produces MOCK DATA ONLY.
 * Replace with a live adapter once external billing API credentials are configured.
 */
class MockBillingAdapter extends BillingAdapter {
  isMock() { return true; }

  async fetchInvoices(since) {
    logger.warn('[BillingAdapter] MOCK MODE – returning synthetic invoices. Not real data.');
    const now = new Date();
    return [
      {
        externalId:    'MOCK-INV-001',
        invoiceNumber: 'INV/2026/0001',
        customerRef:   null,
        invoiceDate:   new Date(now.getFullYear(), now.getMonth(), 1),
        dueDate:       new Date(now.getFullYear(), now.getMonth() + 1, 1),
        subtotal:      85000,
        taxAmount:     15300,
        totalAmount:   100300,
        paidAmount:    100300,
        outstandingAmount: 0,
        status:        'PAID',
      },
      {
        externalId:    'MOCK-INV-002',
        invoiceNumber: 'INV/2026/0002',
        customerRef:   null,
        invoiceDate:   new Date(now.getFullYear(), now.getMonth(), 10),
        dueDate:       new Date(now.getFullYear(), now.getMonth() + 1, 10),
        subtotal:      120000,
        taxAmount:     21600,
        totalAmount:   141600,
        paidAmount:    0,
        outstandingAmount: 141600,
        status:        'UNPAID',
      },
    ];
  }

  async fetchPayments(since) {
    logger.warn('[BillingAdapter] MOCK MODE – returning synthetic payments. Not real data.');
    return [
      {
        externalPaymentId: 'MOCK-PAY-001',
        invoiceRef:        'MOCK-INV-001',
        amount:            100300,
        paymentDate:       new Date(),
        paymentMode:       'NEFT',
        referenceNumber:   'NEFT20261101',
      },
    ];
  }
}

module.exports = MockBillingAdapter;
