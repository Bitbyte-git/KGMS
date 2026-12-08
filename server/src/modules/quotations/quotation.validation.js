const Joi = require('joi');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const quotationItemSchema = Joi.object({
  itemType: Joi.string().valid('PRODUCT', 'GENERATOR', 'SERVICE', 'ACCESSORY', 'CUSTOM').required(),
  product: Joi.string().hex().length(24).allow(null),
  description: Joi.string().required().trim(),
  hsnCode: Joi.string().allow('', null).trim(),
  unit: Joi.string().default('NOS'),
  quantity: Joi.number().min(1).required(),
  unitPrice: Joi.number().min(0).required(),
  discountPercent: Joi.number().min(0).max(100).default(0),
  taxRate: Joi.number().min(0).max(100).default(18),
});

const quotationCreateSchema = Joi.object({
  enquiry: Joi.string().hex().length(24).required(),
  customer: Joi.string().hex().length(24).required(),
  businessEdition: Joi.string().valid(...BUSINESS_EDITIONS).required(),
  validUntil: Joi.date().required(),
  paymentTerms: Joi.string().allow('', null),
  deliveryTerms: Joi.string().allow('', null),
  notes: Joi.string().allow('', null),
  items: Joi.array().items(quotationItemSchema).min(1).required(),
});

const quotationApprovalSchema = Joi.object({
  decision: Joi.string().valid('APPROVED', 'REJECTED').required(),
  comments: Joi.string().allow('', null),
});

const quotationRevisionSchema = Joi.object({
  revisionReason: Joi.string().required().trim(),
  changeType: Joi.string().valid('PRICE_REDUCTION', 'CONFIG_CHANGE', 'PRICE_AND_CONFIG', 'OTHER').optional(),
  configSummary: Joi.string().allow('', null).trim(),
  otherChanges: Joi.string().allow('', null).trim(),
  items: Joi.array().items(quotationItemSchema).min(1).required(),
  notes: Joi.string().allow('', null),
});

const customerResponseSchema = Joi.object({
  response: Joi.string().valid('ACCEPTED', 'REJECTED', 'NEGOTIATION').required(),
  notes: Joi.string().allow('', null),
});

module.exports = {
  quotationCreateSchema,
  quotationApprovalSchema,
  quotationRevisionSchema,
  customerResponseSchema,
};

