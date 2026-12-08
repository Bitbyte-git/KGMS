const serviceService = require('./service.service');
const { success } = require('../../utils/response');

class ServiceController {
  async getRequests(req, res, next) {
    try {
      const result = await serviceService.listRequests(req.query, req.editionFilter);
      return success(res, result.items, 'Service requests retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getRequest(req, res, next) {
    try {
      const result = await serviceService.getRequestById(req.params.id);
      return success(res, result, 'Service request retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createRequest(req, res, next) {
    try {
      const result = await serviceService.createRequest(req.body, req.user.userId);
      return success(res, result, 'Service request registered successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async assignTechnician(req, res, next) {
    try {
      const result = await serviceService.assignTechnician(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Technician assigned and visit scheduled');
    } catch (err) {
      next(err);
    }
  }

  async completeService(req, res, next) {
    try {
      const result = await serviceService.completeService(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Service completed, spare parts deducted from stock, and report archived');
    } catch (err) {
      next(err);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const result = await serviceService.updateStatus(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Service status updated');
    } catch (err) {
      next(err);
    }
  }

  async verifyCoverage(req, res, next) {
    try {
      const result = await serviceService.verifyCoverage(req.params.generatorId);
      return success(res, result, 'Coverage verified');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ServiceController();

