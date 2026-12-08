const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const warehouseSchema = new mongoose.Schema(
  {
    name:    { type: String, required: true, trim: true },
    code:    { type: String, required: true, unique: true, uppercase: true, trim: true },
    address: { type: String },
    businessEditions: { type: [String], enum: BUSINESS_EDITIONS, default: [] },
    isActive:  { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Warehouse', warehouseSchema);
