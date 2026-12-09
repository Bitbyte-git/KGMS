const ExternalInvoice = require('./externalInvoice.model');
const PaymentRecord = require('./paymentRecord.model');
const BillingSyncLog = require('./billingSyncLog.model');
const billingAdapter = require('../../integrations/billing');
const { buildPaginationOptions, buildPaginationMeta } = require('../../utils/pagination');

class FinanceService {
  async listInvoices(query = {}, editionFilter = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { ...editionFilter };

    if (query.status) filter.status = query.status;
    if (query.customer) filter.customer = query.customer;

    if (query.search) {
      filter.$or = [
        { invoiceNumber: new RegExp(query.search.trim(), 'i') },
        { externalId: new RegExp(query.search.trim(), 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      ExternalInvoice.find(filter)
        .populate('customer', 'customerId firstName lastName companyName mobile')
        .populate('salesOrder', 'orderNumber status')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      ExternalInvoice.countDocuments(filter),
    ]);

    const invoiceIds = items.map((i) => i._id);
    const payments = invoiceIds.length
      ? await PaymentRecord.find({ invoice: { $in: invoiceIds } })
          .sort({ paymentDate: -1, createdAt: -1 })
          .lean()
      : [];
    const paymentsByInvoice = new Map();
    for (const p of payments) {
      const key = String(p.invoice);
      if (!paymentsByInvoice.has(key)) paymentsByInvoice.set(key, []);
      paymentsByInvoice.get(key).push(p);
    }

    const itemsWithPayments = items.map((inv) => ({
      ...inv,
      payments: paymentsByInvoice.get(String(inv._id)) || [],
    }));

    return {
      items: itemsWithPayments,
      meta: buildPaginationMeta(total, page, limit),
      isMockMode: billingAdapter.isMock(),
    };
  }

  async getReceivablesSummary(editionFilter = {}) {
    const filter = { ...editionFilter };
    const aggregates = await ExternalInvoice.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalInvoiced: { $sum: '$totalAmount' },
          totalCollected: { $sum: '$paidAmount' },
          totalOutstanding: { $sum: '$outstandingAmount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const result = aggregates[0] || {
      totalInvoiced: 0,
      totalCollected: 0,
      totalOutstanding: 0,
      count: 0,
    };

    return {
      ...result,
      isMockMode: billingAdapter.isMock(),
    };
  }

  csvCell(value) {
    const text = value == null ? '' : String(value);
    if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
    return text;
  }

  async exportInvoicesCsv(editionFilter = {}) {
    const items = await ExternalInvoice.find(editionFilter)
      .populate('customer', 'companyName firstName lastName gstin')
      .sort({ invoiceDate: -1 })
      .lean();

    const header = [
      'Invoice Number',
      'Invoice Date',
      'Customer',
      'GSTIN',
      'Edition',
      'Taxable Amount',
      'Tax Amount',
      'Total Amount',
      'Paid Amount',
      'Outstanding',
      'Status',
    ];
    const lines = [header.join(',')];
    for (const invoice of items) {
      const customer = invoice.customer?.companyName
        || `${invoice.customer?.firstName || ''} ${invoice.customer?.lastName || ''}`.trim();
      lines.push([
        invoice.invoiceNumber,
        invoice.invoiceDate ? new Date(invoice.invoiceDate).toISOString().slice(0, 10) : '',
        customer,
        invoice.customer?.gstin || '',
        invoice.businessEdition || '',
        invoice.subtotal || 0,
        invoice.taxAmount || 0,
        invoice.totalAmount || 0,
        invoice.paidAmount || 0,
        invoice.outstandingAmount || 0,
        invoice.status || '',
      ].map((cell) => this.csvCell(cell)).join(','));
    }
    return lines.join('\n');
  }

  async syncWithBilling(userId) {
    const startTime = new Date();
    try {
      const invoices = await billingAdapter.fetchInvoices();
      let recordsCreated = 0;
      let recordsUpdated = 0;

      for (const inv of invoices) {
        const existing = await ExternalInvoice.findOne({ externalId: inv.externalId });
        if (existing) {
          existing.paidAmount = inv.paidAmount;
          existing.outstandingAmount = inv.outstandingAmount;
          existing.status = inv.status;
          existing.syncedAt = new Date();
          await existing.save();
          recordsUpdated += 1;
        } else {
          await ExternalInvoice.create({
            ...inv,
            isMockData: billingAdapter.isMock(),
            syncedAt: new Date(),
          });
          recordsCreated += 1;
        }
      }

      await BillingSyncLog.create({
        status: 'SUCCESS',
        recordsFetched: invoices.length,
        recordsCreated,
        recordsUpdated,
        isMockMode: billingAdapter.isMock(),
        durationMs: Date.now() - startTime.getTime(),
        triggeredBy: userId,
      });

      return {
        success: true,
        isMockMode: billingAdapter.isMock(),
        recordsFetched: invoices.length,
        recordsCreated,
        recordsUpdated,
      };
    } catch (err) {
      await BillingSyncLog.create({
        status: 'FAILED',
        errorMessage: err.message,
        isMockMode: billingAdapter.isMock(),
        durationMs: Date.now() - startTime.getTime(),
        triggeredBy: userId,
      });
      throw err;
    }
  }

  async createInvoice(payload) {
    const subtotal = Number(payload.subtotal) || 0;
    const taxAmount = payload.taxAmount != null ? Number(payload.taxAmount) : Math.round(subtotal * 0.18);
    const totalAmount = payload.totalAmount != null ? Number(payload.totalAmount) : subtotal + taxAmount;
    const timestamp = Date.now();
    const invoice = await ExternalInvoice.create({
      externalId: payload.externalId || `ERP-INV-${timestamp}`,
      invoiceNumber: payload.invoiceNumber || `INV-${new Date().getFullYear()}-${String(timestamp).slice(-5)}`,
      customer: payload.customer || undefined,
      salesOrder: payload.salesOrder || undefined,
      businessEdition: payload.businessEdition || 'CUMMINS',
      invoiceDate: payload.invoiceDate ? new Date(payload.invoiceDate) : new Date(),
      dueDate: payload.dueDate ? new Date(payload.dueDate) : new Date(Date.now() + 15 * 86400000),
      subtotal,
      taxAmount,
      totalAmount,
      paidAmount: 0,
      outstandingAmount: totalAmount,
      status: 'UNPAID',
      isMockData: false,
      syncedAt: new Date(),
    });
    return invoice;
  }

  async recordPayment(invoiceId, payload) {
    const invoice = await ExternalInvoice.findById(invoiceId);
    if (!invoice) {
      const err = new Error('Invoice not found');
      err.statusCode = 404;
      throw err;
    }

    const amount = Number(payload.amount);
    if (!amount || amount <= 0) {
      const err = new Error('Payment amount must be greater than zero');
      err.statusCode = 400;
      throw err;
    }

    const currentOutstanding = Math.max(0, (invoice.totalAmount || 0) - (invoice.paidAmount || 0));
    if (currentOutstanding <= 0) {
      const err = new Error('Invoice is already fully paid');
      err.statusCode = 400;
      throw err;
    }
    if (amount > currentOutstanding) {
      const err = new Error(`Payment amount (${amount}) cannot exceed outstanding balance (${currentOutstanding})`);
      err.statusCode = 400;
      throw err;
    }

    const payment = await PaymentRecord.create({
      externalPaymentId: `ERP-PAY-${Date.now()}`,
      invoice: invoice._id,
      customer: invoice.customer,
      businessEdition: invoice.businessEdition,
      amount,
      paymentDate: payload.paymentDate ? new Date(payload.paymentDate) : new Date(),
      paymentMode: payload.paymentMode || 'NEFT',
      referenceNumber: payload.referenceNumber || '',
      notes: payload.notes || '',
      isMockData: false,
      syncedAt: new Date(),
    });

    invoice.paidAmount = (invoice.paidAmount || 0) + amount;
    invoice.outstandingAmount = Math.max(0, (invoice.totalAmount || 0) - invoice.paidAmount);
    invoice.status = invoice.outstandingAmount <= 0 ? 'PAID' : 'PARTIAL';
    invoice.syncedAt = new Date();
    await invoice.save();

    return { invoice, payment };
  }
}

module.exports = new FinanceService();

