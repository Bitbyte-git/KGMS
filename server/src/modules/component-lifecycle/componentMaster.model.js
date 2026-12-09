const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const componentMasterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String },
    applicableEditions: { type: [String], enum: BUSINESS_EDITIONS, default: [] },
    defaultServiceIntervalDays: { type: Number, default: 180 },
    defaultServiceIntervalHours:{ type: Number, min: 0 },
    defaultLifecycleDays:       { type: Number, default: 365 },
    isActive:  { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ComponentMaster', componentMasterSchema);
