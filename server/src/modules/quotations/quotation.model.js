const mongoose = require('mongoose');
const { BUSINESS_EDITIONS, QUOTATION_STATUSES } = require('../../config/constants');

const quotationSchema = new mongoose.Schema(
  {
    quotationNumber: { type: String, unique: true },   // e.g. QT-HONDA-2026-00001 or -R1
    baseQuotationNumber: { type: String },             // original code before revisions
    enquiry: { type: mongoose.Schema.Types.ObjectId, ref: 'Enquiry', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    businessEdition: { type: String, enum: BUSINESS_EDITIONS, required: true },
    version: { type: Number, default: 1 },
    parentQuotation: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
    latestRevisionSummary: { type: mongoose.Schema.Types.Mixed },

    status: { type: String, enum: QUOTATION_STATUSES, default: 'DRAFT' },

    validUntil: { type: Date },
    paymentTerms: { type: String, trim: true },
    deliveryTerms: { type: String, trim: true },
    notes: { type: String },

    subtotal: { type: Number, default: 0 },
    totalDiscount: { type: Number, default: 0 },
    totalTax: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },

    requiresApproval: { type: Boolean, default: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    sentAt: { type: Date },

    customerResponse: {
      type: String,
      enum: ['ACCEPTED', 'REJECTED', 'NEGOTIATION', null],
      default: null,
    },
    customerResponseAt: { type: Date },
    customerResponseNotes: { type: String },

    convertedOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' },
    pdfStorageKey: { type: String },

    isDeleted: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

quotationSchema.index({ customer: 1, status: 1 });
quotationSchema.index({ enquiry: 1 });
quotationSchema.index({ businessEdition: 1, status: 1 });
quotationSchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Quotation', quotationSchema);
