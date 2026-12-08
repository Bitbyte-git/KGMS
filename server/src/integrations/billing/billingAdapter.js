/**
 * Billing Adapter Interface
 * All concrete adapters must implement these methods.
 */
class BillingAdapter {
  /**
   * Fetch invoices created or updated since the given date.
   * @param {Date} since
   * @returns {Promise<Array>} raw invoice objects
   */
  async fetchInvoices(since) {
    throw new Error('fetchInvoices() not implemented');
  }

  /**
   * Fetch payment records created or updated since the given date.
   * @param {Date} since
   * @returns {Promise<Array>} raw payment objects
   */
  async fetchPayments(since) {
    throw new Error('fetchPayments() not implemented');
  }

  /**
   * Returns true if this adapter is using mock/placeholder data.
   */
  isMock() {
    return false;
  }
}

module.exports = BillingAdapter;
