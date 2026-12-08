const mongoose = require('mongoose');

const componentServiceRecordSchema = new mongoose.Schema(
  {
    installedComponent: { type: mongoose.Schema.Types.ObjectId, ref: 'InstalledComponent', required: true },
    serviceRequest:     { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest' },
    serviceType: {
      type: String,
      enum: ['ROUTINE_SERVICE', 'EARLY_SERVICE', 'EMERGENCY_SERVICE'],
      default: 'ROUTINE_SERVICE',
    },
    servicedAt:         { type: Date, required: true },
    servicedBy:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    workDone:           { type: String },
    observations:       { type: String },
    // New due date after this service (servicedAt + serviceIntervalDays at time of service)
    nextDueDateSet:     { type: Date, required: true },
    createdBy:          { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

componentServiceRecordSchema.index({ installedComponent: 1, servicedAt: -1 });
componentServiceRecordSchema.index({ serviceRequest: 1 });

module.exports = mongoose.model('ComponentServiceRecord', componentServiceRecordSchema);
