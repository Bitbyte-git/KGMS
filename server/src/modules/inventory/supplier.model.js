const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    code:         { type: String, unique: true, uppercase: true, trim: true },
    contactPerson:{ type: String, trim: true },
    mobile:       { type: String, trim: true },
    email:        { type: String, lowercase: true, trim: true },
    gstin:        { type: String, uppercase: true, trim: true },
    address: {
      line1: String, line2: String, city: String,
      state: String, pincode: String, country: { type: String, default: 'India' },
    },
    paymentTerms: { type: String },
    bankDetails: {
      bankName:      { type: String },
      accountNumber: { type: String },
      ifscCode:      { type: String },
    },
    isActive:  { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

supplierSchema.index({ code: 1 });
supplierSchema.index({ name: 1 });

module.exports = mongoose.model('Supplier', supplierSchema);
