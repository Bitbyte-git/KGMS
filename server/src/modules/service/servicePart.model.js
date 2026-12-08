const mongoose = require('mongoose');

const servicePartSchema = new mongoose.Schema(
  {
    serviceRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true },
    serviceVisit:   { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceVisit' },
    product:        { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    warehouse:      { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
    description:    { type: String },
    quantity:       { type: Number, required: true, min: 0.01 },
    unitPrice:      { type: Number, default: 0 },
    lineTotal:      { type: Number, default: 0 },
    isBillable:     { type: Boolean, default: true },   // false if covered by AMC/warranty
    stockTransactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'StockTransaction' },
    createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

servicePartSchema.index({ serviceRequest: 1 });
servicePartSchema.index({ product: 1 });

module.exports = mongoose.model('ServicePart', servicePartSchema);
