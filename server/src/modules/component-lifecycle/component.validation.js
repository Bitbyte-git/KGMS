const Joi = require('joi');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const installComponentSchema = Joi.object({
  componentMaster: Joi.string().hex().length(24).required(),
  generator: Joi.string().hex().length(24).required(),
  customer: Joi.string().hex().length(24).required(),
  businessEdition: Joi.string().valid(...BUSINESS_EDITIONS).required(),
  serialNumber: Joi.string().allow('', null).trim(),
  partNumber: Joi.string().allow('', null).trim(),
  brand: Joi.string().allow('', null).trim(),
  installationDate: Joi.date().required(),
  serviceIntervalDays: Joi.number().positive().required(),
  lifecycleDays: Joi.number().positive().required(),
  notes: Joi.string().allow('', null),
});

const serviceComponentSchema = Joi.object({
  serviceDate: Joi.date().required(),
  workDone: Joi.string().required().trim(),
  notes: Joi.string().allow('', null),
});

const replaceComponentSchema = Joi.object({
  replacementDate: Joi.date().required(),
  newSerialNumber: Joi.string().allow('', null).trim(),
  newPartNumber: Joi.string().allow('', null).trim(),
  reason: Joi.string().required().trim(),
  notes: Joi.string().allow('', null),
});

const obsoleteComponentSchema = Joi.object({
  outcome: Joi.string().valid('SERVICE_POSSIBLE', 'SERVICE_LIMITED', 'SERVICE_NOT_POSSIBLE').required(),
  recommendation: Joi.string().allow('', null).trim(),
  notes: Joi.string().allow('', null),
});

module.exports = {
  installComponentSchema,
  serviceComponentSchema,
  replaceComponentSchema,
  obsoleteComponentSchema,
};

