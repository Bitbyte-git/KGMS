const SalesOrder = require('../generator-sales/salesOrder.model');
const Quotation = require('../quotations/quotation.model');
const Enquiry = require('../crm/enquiry.model');
const ServiceRequest = require('../service/serviceRequest.model');
const AmcContract = require('../amc-warranty/amcContract.model');
const InstalledComponent = require('../component-lifecycle/installedComponent.model');
const StockBalance = require('../inventory/stockBalance.model');
const Product = require('../inventory/product.model');
const ExternalInvoice = require('../finance/externalInvoice.model');
const PaymentRecord = require('../finance/paymentRecord.model');

class ReportsService {
  async getDashboardMetrics(editionFilter = {}) {
    const filter = { ...editionFilter, isDeleted: false };
    const now = new Date();

    const [
      totalRevenueData,
      generatorsSoldCount,
      activeServiceTicketsCount,
      activeAmcContractsCount,
      totalEnquiriesCount,
      quotationStats,
      lowStockProducts,
      dueComponentsCount,
      revenueByEdition,
      monthlyTrendRows,
      monthlyPaymentRows,
    ] = await Promise.all([
      // 1. Total revenue YTD
      SalesOrder.aggregate([
        { $match: { ...filter, status: { $in: ['ALLOCATED', 'DELIVERED', 'COMMISSIONING', 'HANDED_OVER', 'CLOSED'] } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),

      // 2. Generators sold
      SalesOrder.countDocuments({
        ...filter,
        status: { $in: ['ALLOCATED', 'DELIVERED', 'COMMISSIONING', 'HANDED_OVER', 'CLOSED'] },
      }),

      // 3. Active service tickets
      ServiceRequest.countDocuments({
        ...filter,
        status: { $in: ['NEW', 'ASSIGNED', 'SCHEDULED', 'IN_PROGRESS', 'WAITING_FOR_PARTS'] },
      }),

      // 4. Active AMC contracts
      AmcContract.countDocuments({
        ...editionFilter,
        status: 'ACTIVE',
      }),

      // 5. Total enquiries
      Enquiry.countDocuments(filter),

      // 6. Quotation stats
      Quotation.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalQuotes: { $sum: 1 },
            convertedQuotes: {
              $sum: { $cond: [{ $in: ['$status', ['CONVERTED', 'ACCEPTED']] }, 1, 0] },
            },
          },
        },
      ]),

      // 7. Low stock items
      Product.find({ isDeleted: false, ...editionFilter }).select('_id minimumStock purchasePrice').lean(),

      // 8. Overdue components
      InstalledComponent.countDocuments({
        ...editionFilter,
        isDeleted: false,
        status: 'ACTIVE',
        nextServiceDueDate: { $lte: now },
      }),

      // 9. Revenue by edition
      SalesOrder.aggregate([
        { $match: { isDeleted: false, status: { $ne: 'CANCELLED' } } },
        { $group: { _id: '$businessEdition', value: { $sum: '$totalAmount' } } },
      ]),

      // 10. Monthly revenue trend (last 6 months across all editions for consistent chart scale)
      SalesOrder.aggregate([
        {
          $match: {
            isDeleted: false,
            status: { $ne: 'CANCELLED' },
            createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              edition: '$businessEdition',
            },
            total: { $sum: '$totalAmount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),

      // 11. Monthly collected payments (so new payments reflect immediately in the payment month)
      PaymentRecord.aggregate([
        {
          $match: {
            paymentDate: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$paymentDate' },
              month: { $month: '$paymentDate' },
              edition: '$businessEdition',
            },
            total: { $sum: '$amount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trendMap = new Map();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      trendMap.set(key, {
        month: monthNames[d.getMonth()],
        HONDA: 0,
        CUMMINS: 0,
        SOLAR: 0,
      });
    }
    for (const row of [...(monthlyTrendRows || []), ...(monthlyPaymentRows || [])]) {
      const key = `${row._id.year}-${String(row._id.month).padStart(2, '0')}`;
      if (!trendMap.has(key)) {
        trendMap.set(key, {
          month: monthNames[(row._id.month - 1) % 12] || key,
          HONDA: 0,
          CUMMINS: 0,
          SOLAR: 0,
        });
      }
      const entry = trendMap.get(key);
      if (row._id.edition && Object.prototype.hasOwnProperty.call(entry, row._id.edition)) {
        entry[row._id.edition] += row.total || 0;
      }
    }

    const totalRevenue = totalRevenueData[0]?.totalRevenue || 0;
    const quotesTotal = quotationStats[0]?.totalQuotes || 0;
    const quotesConverted = quotationStats[0]?.convertedQuotes || 0;
    const conversionRate = quotesTotal > 0 ? Math.round((quotesConverted / quotesTotal) * 1000) / 10 : 0;

    return {
      kpis: {
        totalRevenue,
        generatorsSold: generatorsSoldCount,
        activeServiceTickets: activeServiceTicketsCount,
        activeAmcContracts: activeAmcContractsCount,
        totalEnquiries: totalEnquiriesCount,
        quotationConversionRate: conversionRate,
        dueComponentsCount,
      },
      revenueByEdition: revenueByEdition.map((e) => ({
        name: e._id,
        value: e.value,
      })),
      monthlyRevenueTrend: Array.from(trendMap.values()),
    };
  }

  async getTaxSummary(editionFilter = {}, dateRange = {}) {
    const filter = { ...editionFilter, status: { $ne: 'CANCELLED' } };
    const startRaw = dateRange.startDate || dateRange.fromDate;
    const endRaw = dateRange.endDate || dateRange.toDate;
    if (startRaw && endRaw) {
      const start = new Date(`${String(startRaw).slice(0, 10)}T00:00:00.000Z`);
      const end = new Date(`${String(endRaw).slice(0, 10)}T23:59:59.999Z`);
      filter.$or = [
        { invoiceDate: { $gte: start, $lte: end } },
        { invoiceDate: { $exists: false }, createdAt: { $gte: start, $lte: end } },
      ];
    }

    const invoices = await ExternalInvoice.find(filter)
      .populate('customer', 'companyName gstin firstName lastName')
      .sort({ invoiceDate: -1, createdAt: -1 })
      .lean();

    if (invoices.length > 0) {
      let totalTaxable = 0;
      let totalGst = 0;
      let totalInvoiceValue = 0;

      const records = invoices.map((inv) => {
        const gross = Number(inv.totalAmount ?? 0);
        const rawSub = Number(inv.subtotal ?? 0);
        const rawTax = Number(inv.taxAmount ?? 0);
        const taxable = rawSub > 0 ? rawSub : gross > 0 ? Math.round((gross / 1.18) * 100) / 100 : 0;
        const gst = rawTax > 0 ? rawTax : Math.max(0, Math.round((gross - taxable) * 100) / 100);
        const cgst = Math.round((gst / 2) * 100) / 100;
        const sgst = Math.round((gst - cgst) * 100) / 100;

        totalTaxable += taxable;
        totalGst += gst;
        totalInvoiceValue += gross || taxable + gst;

        return {
          ...inv,
          taxableAmount: taxable,
          gstAmount: gst,
          cgstAmount: cgst,
          sgstAmount: sgst,
          grandTotal: gross || taxable + gst,
        };
      });

      const cgstTotal = Math.round((totalGst / 2) * 100) / 100;
      const sgstTotal = Math.round((totalGst - cgstTotal) * 100) / 100;

      return {
        records,
        invoiceCount: records.length,
        totalTaxable: Math.round(totalTaxable * 100) / 100,
        totalGst: Math.round(totalGst * 100) / 100,
        cgstTotal,
        sgstTotal,
        totalInvoiceValue: Math.round(totalInvoiceValue * 100) / 100,
      };
    }

    const quoteFilter = { ...editionFilter, status: { $in: ['ACCEPTED', 'CONVERTED'] } };
    if (startRaw && endRaw) {
      quoteFilter.createdAt = {
        $gte: new Date(startRaw),
        $lte: new Date(endRaw),
      };
    }

    const quotes = await Quotation.find(quoteFilter)
      .populate('customer', 'companyName gstin')
      .lean();

    const totalTaxable = quotes.reduce((acc, q) => acc + ((q.subtotal || 0) - (q.totalDiscount || 0)), 0);
    const totalGst = quotes.reduce((acc, q) => acc + (q.totalTax || 0), 0);
    const totalInvoiceValue = quotes.reduce((acc, q) => acc + (q.grandTotal || 0), 0);

    return {
      records: quotes,
      invoiceCount: quotes.length,
      totalTaxable,
      totalGst,
      cgstTotal: Math.round((totalGst / 2) * 100) / 100,
      sgstTotal: Math.round((totalGst - totalGst / 2) * 100) / 100,
      totalInvoiceValue,
    };
  }
}

module.exports = new ReportsService();

