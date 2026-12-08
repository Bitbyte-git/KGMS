const express = require('express');
const router = express.Router();
const crmController = require('./crm.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { injectEditionFilter } = require('../../middlewares/edition.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const {
  customerCreateSchema,
  customerUpdateSchema,
  enquiryCreateSchema,
  enquiryStatusUpdateSchema,
  enquiryDecisionSchema,
  followUpCreateSchema,
  interactionCreateSchema,
} = require('./crm.validation');

// All CRM routes require authenticated JWT
router.use(verifyAccessToken);

// ── Customer Routes ──
router.get(
  '/customers',
  checkPermission('crm', 'view'),
  injectEditionFilter,
  crmController.getCustomers
);

router.get(
  '/customers/:id',
  checkPermission('crm', 'view'),
  crmController.getCustomer
);

router.post(
  '/customers',
  checkPermission('crm', 'create'),
  validate(customerCreateSchema),
  crmController.createCustomer
);

router.put(
  '/customers/:id',
  checkPermission('crm', 'edit'),
  validate(customerUpdateSchema),
  crmController.updateCustomer
);

router.delete(
  '/customers/:id',
  checkPermission('crm', 'delete'),
  crmController.deleteCustomer
);

// ── Enquiry Routes ──
router.get(
  '/enquiries',
  checkPermission('crm', 'view'),
  injectEditionFilter,
  crmController.getEnquiries
);

router.get(
  '/enquiries/:id',
  checkPermission('crm', 'view'),
  crmController.getEnquiry
);

router.post(
  '/enquiries',
  checkPermission('crm', 'create'),
  validate(enquiryCreateSchema),
  crmController.createEnquiry
);

router.put(
  '/enquiries/:id',
  checkPermission('crm', 'edit'),
  crmController.updateEnquiry
);

router.patch(
  '/enquiries/:id/status',
  checkPermission('crm', 'edit'),
  validate(enquiryStatusUpdateSchema),
  crmController.updateEnquiryStatus
);

router.post(
  '/enquiries/:id/decision',
  checkPermission('crm', 'edit'),
  validate(enquiryDecisionSchema),
  crmController.decideEnquiry
);

router.post(
  '/enquiries/:id/follow-ups',
  checkPermission('crm', 'edit'),
  validate(followUpCreateSchema),
  crmController.scheduleFollowUp
);

router.post(
  '/enquiries/:id/interactions',
  checkPermission('crm', 'edit'),
  validate(interactionCreateSchema),
  crmController.logInteraction
);

module.exports = router;

