const mongoose = require('mongoose');

const componentReplacementSchema = new mongoose.Schema(
  {
    // The component that was removed
    oldComponent:   { type: mongoose.Schema.Types.ObjectId, ref: 'InstalledComponent', required: true },
    // The new component that replaced it
    newComponent:   { type: mongoose.Schema.Types.ObjectId, ref: 'InstalledComponent', required: true },
    serviceRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest' },
    replacedAt:     { type: Date, required: true },
    replacedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reason: {
      type: String,
      enum: ['ROUTINE_REPLACEMENT', 'FAILURE', 'UPGRADE', 'OBSOLESCENCE', 'DAMAGE', 'OTHER'],
      default: 'ROUTINE_REPLACEMENT',
    },
    notes:          { type: String },
    partsCost:      { type: Number, default: 0 },
    createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

componentReplacementSchema.index({ oldComponent: 1 });
componentReplacementSchema.index({ newComponent: 1 });
componentReplacementSchema.index({ serviceRequest: 1 });

module.exports = mongoose.model('ComponentReplacement', componentReplacementSchema);
