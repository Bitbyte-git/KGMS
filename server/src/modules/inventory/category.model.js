const mongoose = require('mongoose');
const { BUSINESS_EDITIONS } = require('../../config/constants');

const attributeDefSchema = new mongoose.Schema(
  {
    key:      { type: String, required: true },
    label:    { type: String, required: true },
    type:     { type: String, enum: ['text', 'number', 'boolean', 'select'], default: 'text' },
    options:  { type: [String], default: [] },   // for 'select' type
    required: { type: Boolean, default: false },
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    name:    { type: String, required: true, trim: true },
    code:    { type: String, required: true, uppercase: true, trim: true },
    parent:  { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    level:   { type: Number, enum: [1, 2], default: 1 },   // 1=category, 2=subcategory
    attributes:       { type: [attributeDefSchema], default: [] },
    businessEditions: { type: [String], enum: BUSINESS_EDITIONS, default: [] },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

categorySchema.index({ code: 1 }, { unique: true });
categorySchema.index({ parent: 1 });
categorySchema.index({ level: 1 });

module.exports = mongoose.model('Category', categorySchema);
