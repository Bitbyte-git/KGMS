const mongoose = require('mongoose');

const customerInteractionSchema = new mongoose.Schema(
  {
    customer:  { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    enquiry:   { type: mongoose.Schema.Types.ObjectId, ref: 'Enquiry' },
    interactionType: {
      type: String,
      enum: ['CALL', 'EMAIL', 'VISIT', 'WHATSAPP', 'SMS', 'NOTE'],
      required: true,
    },
    subject:        { type: String, trim: true },
    notes:          { type: String, required: true },
    outcome:        { type: String },
    nextAction:     { type: String },
    nextActionDate: { type: Date },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

customerInteractionSchema.index({ customer: 1, createdAt: -1 });
customerInteractionSchema.index({ enquiry: 1 });
customerInteractionSchema.index({ recordedBy: 1 });

module.exports = mongoose.model('CustomerInteraction', customerInteractionSchema);
