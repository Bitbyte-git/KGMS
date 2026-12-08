const config = require('../../config/env');
const LocalStorageAdapter = require('./localStorageAdapter');

let adapter;

switch (config.storage.adapter) {
  case 's3':
    // TODO: replace with S3StorageAdapter when AWS credentials are configured
    // const S3StorageAdapter = require('./s3StorageAdapter');
    // adapter = new S3StorageAdapter();
    throw new Error('S3 storage adapter is not yet configured.');
  case 'local':
  default:
    adapter = new LocalStorageAdapter();
}

module.exports = adapter;
