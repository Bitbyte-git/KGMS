const mongoose = require('mongoose');

const jobLockSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    lockedUntil: { type: Date, required: true },
    owner: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('JobLock', jobLockSchema);
