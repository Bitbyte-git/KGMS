const generatorSalesService = require('./generatorSales.service');
const { success } = require('../../utils/response');

class GeneratorSalesController {
  async getOrders(req, res, next) {
    try {
      const result = await generatorSalesService.listOrders(req.query, req.editionFilter);
      return success(res, result.items, 'Sales orders retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getOrder(req, res, next) {
    try {
      const result = await generatorSalesService.getOrderById(req.params.id);
      return success(res, result, 'Sales order retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createOrderFromQuotation(req, res, next) {
    try {
      const result = await generatorSalesService.createFromQuotation(req.body, req.user.userId);
      return success(res, result, 'Sales order created from quotation', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async allocateGenerator(req, res, next) {
    try {
      const result = await generatorSalesService.allocateGenerator(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Generator allocated successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async updateDelivery(req, res, next) {
    try {
      const result = await generatorSalesService.updateDelivery(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Delivery record updated');
    } catch (err) {
      next(err);
    }
  }

  async completeCommissioning(req, res, next) {
    try {
      const result = await generatorSalesService.completeCommissioning(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Commissioning details recorded');
    } catch (err) {
      next(err);
    }
  }

  async confirmHandover(req, res, next) {
    try {
      const result = await generatorSalesService.confirmHandover(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Equipment handover confirmed');
    } catch (err) {
      next(err);
    }
  }

  // ── Generators ──
  async getGenerators(req, res, next) {
    try {
      const result = await generatorSalesService.listGenerators(req.query, req.editionFilter);
      return success(res, result.items, 'Generators retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getGenerator(req, res, next) {
    try {
      const result = await generatorSalesService.getGeneratorById(req.params.id);
      return success(res, result, 'Generator details retrieved');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new GeneratorSalesController();

