const Joi = require('joi');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const convertQuotationSchema = Joi.object({
  quotationId: Joi.string().hex().length(24).required(),
  deliveryAddress: Joi.object({
    line1: Joi.string().allow('', null),
    line2: Joi.string().allow('', null),
    city: Joi.string().allow('', null),
    state: Joi.string().allow('', null),
    pincode: Joi.string().allow('', null),
    country: Joi.string().default('India'),
  }).optional(),
  expectedDeliveryDate: Joi.date().allow(null),
  notes: Joi.string().allow('', null),
});

const allocateGeneratorSchema = Joi.object({
  serialNumber: Joi.string().required().trim(),
  brand: Joi.string().allow('', null),
  model: Joi.string().required().trim(),
  kvaRating: Joi.number().min(0).required(),
  engineModel: Joi.string().allow('', null),
  alternatorModel: Joi.string().allow('', null),
  fuelType: Joi.string().valid('DIESEL', 'PETROL', 'GAS', 'OTHER').default('DIESEL'),
});

const updateDeliverySchema = Joi.object({
  actualDeliveryDate: Joi.date().required(),
  deliveryNotes: Joi.string().allow('', null),
});

const commissioningSchema = Joi.object({
  installedBy: Joi.string().hex().length(24).required(),
  installationDate: Joi.date().required(),
  checklistResults: Joi.object().pattern(Joi.string(), Joi.boolean()).optional(),
  remarks: Joi.string().allow('', null),
});

const handoverSchema = Joi.object({
  handoverDate: Joi.date().required(),
  handoverSignatureKey: Joi.string().allow('', null),
  notes: Joi.string().allow('', null),
});

module.exports = {
  convertQuotationSchema,
  allocateGeneratorSchema,
  updateDeliverySchema,
  commissioningSchema,
  handoverSchema,
};

