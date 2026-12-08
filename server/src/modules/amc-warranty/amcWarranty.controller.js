const amcWarrantyService = require('./amcWarranty.service');
const { success } = require('../../utils/response');

class AmcWarrantyController {
  // ── Warranty ──
  async getWarranties(req, res, next) {
    try {
      const result = await amcWarrantyService.listWarranties(req.query, req.editionFilter);
      return success(res, result.items, 'Warranty records retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async registerWarranty(req, res, next) {
    try {
      const result = await amcWarrantyService.registerWarranty(req.body, req.user.userId);
      return success(res, result, 'Warranty registered successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  // ── AMC Contracts ──
  async getContracts(req, res, next) {
    try {
      const result = await amcWarrantyService.listContracts(req.query, req.editionFilter);
      return success(res, result.items, 'AMC contracts retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getContract(req, res, next) {
    try {
      const result = await amcWarrantyService.getContractById(req.params.id);
      return success(res, result, 'AMC contract retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createContract(req, res, next) {
    try {
      const result = await amcWarrantyService.createContract(req.body, req.user.userId);
      return success(res, result, 'AMC contract created and PM schedules generated', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async renewContract(req, res, next) {
    try {
      const result = await amcWarrantyService.renewContract(req.params.id, req.body, req.user.userId);
      return success(res, result, 'AMC contract renewed successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async getUpcomingRenewals(req, res, next) {
    try {
      const result = await amcWarrantyService.getUpcomingRenewals(req.editionFilter);
      return success(res, result, 'Upcoming renewals retrieved');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AmcWarrantyController();

