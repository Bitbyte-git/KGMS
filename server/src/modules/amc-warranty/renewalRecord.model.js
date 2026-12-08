const mongoose = require('mongoose');

const renewalRecordSchema = new mongoose.Schema(
  {
    previousContract: { type: mongoose.Schema.Types.ObjectId, ref: 'AmcContract', required: true },
    newContract:      { type: mongoose.Schema.Types.ObjectId, ref: 'AmcContract' },
    contactedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    contactedAt:      { type: Date },
    customerDecision: {
      type: String,
      enum: ['RENEWED', 'DECLINED', 'PENDING', 'DEFERRED'],
      default: 'PENDING',
    },
    decisionDate:    { type: Date },
    declinedReason:  { type: String },
    notes:           { type: String },
  },
  { timestamps: true }
);

renewalRecordSchema.index({ previousContract: 1 });

module.exports = mongoose.model('RenewalRecord', renewalRecordSchema);
