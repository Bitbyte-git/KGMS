const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const addressSchema = new mongoose.Schema(
  { line1: String, line2: String, city: String, state: String, pincode: String, country: { type: String, default: 'India' } },
  { _id: false }
);

const generatorSchema = new mongoose.Schema(
  {
    equipmentId:    { type: String, unique: true },   // GEN-HONDA-2026-00001
    serialNumber:   { type: String, unique: true, required: true, trim: true },
    salesOrder:     { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
    customer:       { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    businessEdition:{ type: String, enum: BUSINESS_EDITIONS, required: true },
    brand:          { type: String, trim: true },
    model:          { type: String, trim: true },
    kvaRating:      { type: Number },
    engineModel:    { type: String, trim: true },
    alternatorModel:{ type: String, trim: true },
    controlPanel:   { type: String, trim: true },
    fuelType:       { type: String, enum: ['DIESEL', 'PETROL', 'GAS', 'OTHER'], default: 'DIESEL' },
    color:          { type: String, trim: true },
    manufacturingYear: { type: Number },
    installationAddress: { type: addressSchema },
    installationDate:    { type: Date },
    status: {
      type: String,
      enum: ['ACTIVE', 'UNDER_SERVICE', 'DECOMMISSIONED'],
      default: 'ACTIVE',
    },
    warrantyRecord: { type: mongoose.Schema.Types.ObjectId, ref: 'WarrantyRecord' },
    amcContract:    { type: mongoose.Schema.Types.ObjectId, ref: 'AmcContract' },
    currentRunningHours: { type: Number, min: 0 },
    lastHourReadingAt: { type: Date },
    isDeleted:      { type: Boolean, default: false },
    createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

generatorSchema.index({ customer: 1, businessEdition: 1 });
generatorSchema.index({ salesOrder: 1 });
generatorSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Generator', generatorSchema);
