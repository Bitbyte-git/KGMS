const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

const hashPassword = (plainText) => bcrypt.hash(plainText, SALT_ROUNDS);

const comparePassword = (plainText, hash) => bcrypt.compare(plainText, hash);

const validatePasswordPolicy = (password) => {
  const errors = [];
  if (password.length < 8) errors.push('Password must be at least 8 characters');
  if (!/[A-Z]/.test(password)) errors.push('Password must contain at least one uppercase letter');
  if (!/[0-9]/.test(password)) errors.push('Password must contain at least one number');
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('Password must contain at least one special character');
  return errors;
};

module.exports = { hashPassword, comparePassword, validatePasswordPolicy };
