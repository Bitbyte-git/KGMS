const reportsService = require('./reports.service');
const { success } = require('../../utils/response');

class ReportsController {
  async getDashboard(req, res, next) {
    try {
      const result = await reportsService.getDashboardMetrics(req.editionFilter);
      return success(res, result, 'Dashboard live metrics calculated');
    } catch (err) {
      next(err);
    }
  }

  async getTaxSummary(req, res, next) {
    try {
      const result = await reportsService.getTaxSummary(req.editionFilter, req.query);
      return success(res, result, 'Tax summary generated');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ReportsController();

