const mongoose = require('mongoose');

// Stores a snapshot of the quotation at the time a revision is created
const quotationRevisionSchema = new mongoose.Schema(
  {
    quotation:          { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation', required: true },
    quotationNumber:    { type: String },
    newQuotationNumber: { type: String },
    version:            { type: Number, required: true },
    snapshotData:       { type: mongoose.Schema.Types.Mixed, required: true }, // full quotation + items snapshot
    changeType: {
      type: String,
      enum: ['PRICE_REDUCTION', 'CONFIG_CHANGE', 'PRICE_AND_CONFIG', 'OTHER'],
      default: 'OTHER',
    },
    previousGrandTotal: { type: Number, default: 0 },
    newGrandTotal:      { type: Number, default: 0 },
    priceDelta:         { type: Number, default: 0 },
    configSummary:      { type: String },
    otherChanges:       { type: String },
    revisionReason:     { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

quotationRevisionSchema.index({ quotation: 1, version: 1 });

module.exports = mongoose.model('QuotationRevision', quotationRevisionSchema);
