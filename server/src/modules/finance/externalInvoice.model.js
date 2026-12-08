const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const externalInvoiceSchema = new mongoose.Schema(
  {
    externalId:     { type: String, required: true },   // ID from billing software
    invoiceNumber:  { type: String, required: true },
    customer:       { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },   // matched if found
    salesOrder:     { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' }, // matched if found
    businessEdition:{ type: String, enum: BUSINESS_EDITIONS },
    invoiceDate:    { type: Date },
    dueDate:        { type: Date },
    subtotal:       { type: Number, default: 0 },
    taxAmount:      { type: Number, default: 0 },
    totalAmount:    { type: Number, default: 0 },
    paidAmount:     { type: Number, default: 0 },
    outstandingAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['UNPAID', 'PARTIAL', 'PAID', 'OVERDUE', 'CANCELLED'],
      default: 'UNPAID',
    },
    isMockData:     { type: Boolean, default: false },   // true when adapter is in mock mode
    syncedAt:       { type: Date },
    rawPayload:     { type: mongoose.Schema.Types.Mixed },   // original response from billing system
  },
  { timestamps: true }
);

externalInvoiceSchema.index({ externalId: 1 }, { unique: true });
externalInvoiceSchema.index({ customer: 1 });
externalInvoiceSchema.index({ status: 1, dueDate: 1 });
externalInvoiceSchema.index({ businessEdition: 1 });

module.exports = mongoose.model('ExternalInvoice', externalInvoiceSchema);
