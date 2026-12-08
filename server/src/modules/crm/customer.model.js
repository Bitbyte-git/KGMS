const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const addressSchema = new mongoose.Schema(
  {
    line1:   { type: String, trim: true },
    line2:   { type: String, trim: true },
    city:    { type: String, trim: true },
    state:   { type: String, trim: true },
    pincode: { type: String, trim: true },
    country: { type: String, trim: true, default: 'India' },
  },
  { _id: false }
);

const customerSchema = new mongoose.Schema(
  {
    customerId:       { type: String, unique: true },              // e.g. CUST-00001
    firstName:        { type: String, required: true, trim: true },
    lastName:         { type: String, trim: true },
    companyName:      { type: String, trim: true },
    mobile:           { type: String, required: true, trim: true },
    alternateMobile:  { type: String, trim: true },
    email:            { type: String, lowercase: true, trim: true },
    address:          { type: addressSchema, default: () => ({}) },
    gstin:            { type: String, uppercase: true, trim: true },
    businessEditions: { type: [String], enum: BUSINESS_EDITIONS, default: [] },
    source: {
      type: String,
      enum: ['WALK_IN', 'REFERENCE', 'ONLINE', 'CAMPAIGN', 'COLD_CALL', 'OTHER'],
      default: 'OTHER',
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tags:       { type: [String], default: [] },
    notes:      { type: String },
    isActive:   { type: Boolean, default: true },
    isDeleted:  { type: Boolean, default: false },
    totalGenerators: { type: Number, default: 0 },      // denormalized counter
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

customerSchema.index({ mobile: 1 });
customerSchema.index({ email: 1 });
customerSchema.index({ gstin: 1 });
customerSchema.index({ assignedTo: 1 });
customerSchema.index({ businessEditions: 1 });
customerSchema.index({ isDeleted: 1 });

customerSchema.virtual('fullName').get(function () {
  return this.lastName ? `${this.firstName} ${this.lastName}` : this.firstName;
});

customerSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Customer', customerSchema);
