const quotationService = require('./quotation.service');

describe('Quotation Service Calculations', () => {
  it('auto-approves only when a positive threshold covers the quotation total', () => {
    expect(quotationService.shouldAutoApprove(50000, 100000)).toBe(true);
    expect(quotationService.shouldAutoApprove(100000, 100000)).toBe(true);
    expect(quotationService.shouldAutoApprove(150000, 100000)).toBe(false);
    expect(quotationService.shouldAutoApprove(1000, 0)).toBe(false);
  });

  it('should accurately calculate line totals, GST (18% and 5%), discounts, and grand totals', () => {
    const items = [
      {
        itemType: 'GENERATOR',
        description: 'Cummins 250 kVA Silent DG Set',
        quantity: 1,
        unitPrice: 2000000,
        discountPercent: 10, // 200,000 discount -> 1,800,000 taxable
        taxRate: 18,         // 18% of 1,800,000 = 324,000 tax -> lineTotal = 2,124,000
      },
      {
        itemType: 'PRODUCT',
        description: 'Solar Inverter 10 kW',
        quantity: 2,
        unitPrice: 100000,   // sub = 200,000
        discountPercent: 0,  // discount = 0 -> taxable = 200,000
        taxRate: 5,          // 5% of 200,000 = 10,000 tax -> lineTotal = 210,000
      },
    ];

    const result = quotationService.calculateTotals(items);

    expect(result.subtotal).toBe(2200000);
    expect(result.totalDiscount).toBe(200000);
    expect(result.totalTax).toBe(334000);
    expect(result.grandTotal).toBe(2334000);

    expect(result.processedItems[0].lineTotal).toBe(2124000);
    expect(result.processedItems[1].lineTotal).toBe(210000);
  });

  it('should handle zero discounts and zero tax rates without NaN errors', () => {
    const items = [
      {
        itemType: 'SERVICE',
        description: 'Standard Delivery & Unloading',
        quantity: 1,
        unitPrice: 15000,
        discountPercent: 0,
        taxRate: 0,
      },
    ];

    const result = quotationService.calculateTotals(items);
    expect(result.subtotal).toBe(15000);
    expect(result.totalDiscount).toBe(0);
    expect(result.totalTax).toBe(0);
    expect(result.grandTotal).toBe(15000);
  });
});
