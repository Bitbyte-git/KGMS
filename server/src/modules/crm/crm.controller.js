const crmService = require('./crm.service');
const { success } = require('../../utils/response');

class CrmController {
  // ── Customers ──
  async getCustomers(req, res, next) {
    try {
      const result = await crmService.listCustomers(req.query, req.editionFilter);
      return success(res, result.items, 'Customers retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getCustomer(req, res, next) {
    try {
      const result = await crmService.getCustomerById(req.params.id);
      return success(res, result, 'Customer profile retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createCustomer(req, res, next) {
    try {
      const result = await crmService.createCustomer(req.body, req.user.userId);
      return success(res, result, 'Customer registered successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async updateCustomer(req, res, next) {
    try {
      const result = await crmService.updateCustomer(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Customer updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async deleteCustomer(req, res, next) {
    try {
      await crmService.deleteCustomer(req.params.id, req.user.userId);
      return success(res, null, 'Customer deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  // ── Enquiries ──
  async getEnquiries(req, res, next) {
    try {
      const result = await crmService.listEnquiries(req.query, req.editionFilter);
      return success(res, result.items, 'Enquiries retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getEnquiry(req, res, next) {
    try {
      const result = await crmService.getEnquiryById(req.params.id);
      return success(res, result, 'Enquiry retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createEnquiry(req, res, next) {
    try {
      const result = await crmService.createEnquiry(req.body, req.user.userId);
      return success(res, result, 'Enquiry registered successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async updateEnquiry(req, res, next) {
    try {
      const result = await crmService.updateEnquiry(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Enquiry updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async updateEnquiryStatus(req, res, next) {
    try {
      const result = await crmService.updateEnquiryStatus(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Enquiry status updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async decideEnquiry(req, res, next) {
    try {
      const result = await crmService.decideEnquiry(req.params.id, req.body, req.user.userId);
      return success(res, result, `Enquiry ${req.body.decision.toLowerCase()} successfully`);
    } catch (err) {
      next(err);
    }
  }

  async scheduleFollowUp(req, res, next) {
    try {
      const result = await crmService.scheduleFollowUp(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Follow-up scheduled successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async logInteraction(req, res, next) {
    try {
      const result = await crmService.logInteraction(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Interaction logged successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new CrmController();

