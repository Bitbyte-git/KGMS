const inventoryService = require('./inventory.service');
const { success } = require('../../utils/response');

class InventoryController {
  async getProducts(req, res, next) {
    try {
      const result = await inventoryService.listProducts(req.query, req.editionFilter);
      return success(res, result.items, 'Products retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getProduct(req, res, next) {
    try {
      const result = await inventoryService.getProductById(req.params.id);
      return success(res, result, 'Product retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createProduct(req, res, next) {
    try {
      const result = await inventoryService.createProduct(req.body, req.user.userId);
      return success(res, result, 'Product created successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async updateProduct(req, res, next) {
    try {
      const result = await inventoryService.updateProduct(req.params.id, req.body, req.user.userId);
      return success(res, result, 'Product updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async deleteProduct(req, res, next) {
    try {
      const result = await inventoryService.deleteProduct(req.params.id, req.user.userId);
      return success(res, result, 'Product deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  async stockInward(req, res, next) {
    try {
      const result = await inventoryService.stockInward(req.body, req.user.userId);
      return success(res, result, 'Stock inward recorded successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async stockOutward(req, res, next) {
    try {
      const result = await inventoryService.stockOutward(req.body, req.user.userId);
      return success(res, result, 'Stock outward recorded successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async stockAdjustment(req, res, next) {
    try {
      const result = await inventoryService.stockAdjustment(req.body, req.user.userId);
      return success(res, result, 'Stock adjustment recorded successfully');
    } catch (err) {
      next(err);
    }
  }

  async getLowStock(req, res, next) {
    try {
      const result = await inventoryService.getLowStockProducts(req.editionFilter);
      return success(res, result, 'Low stock products retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createReorderDrafts(req, res, next) {
    try {
      const result = await inventoryService.createReorderDrafts(req.user.userId);
      return success(res, result, 'Draft purchase suggestions created', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async getCategories(req, res, next) {
    try {
      const result = await inventoryService.listCategories();
      return success(res, result, 'Categories retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createCategory(req, res, next) {
    try {
      const result = await inventoryService.createCategory(req.body, req.user.userId);
      return success(res, result, 'Category created successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async getWarehouses(req, res, next) {
    try {
      const result = await inventoryService.listWarehouses();
      return success(res, result, 'Warehouses retrieved');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new InventoryController();

