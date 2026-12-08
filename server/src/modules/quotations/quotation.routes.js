const express = require('express');
const router = express.Router();
const quotationController = require('./quotation.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { injectEditionFilter } = require('../../middlewares/edition.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const {
  quotationCreateSchema,
  quotationApprovalSchema,
  quotationRevisionSchema,
  customerResponseSchema,
} = require('./quotation.validation');

router.use(verifyAccessToken);

router.get(
  '/',
  checkPermission('quotations', 'view'),
  injectEditionFilter,
  quotationController.getQuotations
);

router.get(
  '/:id',
  checkPermission('quotations', 'view'),
  quotationController.getQuotation
);

router.post(
  '/',
  checkPermission('quotations', 'create'),
  validate(quotationCreateSchema),
  quotationController.createQuotation
);

router.post(
  '/:id/approve',
  checkPermission('quotations', 'approve'),
  validate(quotationApprovalSchema),
  quotationController.approveQuotation
);

router.post(
  '/:id/revise',
  checkPermission('quotations', 'edit'),
  validate(quotationRevisionSchema),
  quotationController.createRevision
);

router.post(
  '/:id/customer-response',
  checkPermission('quotations', 'edit'),
  validate(customerResponseSchema),
  quotationController.recordCustomerResponse
);

module.exports = router;

