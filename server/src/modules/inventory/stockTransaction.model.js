const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const stockTransactionSchema = new mongoose.Schema(
  {
    product:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    warehouse: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
    transactionType: {
      type: String,
      enum: ['INWARD', 'OUTWARD', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'TRANSFER_IN', 'TRANSFER_OUT', 'RESERVE', 'UNRESERVE'],
      required: true,
    },
    quantity:     { type: Number, required: true },   // always positive; type conveys direction
    balanceAfter: { type: Number, required: true },
    referenceType: {
      type: String,
      enum: ['PURCHASE', 'SALES_ORDER', 'SERVICE_REQUEST', 'ADJUSTMENT', 'TRANSFER', 'MANUAL'],
    },
    referenceId:    { type: mongoose.Schema.Types.ObjectId },
    reason:         { type: String },
    businessEdition:{ type: String, enum: BUSINESS_EDITIONS },
    createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

stockTransactionSchema.index({ product: 1, createdAt: -1 });
stockTransactionSchema.index({ warehouse: 1 });
stockTransactionSchema.index({ referenceType: 1, referenceId: 1 });
stockTransactionSchema.index({ transactionType: 1 });

module.exports = mongoose.model('StockTransaction', stockTransactionSchema);
