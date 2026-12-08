const quotationService = require('./quotation.service');
const { success } = require('../../utils/response');

class QuotationController {
  async getQuotations(req, res, next) {
    try {
      const result = await quotationService.listQuotations(req.query, req.editionFilter);
      return success(res, result.items, 'Quotations retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getQuotation(req, res, next) {
    try {
      const result = await quotationService.getQuotationById(req.params.id);
      return success(res, result, 'Quotation retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createQuotation(req, res, next) {
    try {
      const result = await quotationService.createQuotation(req.body, req.user.userId);
      return success(res, result, 'Quotation created successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async approveQuotation(req, res, next) {
    try {
      const result = await quotationService.approveQuotation(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Quotation approval recorded');
    } catch (err) {
      next(err);
    }
  }

  async createRevision(req, res, next) {
    try {
      const result = await quotationService.createRevision(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Quotation revised successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async recordCustomerResponse(req, res, next) {
    try {
      const result = await quotationService.recordCustomerResponse(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Customer response recorded');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new QuotationController();

