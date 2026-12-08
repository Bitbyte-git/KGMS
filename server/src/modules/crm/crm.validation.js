const Joi = require('joi');
const { BUSINESS_EDITIONS, ENQUIRY_STATUSES } = require('../../config/constants');

const customerCreateSchema = Joi.object({
  firstName: Joi.string().required().trim(),
  lastName: Joi.string().allow('', null).trim(),
  companyName: Joi.string().allow('', null).trim(),
  mobile: Joi.string().required().trim(),
  alternateMobile: Joi.string().allow('', null).trim(),
  email: Joi.string().email().allow('', null).trim(),
  gstin: Joi.string().allow('', null).trim(),
  businessEditions: Joi.array().items(Joi.string().valid(...BUSINESS_EDITIONS)).default([]),
  source: Joi.string().valid('WALK_IN', 'REFERENCE', 'ONLINE', 'CAMPAIGN', 'COLD_CALL', 'OTHER').default('OTHER'),
  assignedTo: Joi.string().hex().length(24).allow(null),
  address: Joi.object({
    line1: Joi.string().allow('', null),
    line2: Joi.string().allow('', null),
    city: Joi.string().allow('', null),
    state: Joi.string().allow('', null),
    pincode: Joi.string().allow('', null),
    country: Joi.string().default('India'),
  }).default({}),
  notes: Joi.string().allow('', null),
});

const customerUpdateSchema = customerCreateSchema.fork(['firstName', 'mobile'], (schema) => schema.optional());

const enquiryCreateSchema = Joi.object({
  customer: Joi.string().hex().length(24).required(),
  businessEdition: Joi.string().valid(...BUSINESS_EDITIONS).required(),
  enquiryType: Joi.string().valid('GENERATOR', 'SOLAR', 'SPARE_PARTS', 'SERVICE').required(),
  source: Joi.string().valid('WALK_IN', 'REFERENCE', 'ONLINE', 'CAMPAIGN', 'COLD_CALL', 'OTHER').default('OTHER'),
  priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH').default('MEDIUM'),
  requirementDescription: Joi.string().allow('', null),
  estimatedValue: Joi.number().min(0).default(0),
  assignedTo: Joi.string().hex().length(24).allow(null),
  nextFollowUpDate: Joi.date().allow(null),
});

const enquiryStatusUpdateSchema = Joi.object({
  status: Joi.string().valid(...ENQUIRY_STATUSES).required(),
  lostReason: Joi.string().when('status', { is: 'LOST', then: Joi.required(), otherwise: Joi.optional() }),
  notes: Joi.string().allow('', null),
});

const enquiryDecisionSchema = Joi.object({
  decision: Joi.string().valid('APPROVED', 'REJECTED').required(),
  comments: Joi.string().min(2).required().trim(),
});

const followUpCreateSchema = Joi.object({
  dueDate: Joi.date().required(),
  subject: Joi.string().required().trim(),
  notes: Joi.string().allow('', null),
  assignedTo: Joi.string().hex().length(24).required(),
});

const interactionCreateSchema = Joi.object({
  interactionType: Joi.string().valid('CALL', 'EMAIL', 'VISIT', 'WHATSAPP', 'SMS', 'NOTE').required(),
  subject: Joi.string().allow('', null).trim(),
  notes: Joi.string().required(),
  outcome: Joi.string().allow('', null),
  nextAction: Joi.string().allow('', null),
  nextActionDate: Joi.date().allow(null),
});

module.exports = {
  customerCreateSchema,
  customerUpdateSchema,
  enquiryCreateSchema,
  enquiryStatusUpdateSchema,
  enquiryDecisionSchema,
  followUpCreateSchema,
  interactionCreateSchema,
};

