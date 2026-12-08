const mongoose = require('mongoose');

const quotationApprovalSchema = new mongoose.Schema(
  {
    quotation:   { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation', required: true },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    requestedAt: { type: Date, default: Date.now },
    approver:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    action: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'RETURNED'],
      default: 'PENDING',
    },
    comments: { type: String },
    actedAt:  { type: Date },
  },
  { timestamps: true }
);

quotationApprovalSchema.index({ quotation: 1 });
quotationApprovalSchema.index({ approver: 1, action: 1 });

module.exports = mongoose.model('QuotationApproval', quotationApprovalSchema);
