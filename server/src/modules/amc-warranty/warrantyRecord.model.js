const mongoose = require('mongoose');
const { BUSINESS_EDITIONS, WARRANTY_STATUSES } = require('../../config/constants');

const warrantyRecordSchema = new mongoose.Schema(
  {
    warrantyNumber:  { type: String, unique: true },   // WR-2026-00001
    generator:       { type: mongoose.Schema.Types.ObjectId, ref: 'Generator', required: true },
    customer:        { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    businessEdition: { type: String, enum: BUSINESS_EDITIONS, required: true },
    startDate:       { type: Date, required: true },
    endDate:         { type: Date, required: true },
    coverageScope:   { type: String },
    exclusions:      { type: String },
    status:          { type: String, enum: WARRANTY_STATUSES, default: 'ACTIVE' },
    documentKey:     { type: String },
    remindersSent:   [{ daysBeforeExpiry: Number, sentAt: Date }],
    createdBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

warrantyRecordSchema.index({ generator: 1 });
warrantyRecordSchema.index({ customer: 1 });
warrantyRecordSchema.index({ endDate: 1, status: 1 });

module.exports = mongoose.model('WarrantyRecord', warrantyRecordSchema);
