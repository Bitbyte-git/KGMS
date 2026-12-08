const mongoose = require('mongoose');

const followUpSchema = new mongoose.Schema(
  {
    customer:  { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    enquiry:   { type: mongoose.Schema.Types.ObjectId, ref: 'Enquiry' },
    dueDate:   { type: Date, required: true },
    subject:   { type: String, trim: true },
    notes:     { type: String },
    status: {
      type: String,
      enum: ['PENDING', 'COMPLETED', 'MISSED', 'RESCHEDULED'],
      default: 'PENDING',
    },
    outcome:      { type: String },
    completedAt:  { type: Date },
    rescheduledTo:{ type: Date },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

followUpSchema.index({ assignedTo: 1, dueDate: 1 });
followUpSchema.index({ customer: 1 });
followUpSchema.index({ status: 1, dueDate: 1 });

module.exports = mongoose.model('FollowUp', followUpSchema);
