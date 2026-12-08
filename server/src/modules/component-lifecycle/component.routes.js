const express = require('express');
const router = express.Router();
const componentController = require('./component.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { injectEditionFilter } = require('../../middlewares/edition.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const {
  installComponentSchema,
  serviceComponentSchema,
  replaceComponentSchema,
  obsoleteComponentSchema,
} = require('./component.validation');

router.use(verifyAccessToken);

router.get('/masters', componentController.getComponentMasters);
router.get('/due-alerts', checkPermission('componentLifecycle', 'view'), injectEditionFilter, componentController.getDueAlerts);

router.get(
  '/',
  checkPermission('componentLifecycle', 'view'),
  injectEditionFilter,
  componentController.getInstalledComponents
);

router.get(
  '/:id',
  checkPermission('componentLifecycle', 'view'),
  componentController.getInstalledComponent
);

router.post(
  '/',
  checkPermission('componentLifecycle', 'create'),
  validate(installComponentSchema),
  componentController.installComponent
);

router.post(
  '/:id/service',
  checkPermission('componentLifecycle', 'edit'),
  validate(serviceComponentSchema),
  componentController.serviceComponent
);

router.post(
  '/:id/replace',
  checkPermission('componentLifecycle', 'edit'),
  validate(replaceComponentSchema),
  componentController.replaceComponent
);

router.post(
  '/:id/obsolete',
  checkPermission('componentLifecycle', 'edit'),
  validate(obsoleteComponentSchema),
  componentController.markObsolete
);

module.exports = router;

