const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const paymentRecordSchema = new mongoose.Schema(
  {
    externalPaymentId: { type: String },
    invoice:    { type: mongoose.Schema.Types.ObjectId, ref: 'ExternalInvoice' },
    customer:   { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    businessEdition: { type: String, enum: BUSINESS_EDITIONS },
    amount:     { type: Number, required: true, min: 0 },
    paymentDate:{ type: Date, required: true },
    paymentMode:{ type: String, enum: ['CASH', 'CHEQUE', 'NEFT', 'RTGS', 'UPI', 'CARD', 'OTHER'] },
    referenceNumber: { type: String },
    notes:      { type: String },
    isMockData: { type: Boolean, default: false },
    syncedAt:   { type: Date },
  },
  { timestamps: true }
);

paymentRecordSchema.index({ invoice: 1 });
paymentRecordSchema.index({ customer: 1, paymentDate: -1 });
paymentRecordSchema.index({ businessEdition: 1 });

module.exports = mongoose.model('PaymentRecord', paymentRecordSchema);
