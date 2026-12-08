const mongoose = require('mongoose');
const { NOTIFICATION_TYPES } = require('../../config/constants');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    relatedEntity: { type: String },          // collection name
    relatedId: { type: mongoose.Schema.Types.ObjectId },
    businessEdition: { type: String },
    isRead: { type: Boolean, default: false },
    deliveredVia: { type: [String], default: ['IN_APP'] },
    readAt: { type: Date },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ relatedEntity: 1, relatedId: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
