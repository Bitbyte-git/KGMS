const mongoose = require('mongoose');
const { BUSINESS_EDITIONS, AMC_STATUSES } = require('../../config/constants');

const amcContractSchema = new mongoose.Schema(
  {
    contractNumber:  { type: String, unique: true },   // AMC-HONDA-2026-00001
    generator:       { type: mongoose.Schema.Types.ObjectId, ref: 'Generator', required: true },
    customer:        { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    businessEdition: { type: String, enum: BUSINESS_EDITIONS, required: true },
    contractType:    { type: String, trim: true },     // e.g. 'Comprehensive', 'Labour Only'
    startDate:       { type: Date, required: true },
    endDate:         { type: Date, required: true },
    visitsPerYear:   { type: Number, default: 2 },
    partsIncluded:   { type: Boolean, default: false },
    labourIncluded:  { type: Boolean, default: true },
    coverageDetails: { type: String },
    contractValue:   { type: Number, default: 0 },
    status:          { type: String, enum: AMC_STATUSES, default: 'DRAFT' },
    previousContract:{ type: mongoose.Schema.Types.ObjectId, ref: 'AmcContract' },
    documentKey:     { type: String },
    remindersSent:   [{ daysBeforeExpiry: Number, sentAt: Date }],
    createdBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

amcContractSchema.index({ generator: 1 });
amcContractSchema.index({ customer: 1 });
amcContractSchema.index({ endDate: 1, status: 1 });
amcContractSchema.index({ businessEdition: 1, status: 1 });

module.exports = mongoose.model('AmcContract', amcContractSchema);
