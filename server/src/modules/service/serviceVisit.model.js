const mongoose = require('mongoose');

const serviceVisitSchema = new mongoose.Schema(
  {
    serviceRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true },
    technician:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    visitDate:      { type: Date, required: true },
    arrivalTime:    { type: Date },
    departureTime:  { type: Date },
    diagnosis:      { type: String },
    workPerformed:  { type: String },
    observations:   { type: String },
    recommendations:{ type: String },
    generatorHourReading: { type: Number },
    photoKeys:      { type: [String], default: [] },
    status: {
      type: String,
      enum: ['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'ABORTED'],
      default: 'PLANNED',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

serviceVisitSchema.index({ serviceRequest: 1 });
serviceVisitSchema.index({ technician: 1, visitDate: -1 });

module.exports = mongoose.model('ServiceVisit', serviceVisitSchema);
