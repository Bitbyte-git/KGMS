const express = require('express');
const router = express.Router();
const generatorSalesController = require('./generatorSales.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { injectEditionFilter } = require('../../middlewares/edition.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const {
  convertQuotationSchema,
  allocateGeneratorSchema,
  updateDeliverySchema,
  commissioningSchema,
  handoverSchema,
} = require('./generatorSales.validation');

router.use(verifyAccessToken);

// ── Sales Orders ──
router.get(
  '/orders',
  checkPermission('generatorSales', 'view'),
  injectEditionFilter,
  generatorSalesController.getOrders
);

router.get(
  '/orders/:id',
  checkPermission('generatorSales', 'view'),
  generatorSalesController.getOrder
);

router.post(
  '/orders/convert',
  checkPermission('generatorSales', 'create'),
  validate(convertQuotationSchema),
  generatorSalesController.createOrderFromQuotation
);

router.post(
  '/orders/:id/allocate',
  checkPermission('generatorSales', 'edit'),
  validate(allocateGeneratorSchema),
  generatorSalesController.allocateGenerator
);

router.post(
  '/orders/:id/delivery',
  checkPermission('generatorSales', 'edit'),
  validate(updateDeliverySchema),
  generatorSalesController.updateDelivery
);

router.post(
  '/orders/:id/commissioning',
  checkPermission('generatorSales', 'edit'),
  validate(commissioningSchema),
  generatorSalesController.completeCommissioning
);

router.post(
  '/orders/:id/handover',
  checkPermission('generatorSales', 'edit'),
  validate(handoverSchema),
  generatorSalesController.confirmHandover
);

// ── Generators ──
router.get(
  '/generators',
  checkPermission('generatorSales', 'view'),
  injectEditionFilter,
  generatorSalesController.getGenerators
);

router.get(
  '/generators/:id',
  checkPermission('generatorSales', 'view'),
  generatorSalesController.getGenerator
);

module.exports = router;

