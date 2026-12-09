const express = require('express');
const router = express.Router();
const financeController = require('./finance.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { injectEditionFilter } = require('../../middlewares/edition.middleware');

router.use(verifyAccessToken);

router.get(
  '/invoices/export',
  checkPermission('finance', 'export'),
  injectEditionFilter,
  financeController.exportInvoices
);

router.get(
  '/invoices',
  checkPermission('finance', 'view'),
  injectEditionFilter,
  financeController.getInvoices
);

router.get(
  '/receivables',
  checkPermission('finance', 'view'),
  injectEditionFilter,
  financeController.getReceivables
);

router.post(
  '/sync',
  checkPermission('finance', 'edit'),
  financeController.syncBilling
);

router.post(
  '/invoices',
  checkPermission('finance', 'create'),
  financeController.createInvoice
);

router.post(
  '/invoices/:id/payments',
  checkPermission('finance', 'edit'),
  financeController.recordPayment
);

module.exports = router;

