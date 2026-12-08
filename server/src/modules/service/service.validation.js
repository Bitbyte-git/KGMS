const Joi = require('joi');
const { BUSINESS_EDITIONS, SERVICE_TYPES, SERVICE_STATUSES } = require('../../config/constants');

const serviceCreateSchema = Joi.object({
  customer: Joi.string().hex().length(24).required(),
  generator: Joi.string().hex().length(24).required(),
  businessEdition: Joi.string().valid(...BUSINESS_EDITIONS).required(),
  serviceType: Joi.string().valid(...SERVICE_TYPES).required(),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL').default('MEDIUM'),
  reportedIssue: Joi.string().required().trim(),
  assignedTechnician: Joi.string().hex().length(24).allow(null),
  scheduledDate: Joi.date().allow(null),
  notes: Joi.string().allow('', null),
});

const serviceAssignSchema = Joi.object({
  assignedTechnician: Joi.string().hex().length(24).required(),
  scheduledDate: Joi.date().required(),
  notes: Joi.string().allow('', null),
});

const serviceCompleteSchema = Joi.object({
  diagnosis: Joi.string().required().trim(),
  workPerformed: Joi.string().required().trim(),
  runningHours: Joi.number().min(0).default(0),
  partsConsumed: Joi.array().items(
    Joi.object({
      product: Joi.string().hex().length(24).required(),
      warehouse: Joi.string().hex().length(24).required(),
      quantity: Joi.number().positive().required(),
      unitPrice: Joi.number().min(0).required(),
    })
  ).default([]),
  labourCharges: Joi.number().min(0).default(0),
  customerSignatureKey: Joi.string().allow('', null),
  recommendations: Joi.string().allow('', null),
});

module.exports = {
  serviceCreateSchema,
  serviceAssignSchema,
  serviceCompleteSchema,
};

