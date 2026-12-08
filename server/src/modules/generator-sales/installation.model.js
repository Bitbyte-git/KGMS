const mongoose = require('mongoose');

const installationSchema = new mongoose.Schema(
  {
    salesOrder:      { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
    generator:       { type: mongoose.Schema.Types.ObjectId, ref: 'Generator', required: true },
    scheduledDate:   { type: Date },
    actualDate:      { type: Date },
    technician:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    siteConditionNotes: { type: String },
    installationNotes:  { type: String },
    photoKeys:       { type: [String], default: [] },   // storage keys
    status: {
      type: String,
      enum: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'RESCHEDULED'],
      default: 'SCHEDULED',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

installationSchema.index({ salesOrder: 1 });
installationSchema.index({ generator: 1 });
installationSchema.index({ technician: 1 });

module.exports = mongoose.model('Installation', installationSchema);
