const financeService = require('./finance.service');
const { success } = require('../../utils/response');

class FinanceController {
  async exportInvoices(req, res, next) {
    try {
      const csv = await financeService.exportInvoicesCsv(req.editionFilter);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="kgms-invoices.csv"');
      return res.status(200).send(csv);
    } catch (err) {
      next(err);
    }
  }

  async getInvoices(req, res, next) {
    try {
      const result = await financeService.listInvoices(req.query, req.editionFilter);
      return success(res, result.items, 'Billing invoices retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getReceivables(req, res, next) {
    try {
      const result = await financeService.getReceivablesSummary(req.editionFilter);
      return success(res, result, 'Receivables summary retrieved');
    } catch (err) {
      next(err);
    }
  }

  async syncBilling(req, res, next) {
    try {
      const result = await financeService.syncWithBilling(req.user.userId);
      return success(res, result, 'External billing synchronization completed');
    } catch (err) {
      next(err);
    }
  }

  async createInvoice(req, res, next) {
    try {
      const result = await financeService.createInvoice(req.body);
      return success(res, result, 'Invoice created', {}, 201);
    } catch (err) {
      next(err);
    }
  }

  async recordPayment(req, res, next) {
    try {
      const result = await financeService.recordPayment(req.params.id, req.body);
      return success(res, result, 'Payment recorded');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new FinanceController();

