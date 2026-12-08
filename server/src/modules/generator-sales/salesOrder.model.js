const mongoose = require('mongoose');
const { BUSINESS_EDITIONS, SALES_ORDER_STATUSES } = require('../../config/constants');

const addressSchema = new mongoose.Schema(
  { line1: String, line2: String, city: String, state: String, pincode: String, country: { type: String, default: 'India' } },
  { _id: false }
);

const orderedItemSchema = new mongoose.Schema(
  {
    product:     { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    description: { type: String },
    quantity:    { type: Number, default: 1 },
    unitPrice:   { type: Number, default: 0 },
    lineTotal:   { type: Number, default: 0 },
  },
  { _id: false }
);

const salesOrderSchema = new mongoose.Schema(
  {
    orderNumber:    { type: String, unique: true },      // SO-HONDA-2026-00001
    quotation:      { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation', required: true },
    customer:       { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    businessEdition:{ type: String, enum: BUSINESS_EDITIONS, required: true },
    status:         { type: String, enum: SALES_ORDER_STATUSES, default: 'CONFIRMED' },
    orderedItems:   { type: [orderedItemSchema], default: [] },
    totalAmount:    { type: Number, default: 0 },
    deliveryAddress:{ type: addressSchema },
    expectedDeliveryDate: { type: Date },
    actualDeliveryDate:   { type: Date },
    installedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    installationDate:     { type: Date },
    handoverDate:         { type: Date },
    handoverSignatureKey: { type: String },
    notes:          { type: String },
    isDeleted:      { type: Boolean, default: false },
    createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

salesOrderSchema.index({ customer: 1, status: 1 });
salesOrderSchema.index({ businessEdition: 1, status: 1 });
salesOrderSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('SalesOrder', salesOrderSchema);
