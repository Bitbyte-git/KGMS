const mongoose = require('mongoose');
const { BUSINESS_EDITIONS, ENQUIRY_STATUSES } = require('../../config/constants');

const enquirySchema = new mongoose.Schema(
  {
    enquiryId: { type: String, unique: true },               // e.g. ENQ-00001
    customer:  { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    businessEdition: { type: String, enum: BUSINESS_EDITIONS, required: true },
    enquiryType: {
      type: String,
      enum: ['GENERATOR', 'SOLAR', 'SPARE_PARTS', 'SERVICE'],
      required: true,
    },
    source: {
      type: String,
      enum: ['WALK_IN', 'REFERENCE', 'ONLINE', 'CAMPAIGN', 'COLD_CALL', 'OTHER'],
      default: 'OTHER',
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
    },
    requirementDescription: { type: String },
    estimatedValue: { type: Number, default: 0 },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: 'NEW',
    },
    lostReason:    { type: String },
    approvalStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
    },
    approvalComments: { type: String },
    approvedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt:       { type: Date },
    rejectedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectedAt:       { type: Date },
    nextFollowUpDate: { type: Date },
    qualifiedAt:   { type: Date },
    convertedQuotation: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
    convertedOrder:     { type: mongoose.Schema.Types.ObjectId, ref: 'SalesOrder' },
    isDeleted: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

enquirySchema.index({ customer: 1 });
enquirySchema.index({ assignedTo: 1 });
enquirySchema.index({ status: 1, businessEdition: 1 });
enquirySchema.index({ nextFollowUpDate: 1 });
enquirySchema.index({ isDeleted: 1 });

module.exports = mongoose.model('Enquiry', enquirySchema);
