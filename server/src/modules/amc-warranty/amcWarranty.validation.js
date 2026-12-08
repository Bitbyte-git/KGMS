const Joi = require('joi');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const registerWarrantySchema = Joi.object({
  generator: Joi.string().hex().length(24).required(),
  customer: Joi.string().hex().length(24).required(),
  businessEdition: Joi.string().valid(...BUSINESS_EDITIONS).required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().greater(Joi.ref('startDate')).required(),
  coverageScope: Joi.string().allow('', null),
  exclusions: Joi.string().allow('', null),
});

const createAmcContractSchema = Joi.object({
  generator: Joi.string().hex().length(24).required(),
  customer: Joi.string().hex().length(24).required(),
  businessEdition: Joi.string().valid(...BUSINESS_EDITIONS).required(),
  contractType: Joi.string().required().trim(),
  startDate: Joi.date().required(),
  endDate: Joi.date().greater(Joi.ref('startDate')).required(),
  visitsPerYear: Joi.number().integer().min(1).max(12).default(4),
  partsIncluded: Joi.boolean().default(false),
  labourIncluded: Joi.boolean().default(true),
  coverageDetails: Joi.string().allow('', null),
  contractValue: Joi.number().min(0).default(0),
});

const processClaimSchema = Joi.object({
  decision: Joi.string().valid('APPROVED', 'REJECTED').required(),
  rejectionReason: Joi.string().when('decision', { is: 'REJECTED', then: Joi.required(), otherwise: Joi.optional() }),
  resolutionNotes: Joi.string().allow('', null),
});

const renewContractSchema = Joi.object({
  newStartDate: Joi.date().required(),
  newEndDate: Joi.date().greater(Joi.ref('newStartDate')).required(),
  newContractValue: Joi.number().min(0).required(),
  notes: Joi.string().allow('', null),
});

module.exports = {
  registerWarrantySchema,
  createAmcContractSchema,
  processClaimSchema,
  renewContractSchema,
};

