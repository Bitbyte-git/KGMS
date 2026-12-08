const mongoose = require('mongoose');

const serviceAssignmentSchema = new mongoose.Schema(
  {
    serviceRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true },
    technician:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedAt:     { type: Date, default: Date.now },
    scheduledDate:  { type: Date },
    scheduledTime:  { type: String },   // HH:MM 24-hour
    notes:          { type: String },
    status: {
      type: String,
      enum: ['ASSIGNED', 'ACCEPTED', 'DECLINED', 'COMPLETED'],
      default: 'ASSIGNED',
    },
  },
  { timestamps: true }
);

serviceAssignmentSchema.index({ serviceRequest: 1 });
serviceAssignmentSchema.index({ technician: 1, scheduledDate: 1 });

module.exports = mongoose.model('ServiceAssignment', serviceAssignmentSchema);
