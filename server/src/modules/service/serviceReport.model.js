const mongoose = require('mongoose');

const serviceReportSchema = new mongoose.Schema(
  {
    serviceRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true },
    serviceVisit:   { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceVisit', required: true },
    reportNumber:   { type: String, unique: true },   // SR-2026-00001
    summary:        { type: String, required: true },
    workDone:       { type: String },
    recommendations:{ type: String },
    labourCharges:  { type: Number, default: 0 },
    partsCharges:   { type: Number, default: 0 },
    travelCharges:  { type: Number, default: 0 },
    otherCharges:   { type: Number, default: 0 },
    totalCharges:   { type: Number, default: 0 },
    customerSignatureKey: { type: String },
    customerSignedAt:     { type: Date },
    pdfStorageKey:  { type: String },
    status: {
      type: String,
      enum: ['DRAFT', 'SUBMITTED', 'CUSTOMER_SIGNED', 'FINALIZED'],
      default: 'DRAFT',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

serviceReportSchema.index({ serviceRequest: 1 });

module.exports = mongoose.model('ServiceReport', serviceReportSchema);
