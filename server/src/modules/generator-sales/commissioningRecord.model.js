const mongoose = require('mongoose');

const checklistItemSchema = new mongoose.Schema(
  { item: { type: String }, passed: { type: Boolean, default: false }, notes: { type: String } },
  { _id: false }
);

const commissioningRecordSchema = new mongoose.Schema(
  {
    salesOrder:   { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
    generator:    { type: mongoose.Schema.Types.ObjectId, ref: 'Generator', required: true },
    commissionedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    commissionedAt: { type: Date },
    checklist:    { type: [checklistItemSchema], default: [] },
    testRunDurationMinutes: { type: Number },
    testLoadKw:   { type: Number },
    observations: { type: String },
    result: {
      type: String,
      enum: ['PASSED', 'FAILED', 'CONDITIONAL'],
      default: 'PASSED',
    },
    reportDocKey: { type: String },
    customerSignatureKey: { type: String },
    createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

commissioningRecordSchema.index({ salesOrder: 1 });
commissioningRecordSchema.index({ generator: 1 });

module.exports = mongoose.model('CommissioningRecord', commissioningRecordSchema);
