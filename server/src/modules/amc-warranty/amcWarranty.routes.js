const express = require('express');
const router = express.Router();
const amcWarrantyController = require('./amcWarranty.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { injectEditionFilter } = require('../../middlewares/edition.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const {
  registerWarrantySchema,
  createAmcContractSchema,
  renewContractSchema,
} = require('./amcWarranty.validation');

router.use(verifyAccessToken);

// ── Warranty ──
router.get(
  '/warranties',
  checkPermission('amcWarranty', 'view'),
  injectEditionFilter,
  amcWarrantyController.getWarranties
);

router.post(
  '/warranties',
  checkPermission('amcWarranty', 'create'),
  validate(registerWarrantySchema),
  amcWarrantyController.registerWarranty
);

// ── AMC Contracts ──
router.get('/contracts/upcoming-renewals', checkPermission('amcWarranty', 'view'), injectEditionFilter, amcWarrantyController.getUpcomingRenewals);

router.get(
  '/contracts',
  checkPermission('amcWarranty', 'view'),
  injectEditionFilter,
  amcWarrantyController.getContracts
);

router.get(
  '/contracts/:id',
  checkPermission('amcWarranty', 'view'),
  amcWarrantyController.getContract
);

router.post(
  '/contracts',
  checkPermission('amcWarranty', 'create'),
  validate(createAmcContractSchema),
  amcWarrantyController.createContract
);

router.post(
  '/contracts/:id/renew',
  checkPermission('amcWarranty', 'edit'),
  validate(renewContractSchema),
  amcWarrantyController.renewContract
);

module.exports = router;

