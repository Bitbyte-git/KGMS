const express = require('express');
const router = express.Router();
const inventoryController = require('./inventory.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { injectEditionFilter } = require('../../middlewares/edition.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const {
  productCreateSchema,
  productUpdateSchema,
  categoryCreateSchema,
  stockInwardSchema,
  stockOutwardSchema,
  stockAdjustmentSchema,
} = require('./inventory.validation');

router.use(verifyAccessToken);

// ── Categories & Warehouses ──
router.get('/categories', inventoryController.getCategories);
router.post(
  '/categories',
  checkPermission('inventory', 'create'),
  validate(categoryCreateSchema),
  inventoryController.createCategory
);

router.get('/warehouses', inventoryController.getWarehouses);

// ── Products ──
router.get(
  '/products',
  checkPermission('inventory', 'view'),
  injectEditionFilter,
  inventoryController.getProducts
);

router.get('/products/low-stock', checkPermission('inventory', 'view'), injectEditionFilter, inventoryController.getLowStock);

router.post(
  '/reorders',
  checkPermission('inventory', 'create'),
  inventoryController.createReorderDrafts
);

router.get(
  '/products/:id',
  checkPermission('inventory', 'view'),
  inventoryController.getProduct
);

router.post(
  '/products',
  checkPermission('inventory', 'create'),
  validate(productCreateSchema),
  inventoryController.createProduct
);

router.put(
  '/products/:id',
  checkPermission('inventory', 'edit'),
  validate(productUpdateSchema),
  inventoryController.updateProduct
);

router.delete(
  '/products/:id',
  checkPermission('inventory', 'delete'),
  inventoryController.deleteProduct
);

// ── Stock Movements ──
router.post(
  '/stock-in',
  checkPermission('inventory', 'create'),
  validate(stockInwardSchema),
  inventoryController.stockInward
);

router.post(
  '/stock-out',
  checkPermission('inventory', 'create'),
  validate(stockOutwardSchema),
  inventoryController.stockOutward
);

router.post(
  '/adjustments',
  checkPermission('inventory', 'edit'),
  validate(stockAdjustmentSchema),
  inventoryController.stockAdjustment
);

module.exports = router;

