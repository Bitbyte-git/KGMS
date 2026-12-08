const mongoose = require('mongoose');

const warrantyClaimSchema = new mongoose.Schema(
  {
    claimNumber:    { type: String, unique: true },
    warrantyRecord: { type: mongoose.Schema.Types.ObjectId, ref: 'WarrantyRecord', required: true },
    serviceRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest' },
    claimedIssue:   { type: String, required: true },
    claimDate:      { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CLOSED'],
      default: 'SUBMITTED',
    },
    reviewedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt:     { type: Date },
    rejectionReason:{ type: String },
    resolutionNotes:{ type: String },
    createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

warrantyClaimSchema.index({ warrantyRecord: 1 });
warrantyClaimSchema.index({ status: 1 });

module.exports = mongoose.model('WarrantyClaim', warrantyClaimSchema);
