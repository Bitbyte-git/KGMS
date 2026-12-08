const mongoose = require('mongoose');
const { MODULES, ACTIONS } = require('../../config/constants');

const permissionSetSchema = new mongoose.Schema(
  Object.fromEntries(MODULES.map((mod) => [mod, { type: [String], enum: ACTIONS, default: [] }])),
  { _id: false }
);

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
    isSystemRole: { type: Boolean, default: false },
    defaultPermissions: { type: permissionSetSchema, default: () => ({}) },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);



module.exports = mongoose.model('Role', roleSchema);
