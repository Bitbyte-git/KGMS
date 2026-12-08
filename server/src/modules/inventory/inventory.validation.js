const Joi = require('joi');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const productCreateSchema = Joi.object({
  sku: Joi.string().required().trim().uppercase(),
  name: Joi.string().required().trim(),
  description: Joi.string().allow('', null),
  category: Joi.string().hex().length(24).required(),
  brand: Joi.string().allow('', null).trim(),
  unit: Joi.string().valid('NOS', 'SET', 'MTR', 'KG', 'LTR', 'BOX', 'PAIR', 'PKT', 'OTHER').default('NOS'),
  hsnCode: Joi.string().allow('', null).trim(),
  gstRate: Joi.number().min(0).max(100).default(18),
  purchasePrice: Joi.number().min(0).default(0),
  sellingPrice: Joi.number().min(0).default(0),
  minimumStock: Joi.number().min(0).default(0),
  reorderQuantity: Joi.number().min(0).default(0),
  businessEditions: Joi.array().items(Joi.string().valid(...BUSINESS_EDITIONS)).default([]),
  customAttributes: Joi.object().optional(),
  hasExpiry: Joi.boolean().default(false),
});

const productUpdateSchema = productCreateSchema.fork(['sku', 'name', 'category'], (s) => s.optional());

const categoryCreateSchema = Joi.object({
  name: Joi.string().required().trim(),
  code: Joi.string().required().trim().uppercase(),
  description: Joi.string().allow('', null),
  parentCategory: Joi.string().hex().length(24).allow(null),
});

const stockInwardSchema = Joi.object({
  product: Joi.string().hex().length(24).required(),
  warehouse: Joi.string().hex().length(24).required(),
  quantity: Joi.number().positive().required(),
  referenceType: Joi.string().valid('PURCHASE', 'MANUAL', 'ADJUSTMENT').default('MANUAL'),
  referenceId: Joi.string().hex().length(24).allow(null),
  reason: Joi.string().allow('', null),
  expiryDate: Joi.date().allow(null),
});

const stockOutwardSchema = Joi.object({
  product: Joi.string().hex().length(24).required(),
  warehouse: Joi.string().hex().length(24).required(),
  quantity: Joi.number().positive().required(),
  referenceType: Joi.string().valid('SALES_ORDER', 'SERVICE_REQUEST', 'MANUAL', 'ADJUSTMENT').default('MANUAL'),
  referenceId: Joi.string().hex().length(24).allow(null),
  reason: Joi.string().allow('', null),
});

const stockAdjustmentSchema = Joi.object({
  product: Joi.string().hex().length(24).required(),
  warehouse: Joi.string().hex().length(24).required(),
  type: Joi.string().valid('ADJUSTMENT_IN', 'ADJUSTMENT_OUT').required(),
  quantity: Joi.number().positive().required(),
  reason: Joi.string().required().trim(),
});

module.exports = {
  productCreateSchema,
  productUpdateSchema,
  categoryCreateSchema,
  stockInwardSchema,
  stockOutwardSchema,
  stockAdjustmentSchema,
};

