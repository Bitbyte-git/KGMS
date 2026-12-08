const mongoose = require('mongoose');

const quotationItemSchema = new mongoose.Schema(
  {
    quotation:   { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation', required: true },
    lineNumber:  { type: Number, required: true },
    itemType: {
      type: String,
      enum: ['PRODUCT', 'GENERATOR', 'SERVICE', 'ACCESSORY', 'CUSTOM'],
      required: true,
    },
    product:     { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    description: { type: String, required: true, trim: true },
    hsnCode:     { type: String, trim: true },
    unit:        { type: String, default: 'NOS' },
    quantity:    { type: Number, required: true, min: 0 },
    unitPrice:   { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 100 },
    discountAmount:  { type: Number, default: 0 },
    taxRate:     { type: Number, default: 0 },     // GST %
    taxAmount:   { type: Number, default: 0 },
    lineTotal:   { type: Number, default: 0 },     // (unitPrice - discount) * qty + tax
  },
  { timestamps: true }
);

quotationItemSchema.index({ quotation: 1, lineNumber: 1 });

module.exports = mongoose.model('QuotationItem', quotationItemSchema);
