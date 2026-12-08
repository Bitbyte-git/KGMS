const express = require('express');
const router = express.Router();
const serviceController = require('./service.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { injectEditionFilter } = require('../../middlewares/edition.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const {
  serviceCreateSchema,
  serviceAssignSchema,
  serviceCompleteSchema,
} = require('./service.validation');

router.use(verifyAccessToken);

router.get('/coverage/:generatorId', serviceController.verifyCoverage);

router.get(
  '/',
  checkPermission('service', 'view'),
  injectEditionFilter,
  serviceController.getRequests
);

router.get(
  '/:id',
  checkPermission('service', 'view'),
  serviceController.getRequest
);

router.post(
  '/',
  checkPermission('service', 'create'),
  validate(serviceCreateSchema),
  serviceController.createRequest
);

router.post(
  '/:id/assign',
  checkPermission('service', 'assign'),
  validate(serviceAssignSchema),
  serviceController.assignTechnician
);

router.patch(
  '/:id/status',
  checkPermission('service', 'edit'),
  serviceController.updateStatus
);

router.post(
  '/:id/complete',
  checkPermission('service', 'edit'),
  validate(serviceCompleteSchema),
  serviceController.completeService
);

module.exports = router;

