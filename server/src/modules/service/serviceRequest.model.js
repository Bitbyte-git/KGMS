const mongoose = require('mongoose');
const { BUSINESS_EDITIONS, SERVICE_STATUSES } = require('../../config/constants');

const serviceRequestSchema = new mongoose.Schema(
  {
    serviceNumber:   { type: String, unique: true },   // SVC-2026-00001
    customer:        { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    generator:       { type: mongoose.Schema.Types.ObjectId, ref: 'Generator', required: true },
    businessEdition: { type: String, enum: BUSINESS_EDITIONS, required: true },
    serviceType: {
      type: String,
      enum: ['PREVENTIVE', 'BREAKDOWN', 'AMC_VISIT', 'WARRANTY_CLAIM', 'PAID'],
      required: true,
    },
    reportedIssue: { type: String },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
    },
    status: { type: String, enum: SERVICE_STATUSES, default: 'NEW' },
    amcContract:    { type: mongoose.Schema.Types.ObjectId, ref: 'AmcContract' },
    warrantyRecord: { type: mongoose.Schema.Types.ObjectId, ref: 'WarrantyRecord' },
    coverageStatus: {
      type: String,
      enum: ['AMC', 'WARRANTY', 'PAID', 'PENDING_VALIDATION'],
      default: 'PENDING_VALIDATION',
    },
    scheduledDate:      { type: Date },
    assignedTechnician: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    completedAt:        { type: Date },
    totalCharges:  { type: Number, default: 0 },
    notes:         { type: String },
    isDeleted:     { type: Boolean, default: false },
    createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

serviceRequestSchema.index({ customer: 1 });
serviceRequestSchema.index({ generator: 1, status: 1 });
serviceRequestSchema.index({ businessEdition: 1, status: 1 });
serviceRequestSchema.index({ scheduledDate: 1 });
serviceRequestSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
