const Joi = require('joi');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const userCreateSchema = Joi.object({
  firstName: Joi.string().required().trim(),
  lastName: Joi.string().required().trim(),
  email: Joi.string().email().required().trim().lowercase(),
  password: Joi.string().min(8).required(),
  mobile: Joi.string().allow('', null).trim(),
  role: Joi.string().hex().length(24).required(),
  department: Joi.string().hex().length(24).allow(null),
  allowedEditions: Joi.array().items(Joi.string().valid(...BUSINESS_EDITIONS)).min(1).required(),
  permissions: Joi.object().optional(),
});

const userUpdateSchema = Joi.object({
  firstName: Joi.string().trim(),
  lastName: Joi.string().trim(),
  mobile: Joi.string().allow('', null).trim(),
  role: Joi.string().hex().length(24),
  department: Joi.string().hex().length(24).allow(null),
  allowedEditions: Joi.array().items(Joi.string().valid(...BUSINESS_EDITIONS)),
  permissions: Joi.object().optional(),
  isActive: Joi.boolean(),
});

const systemSettingSchema = Joi.object({
  key: Joi.string().required().trim(),
  value: Joi.any().required(),
  description: Joi.string().allow('', null),
});

module.exports = {
  userCreateSchema,
  userUpdateSchema,
  systemSettingSchema,
};

