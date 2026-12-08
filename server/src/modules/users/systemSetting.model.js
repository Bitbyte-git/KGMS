const mongoose = require('mongoose');

const systemSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, uppercase: true, trim: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    group: {
      type: String,
      enum: ['TAX', 'INVENTORY', 'SERVICE', 'NOTIFICATION', 'SYSTEM', 'SECURITY', 'FINANCE'],
      required: true,
    },
    label: { type: String, required: true },
    description: { type: String },
    isEditable: { type: Boolean, default: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

systemSettingSchema.index({ group: 1 });

module.exports = mongoose.model('SystemSetting', systemSettingSchema);
