const mongoose = require('mongoose');
const { AUDIT_ACTIONS } = require('../../config/constants');

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorEmail: { type: String },             // denormalized – preserved even if user is deleted
    action: { type: String, enum: AUDIT_ACTIONS, required: true },
    module: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    previousValue: { type: mongoose.Schema.Types.Mixed },
    newValue: { type: mongoose.Schema.Types.Mixed },
    ipAddress: { type: String },
    userAgent: { type: String },
    businessEdition: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  {
    // Disable Mongoose timestamps – we manage 'timestamp' ourselves
    // No update or delete hooks – this collection is append-only
  }
);

auditLogSchema.index({ actor: 1, timestamp: -1 });
auditLogSchema.index({ module: 1, entityType: 1, entityId: 1 });
auditLogSchema.index({ timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
