const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const StorageAdapter = require('./storageAdapter');
const config = require('../../config/env');

class LocalStorageAdapter extends StorageAdapter {
  constructor() {
    super();
    this.baseDir = path.resolve(process.cwd(), config.storage.localUploadDir || 'uploads');
  }

  _ensureDir(folder) {
    const dir = path.join(this.baseDir, folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    return dir;
  }

  async upload(buffer, filename, folder, mimeType) {
    const dir = this._ensureDir(folder);
    const ext = path.extname(filename);
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const filePath = path.join(dir, unique);
    fs.writeFileSync(filePath, buffer);
    const key = `${folder}/${unique}`;
    return { key, url: `/uploads/${key}` };
  }

  async getUrl(key) {
    return `/uploads/${key}`;
  }

  async delete(key) {
    const filePath = path.join(this.baseDir, key);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
}

module.exports = LocalStorageAdapter;
