const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const purchaseLineSchema = new mongoose.Schema(
  {
    product:       { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    description:   { type: String },
    quantity:      { type: Number, required: true, min: 1 },
    unitPrice:     { type: Number, required: true, min: 0 },
    taxRate:       { type: Number, default: 0 },
    taxAmount:     { type: Number, default: 0 },
    lineTotal:     { type: Number, default: 0 },
    warehouse:     { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
    expiryDate:    { type: Date },
  },
  { _id: false }
);

const purchaseRecordSchema = new mongoose.Schema(
  {
    purchaseNumber:  { type: String, unique: true },   // PUR-00001
    supplier:        { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
    supplierInvoiceNo: { type: String },
    businessEdition: { type: String, enum: BUSINESS_EDITIONS, required: true },
    purchaseDate:    { type: Date, required: true },
    items:           { type: [purchaseLineSchema], default: [] },
    subtotal:        { type: Number, default: 0 },
    totalTax:        { type: Number, default: 0 },
    grandTotal:      { type: Number, default: 0 },
    paymentStatus:   { type: String, enum: ['UNPAID', 'PARTIAL', 'PAID'], default: 'UNPAID' },
    status:          { type: String, enum: ['DRAFT', 'RECORDED'], default: 'RECORDED' },
    paidAmount:      { type: Number, default: 0 },
    notes:           { type: String },
    docKey:          { type: String },     // storage key for purchase invoice scan
    isDeleted:       { type: Boolean, default: false },
    createdBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

purchaseRecordSchema.index({ supplier: 1 });
purchaseRecordSchema.index({ businessEdition: 1 });
purchaseRecordSchema.index({ purchaseDate: -1 });

module.exports = mongoose.model('PurchaseRecord', purchaseRecordSchema);
