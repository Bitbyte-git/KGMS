jest.mock('./externalInvoice.model');
jest.mock('./paymentRecord.model');
jest.mock('./billingSyncLog.model');

const ExternalInvoice = require('./externalInvoice.model');
const PaymentRecord = require('./paymentRecord.model');
const financeService = require('./finance.service');

describe('FinanceService Direct Invoice & Payment Recording', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('createInvoice calculates 18% GST and sets UNPAID status', async () => {
    ExternalInvoice.create.mockImplementation(async (doc) => ({ _id: 'inv-1', ...doc }));

    const result = await financeService.createInvoice({
      businessEdition: 'CUMMINS',
      subtotal: 100000,
    });

    expect(result.subtotal).toBe(100000);
    expect(result.taxAmount).toBe(18000);
    expect(result.totalAmount).toBe(118000);
    expect(result.outstandingAmount).toBe(118000);
    expect(result.status).toBe('UNPAID');
  });

  it('recordPayment updates partial payment status to PARTIAL', async () => {
    const mockInvoice = {
      _id: 'inv-1',
      customer: 'cust-1',
      businessEdition: 'CUMMINS',
      totalAmount: 100000,
      paidAmount: 0,
      outstandingAmount: 100000,
      status: 'UNPAID',
      save: jest.fn().mockResolvedValue(true),
    };
    ExternalInvoice.findById.mockResolvedValue(mockInvoice);
    PaymentRecord.create.mockImplementation(async (doc) => ({ _id: 'pay-1', ...doc }));

    const result = await financeService.recordPayment('inv-1', {
      amount: 40000,
      paymentMode: 'NEFT',
      referenceNumber: 'UTR-12345',
    });

    expect(result.invoice.paidAmount).toBe(40000);
    expect(result.invoice.outstandingAmount).toBe(60000);
    expect(result.invoice.status).toBe('PARTIAL');
    expect(mockInvoice.save).toHaveBeenCalledTimes(1);
  });

  it('recordPayment marks invoice PAID when full balance is cleared', async () => {
    const mockInvoice = {
      _id: 'inv-2',
      customer: 'cust-1',
      businessEdition: 'HONDA',
      totalAmount: 50000,
      paidAmount: 20000,
      outstandingAmount: 30000,
      status: 'PARTIAL',
      save: jest.fn().mockResolvedValue(true),
    };
    ExternalInvoice.findById.mockResolvedValue(mockInvoice);
    PaymentRecord.create.mockImplementation(async (doc) => ({ _id: 'pay-2', ...doc }));

    const result = await financeService.recordPayment('inv-2', {
      amount: 30000,
      paymentMode: 'UPI',
    });

    expect(result.invoice.paidAmount).toBe(50000);
    expect(result.invoice.outstandingAmount).toBe(0);
    expect(result.invoice.status).toBe('PAID');
  });
});
