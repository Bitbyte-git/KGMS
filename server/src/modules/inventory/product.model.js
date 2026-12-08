const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const productSchema = new mongoose.Schema(
  {
    sku:         { type: String, required: true, unique: true, uppercase: true, trim: true },
    name:        { type: String, required: true, trim: true },
    description: { type: String },
    category:    { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    brand:       { type: String, trim: true },
    unit: {
      type: String,
      enum: ['NOS', 'SET', 'MTR', 'KG', 'LTR', 'BOX', 'PAIR', 'PKT', 'OTHER'],
      default: 'NOS',
    },
    hsnCode:       { type: String, trim: true },
    gstRate:       { type: Number, default: 18 },        // GST %
    purchasePrice: { type: Number, default: 0 },
    sellingPrice:  { type: Number, default: 0 },
    minimumStock:  { type: Number, default: 0 },
    reorderQuantity: { type: Number, default: 0 },
    imageKey:      { type: String },
    businessEditions: { type: [String], enum: BUSINESS_EDITIONS, default: [] },
    customAttributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    hasExpiry:     { type: Boolean, default: false },    // warehouse stock expiry tracking
    isActive:      { type: Boolean, default: true },
    isDeleted:     { type: Boolean, default: false },
    createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

productSchema.index({ category: 1 });
productSchema.index({ businessEditions: 1 });
productSchema.index({ isActive: 1, isDeleted: 1 });
productSchema.index({ name: 'text', sku: 'text' });   // text search

module.exports = mongoose.model('Product', productSchema);
