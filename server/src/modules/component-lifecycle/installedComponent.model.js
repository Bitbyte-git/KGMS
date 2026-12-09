const mongoose = require('mongoose');
const { BUSINESS_EDITIONS, COMPONENT_STATUSES } = require('../../config/constants');

const installedComponentSchema = new mongoose.Schema(
  {
    componentMaster:    { type: mongoose.Schema.Types.ObjectId, ref: 'ComponentMaster', required: true },
    generator:          { type: mongoose.Schema.Types.ObjectId, ref: 'Generator', required: true },
    customer:           { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    businessEdition:    { type: String, enum: BUSINESS_EDITIONS, required: true },

    // Physical identification
    serialNumber:       { type: String, trim: true },
    partNumber:         { type: String, trim: true },
    brand:              { type: String, trim: true },

    // Lifecycle dates
    installationDate:   { type: Date, required: true },
    installedBy:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Per-instance interval configuration (overrides master defaults)
    serviceIntervalDays:{ type: Number, required: true },
    serviceIntervalHours:{ type: Number, min: 0 },
    lifecycleDays:      { type: Number, required: true },

    // Calculated fields (always derived, stored for query performance)
    nextServiceDueDate: { type: Date, required: true },
    hoursAtLastService: { type: Number, min: 0 },
    nextServiceDueHours:{ type: Number, min: 0 },
    expiryDate:         { type: Date },             // installationDate + lifecycleDays

    status: { type: String, enum: COMPONENT_STATUSES, default: 'ACTIVE' },

    lastServicedAt: { type: Date },

    // Replacement chain: when replaced, this record is closed and replacedBy points to successor
    replacedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'InstalledComponent' },

    notes:          { type: String },

    // ── CRITICAL: no shared lifecycle reset logic ──
    // Each InstalledComponent document is fully independent.
    // Updating one document MUST NEVER trigger updates to sibling components.

    isDeleted:  { type: Boolean, default: false },
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

installedComponentSchema.index({ generator: 1, status: 1 });
installedComponentSchema.index({ customer: 1, businessEdition: 1 });
installedComponentSchema.index({ nextServiceDueDate: 1, status: 1 });   // used by background job
installedComponentSchema.index({ expiryDate: 1 });
installedComponentSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('InstalledComponent', installedComponentSchema);
