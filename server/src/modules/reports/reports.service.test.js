jest.mock('../generator-sales/salesOrder.model', () => ({
  aggregate: jest.fn(),
  countDocuments: jest.fn(),
}));
jest.mock('../quotations/quotation.model', () => ({
  aggregate: jest.fn(),
  find: jest.fn(),
}));
jest.mock('../crm/enquiry.model', () => ({
  countDocuments: jest.fn(),
}));
jest.mock('../service/serviceRequest.model', () => ({
  countDocuments: jest.fn(),
}));
jest.mock('../amc-warranty/amcContract.model', () => ({
  countDocuments: jest.fn(),
}));
jest.mock('../component-lifecycle/installedComponent.model', () => ({
  countDocuments: jest.fn(),
}));
jest.mock('../inventory/stockBalance.model', () => ({}));
jest.mock('../inventory/product.model', () => ({
  find: jest.fn(),
}));
jest.mock('../finance/externalInvoice.model', () => ({
  find: jest.fn(),
}));
jest.mock('../finance/paymentRecord.model', () => ({
  aggregate: jest.fn(),
}));

const SalesOrder = require('../generator-sales/salesOrder.model');
const Quotation = require('../quotations/quotation.model');
const Enquiry = require('../crm/enquiry.model');
const ServiceRequest = require('../service/serviceRequest.model');
const AmcContract = require('../amc-warranty/amcContract.model');
const InstalledComponent = require('../component-lifecycle/installedComponent.model');
const Product = require('../inventory/product.model');
const ExternalInvoice = require('../finance/externalInvoice.model');
const PaymentRecord = require('../finance/paymentRecord.model');
const reportsService = require('./reports.service');

describe('ReportsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('getDashboardMetrics aggregates KPIs, edition revenue, and 6-month trend', async () => {
    const now = new Date();
    SalesOrder.aggregate
      .mockResolvedValueOnce([{ totalRevenue: 500000 }]) // totalRevenueData
      .mockResolvedValueOnce([
        { _id: 'CUMMINS', value: 350000 },
        { _id: 'HONDA', value: 150000 },
      ]) // revenueByEdition
      .mockResolvedValueOnce([
        {
          _id: { year: now.getFullYear(), month: now.getMonth() + 1, edition: 'CUMMINS' },
          total: 200000,
        },
      ]); // monthlyTrendRows

    SalesOrder.countDocuments.mockResolvedValue(4);
    ServiceRequest.countDocuments.mockResolvedValue(3);
    AmcContract.countDocuments.mockResolvedValue(6);
    Enquiry.countDocuments.mockResolvedValue(12);
    Quotation.aggregate.mockResolvedValue([{ totalQuotes: 10, convertedQuotes: 4 }]);
    Product.find.mockReturnValue({
      select: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([]),
      }),
    });
    InstalledComponent.countDocuments.mockResolvedValue(2);
    PaymentRecord.aggregate.mockResolvedValue([
      {
        _id: { year: now.getFullYear(), month: now.getMonth() + 1, edition: 'HONDA' },
        total: 50000,
      },
    ]);

    const result = await reportsService.getDashboardMetrics({ businessEdition: 'CUMMINS' });

    expect(result.kpis).toEqual({
      totalRevenue: 500000,
      generatorsSold: 4,
      activeServiceTickets: 3,
      activeAmcContracts: 6,
      totalEnquiries: 12,
      quotationConversionRate: 40,
      dueComponentsCount: 2,
    });
    expect(result.revenueByEdition).toEqual([
      { name: 'CUMMINS', value: 350000 },
      { name: 'HONDA', value: 150000 },
    ]);
    expect(result.monthlyRevenueTrend).toHaveLength(6);
    const currentBucket = result.monthlyRevenueTrend[result.monthlyRevenueTrend.length - 1];
    expect(currentBucket.CUMMINS).toBe(200000);
    expect(currentBucket.HONDA).toBe(50000);
  });

  it('getTaxSummary computes Tally taxable, CGST/SGST, and grand total from invoices', async () => {
    const mockInvoices = [
      { invoiceNumber: 'INV-001', subtotal: 100000, taxAmount: 18000, totalAmount: 118000 },
      { invoiceNumber: 'INV-002', subtotal: 0, taxAmount: 0, totalAmount: 59000 },
    ];
    ExternalInvoice.find.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue(mockInvoices),
        }),
      }),
    });

    const summary = await reportsService.getTaxSummary(
      { businessEdition: 'CUMMINS' },
      { startDate: '2026-01-01', endDate: '2026-12-31' }
    );

    expect(summary.invoiceCount).toBe(2);
    expect(summary.totalTaxable).toBe(150000);
    expect(summary.totalGst).toBe(27000);
    expect(summary.cgstTotal).toBe(13500);
    expect(summary.sgstTotal).toBe(13500);
    expect(summary.totalInvoiceValue).toBe(177000);
  });

  it('getTaxSummary falls back to accepted/converted quotes when no invoices exist', async () => {
    ExternalInvoice.find.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          lean: jest.fn().mockResolvedValue([]),
        }),
      }),
    });

    const mockQuotes = [
      { subtotal: 10000, totalDiscount: 1000, totalTax: 1620, grandTotal: 10620 },
      { subtotal: 20000, totalDiscount: 0, totalTax: 3600, grandTotal: 23600 },
    ];
    Quotation.find.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(mockQuotes),
      }),
    });

    const summary = await reportsService.getTaxSummary(
      { businessEdition: 'CUMMINS' },
      { startDate: '2026-01-01', endDate: '2026-12-31' }
    );

    expect(summary.totalTaxable).toBe(29000);
    expect(summary.totalGst).toBe(5220);
    expect(summary.totalInvoiceValue).toBe(34220);
    expect(summary.records).toHaveLength(2);
  });
});
