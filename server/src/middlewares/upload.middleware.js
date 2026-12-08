const multer = require('multer');
const path = require('path');
const config = require('../config/env');
const { error } = require('../utils/response');

const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/webp',
  'application/pdf',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const storage = multer.memoryStorage(); // files stored in memory then passed to storage adapter

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed: ${file.mimetype}`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

// Error handler specifically for multer errors
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return error(res, 'File size exceeds the 10 MB limit', 400, [], 'FILE_TOO_LARGE');
    }
    return error(res, `File upload error: ${err.message}`, 400, [], 'FILE_UPLOAD_ERROR');
  }
  if (err) {
    return error(res, err.message, 400, [], 'FILE_UPLOAD_ERROR');
  }
  next();
};

module.exports = { upload, handleMulterError };
