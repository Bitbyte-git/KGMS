const mongoose = require('mongoose');

const reconciliationRecordSchema = new mongoose.Schema(
  {
    invoice:       { type: mongoose.Schema.Types.ObjectId, ref: 'ExternalInvoice', required: true },
    erpReference:  { type: mongoose.Schema.Types.ObjectId },   // salesOrder or serviceRequest ID
    erpEntityType: { type: String },                           // 'SalesOrder' | 'ServiceRequest'
    matchType: {
      type: String,
      enum: ['AUTO_MATCHED', 'MANUAL_MATCHED', 'UNMATCHED'],
      default: 'UNMATCHED',
    },
    matchedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    matchedAt:     { type: Date },
    discrepancyAmount: { type: Number, default: 0 },
    notes:         { type: String },
  },
  { timestamps: true }
);

reconciliationRecordSchema.index({ invoice: 1 });
reconciliationRecordSchema.index({ matchType: 1 });

module.exports = mongoose.model('ReconciliationRecord', reconciliationRecordSchema);
