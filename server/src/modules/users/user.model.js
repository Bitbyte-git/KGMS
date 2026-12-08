const mongoose = require('mongoose');
const { BUSINESS_EDITIONS, MODULES, ACTIONS } = require('../../config/constants');

const permissionOverrideSchema = new mongoose.Schema(
  Object.fromEntries(MODULES.map((mod) => [mod, { type: [String], enum: [...ACTIONS, '__inherit__'], default: null }])),
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    employeeId: { type: String, unique: true, sparse: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    mobile: { type: String, trim: true },
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    allowedEditions: {
      type: [String],
      enum: BUSINESS_EDITIONS,
      default: [],
    },
    // null for a module means "inherit from role"; an array overrides role defaults
    permissions: { type: permissionOverrideSchema, default: () => ({}) },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    profilePhoto: { type: String },           // storage key
    lastLoginAt: { type: Date },
    failedLoginCount: { type: Number, default: 0 },
    lockedUntil: { type: Date },
    passwordChangedAt: { type: Date },
    mustChangePassword: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });
userSchema.index({ isActive: 1, isDeleted: 1 });

// Virtual: full name
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Never expose passwordHash
userSchema.set('toJSON', {
  virtuals: true,
  transform(doc, ret) {
    delete ret.passwordHash;
    delete ret.failedLoginCount;
    delete ret.lockedUntil;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
