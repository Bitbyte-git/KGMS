const mongoose = require('mongoose');

const generatorDeliverySchema = new mongoose.Schema(
  {
    salesOrder:   { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder', required: true },
    generator:    { type: mongoose.Schema.Types.ObjectId, ref: 'Generator', required: true },
    scheduledDate:{ type: Date },
    actualDate:   { type: Date },
    deliveryMode: { type: String, enum: ['SELF_PICKUP', 'COMPANY_DELIVERY', 'THIRD_PARTY'], default: 'COMPANY_DELIVERY' },
    vehicleNumber:{ type: String },
    driverName:   { type: String },
    deliveryNotes:{ type: String },
    challanNumber:{ type: String },
    challanDocKey:{ type: String },   // storage key for delivery challan
    status: {
      type: String,
      enum: ['SCHEDULED', 'IN_TRANSIT', 'DELIVERED', 'FAILED', 'RESCHEDULED'],
      default: 'SCHEDULED',
    },
    deliveredBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

generatorDeliverySchema.index({ salesOrder: 1 });
generatorDeliverySchema.index({ generator: 1 });

module.exports = mongoose.model('GeneratorDelivery', generatorDeliverySchema);
