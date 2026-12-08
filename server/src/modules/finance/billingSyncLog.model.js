const mongoose = require('mongoose');

const billingSyncLogSchema = new mongoose.Schema(
  {
    triggeredBy:   { type: String, enum: ['SCHEDULED', 'MANUAL'], default: 'SCHEDULED' },
    triggeredByUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    startedAt:     { type: Date, default: Date.now },
    completedAt:   { type: Date },
    status: {
      type: String,
      enum: ['RUNNING', 'SUCCESS', 'PARTIAL', 'FAILED'],
      default: 'RUNNING',
    },
    invoicesFetched:   { type: Number, default: 0 },
    invoicesCreated:   { type: Number, default: 0 },
    invoicesUpdated:   { type: Number, default: 0 },
    paymentsFetched:   { type: Number, default: 0 },
    errorMessage:      { type: String },
    isMockRun:         { type: Boolean, default: false },
  },
  { timestamps: true }
);

billingSyncLogSchema.index({ startedAt: -1 });
billingSyncLogSchema.index({ status: 1 });

module.exports = mongoose.model('BillingSyncLog', billingSyncLogSchema);
