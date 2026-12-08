/**
 * Storage Adapter Interface
 */
class StorageAdapter {
  /**
   * @param {Buffer} buffer  File content
   * @param {string} filename  Original filename
   * @param {string} folder   Destination folder (e.g. 'quotations', 'signatures')
   * @param {string} mimeType
   * @returns {Promise<{ key: string, url: string }>}
   */
  async upload(buffer, filename, folder, mimeType) {
    throw new Error('upload() not implemented');
  }

  /**
   * @param {string} key  Storage key returned by upload()
   * @param {number} expiresInSeconds
   * @returns {Promise<string>} Signed or public URL
   */
  async getUrl(key, expiresInSeconds = 3600) {
    throw new Error('getUrl() not implemented');
  }

  /**
   * @param {string} key
   */
  async delete(key) {
    throw new Error('delete() not implemented');
  }
}

module.exports = StorageAdapter;
