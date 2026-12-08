const mongoose = require('mongoose');

const stockBalanceSchema = new mongoose.Schema(
  {
    product:     { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    warehouse:   { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
    quantity:    { type: Number, default: 0, min: 0 },
    reservedQty: { type: Number, default: 0, min: 0 },   // allocated but not yet dispatched
    expiryDate:  { type: Date },                          // for hasExpiry products
  },
  { timestamps: true }
);

// Unique per product+warehouse combination
stockBalanceSchema.index({ product: 1, warehouse: 1 }, { unique: true });

// Virtual: available quantity
stockBalanceSchema.virtual('availableQty').get(function () {
  return Math.max(0, this.quantity - this.reservedQty);
});

stockBalanceSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('StockBalance', stockBalanceSchema);
