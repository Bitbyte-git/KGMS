const mongoose = require('mongoose');

const amcScheduleSchema = new mongoose.Schema(
  {
    amcContract:   { type: mongoose.Schema.Types.ObjectId, ref: 'AmcContract', required: true },
    visitNumber:   { type: Number, required: true },   // 1, 2, 3...
    scheduledDate: { type: Date, required: true },
    actualDate:    { type: Date },
    status: {
      type: String,
      enum: ['SCHEDULED', 'COMPLETED', 'MISSED', 'RESCHEDULED', 'CANCELLED'],
      default: 'SCHEDULED',
    },
    serviceRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest' },
    notes:          { type: String },
    completedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

amcScheduleSchema.index({ amcContract: 1, visitNumber: 1 });
amcScheduleSchema.index({ scheduledDate: 1, status: 1 });

module.exports = mongoose.model('AmcSchedule', amcScheduleSchema);
