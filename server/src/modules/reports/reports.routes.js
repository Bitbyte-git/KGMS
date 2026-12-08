const express = require('express');
const router = express.Router();
const reportsController = require('./reports.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { injectEditionFilter } = require('../../middlewares/edition.middleware');

router.use(verifyAccessToken);

router.get(
  '/dashboard',
  injectEditionFilter,
  reportsController.getDashboard
);

router.get(
  '/tax-summary',
  checkPermission('reports', 'view'),
  injectEditionFilter,
  reportsController.getTaxSummary
);

module.exports = router;

