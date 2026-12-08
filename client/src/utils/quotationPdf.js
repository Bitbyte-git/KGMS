import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from './formatters';

// Number to Words Converter in Indian Numbering System (Lakhs & Crores)
export function numberToIndianWords(num) {
  if (!num || isNaN(num)) return 'Zero';
  num = Math.round(Number(num));

  const a = [
    '', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ',
    'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ',
    'Seventeen ', 'Eighteen ', 'Nineteen '
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function inWords(n) {
    if (n < 20) return a[n];
    const digit = n % 10;
    return b[Math.floor(n / 10)] + (digit ? ' ' + a[digit] : ' ');
  }

  let words = '';
  const crore = Math.floor(num / 10000000);
  num %= 10000000;
  const lakh = Math.floor(num / 100000);
  num %= 100000;
  const thousand = Math.floor(num / 1000);
  num %= 1000;
  const hundred = Math.floor(num / 100);
  num %= 100;

  if (crore > 0) words += inWords(crore) + 'Crore ';
  if (lakh > 0) words += inWords(lakh) + 'Lakh ';
  if (thousand > 0) words += inWords(thousand) + 'Thousand ';
  if (hundred > 0) words += inWords(hundred) + 'Hundred ';
  if (num > 0) words += (words !== '' ? 'and ' : '') + inWords(num);

  return 'Rupees ' + words.trim() + ' Only';
}

/**
 * Generates an official, luxury, executive A4 PDF quotation.
 */
export function downloadQuotationPdf(quotationData) {
  const {
    quotationNumber = 'QT-2026-0842',
    date = new Date(),
    validUntil = '30 Days from issue',
    customerName = 'Kaveri Hospital & Research Centre',
    businessEdition = 'CUMMINS',
    items = [
      {
        id: 1,
        desc: 'Cummins C250D5 Silent Diesel Generator Set (250 kVA Prime)',
        hsn: '8502',
        qty: 1,
        unitPrice: 2850000,
        gstRate: 18,
      },
    ],
    discountPct = 0,
    isApproved = true,
  } = quotationData;

  const subtotal = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const discountAmount = Math.round((subtotal * (discountPct || 0)) / 100);
  const taxableAmount = subtotal - discountAmount;
  const gstTotal = items.reduce((sum, item) => {
    const itemSub = item.qty * item.unitPrice;
    const itemTax = itemSub - (itemSub * (discountPct || 0)) / 100;
    return sum + Math.round((itemTax * (item.gstRate || 18)) / 100);
  }, 0);
  const grandTotal = taxableAmount + gstTotal;
  const cgst = Math.round(gstTotal / 2);
  const sgst = gstTotal - cgst;

  const issueDateFormatted = formatDate ? formatDate(date) : new Date(date).toLocaleDateString('en-IN');
  const validUntilFormatted =
    typeof validUntil === 'string' && validUntil.includes('Day')
      ? validUntil
      : formatDate
      ? formatDate(validUntil)
      : new Date(validUntil).toLocaleDateString('en-IN');

  const printWindow = window.open('', '_blank', 'width=920,height=980');
  if (!printWindow) {
    toast.error('Please allow popups for this site to download the quotation PDF.');
    return;
  }

  const rowsHtml = items
    .map(
      (item, idx) => `
      <tr>
        <td class="col-num">${idx + 1}</td>
        <td class="col-desc">
          <div class="item-title">${item.desc || 'Equipment / Service Item'}</div>
          <div class="item-meta">HSN ${item.hsn || '8502'} · GST ${item.gstRate || 18}%</div>
        </td>
        <td class="col-center">${item.qty}</td>
        <td class="col-right">${formatCurrency(item.unitPrice)}</td>
        <td class="col-right bold">${formatCurrency(item.qty * item.unitPrice)}</td>
      </tr>
    `
    )
    .join('');

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>KGMS_Quotation_${quotationNumber}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 0;
      background: #FFFFFF;
      color: #18181B;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 12px;
      line-height: 1.5;
    }
    .sheet {
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      padding: 16mm 18mm;
      position: relative;
    }
    .top-bar {
      height: 5px;
      background: #000000;
      border-radius: 3px;
      margin-bottom: 22px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 18px;
      border-bottom: 1px solid #E4E4E7;
      margin-bottom: 20px;
    }
    .brand-name {
      font-size: 22px;
      font-weight: 900;
      letter-spacing: -0.02em;
      color: #000000;
      margin: 0;
    }
    .brand-sub {
      font-size: 10.5px;
      font-weight: 600;
      color: #52525B;
      margin-top: 3px;
    }
    .brand-contact {
      font-size: 10px;
      color: #71717A;
      margin-top: 8px;
      line-height: 1.5;
    }
    .quote-badge-box {
      text-align: right;
    }
    .quote-pill {
      display: inline-block;
      background: #000000;
      color: #FFFFFF;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.12em;
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 8px;
    }
    .quote-num {
      font-size: 17px;
      font-weight: 800;
      color: #000000;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .quote-meta {
      font-size: 10.5px;
      color: #52525B;
      margin-top: 4px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 22px;
    }
    .info-card {
      background: #FAFAFA;
      border: 1px solid #E4E4E7;
      border-radius: 10px;
      padding: 14px 16px;
    }
    .info-label {
      font-size: 9.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #71717A;
      margin-bottom: 6px;
    }
    .customer-title {
      font-size: 14.5px;
      font-weight: 800;
      color: #000000;
      margin-bottom: 4px;
    }
    .info-text {
      font-size: 11px;
      color: #3F3F46;
      line-height: 1.55;
    }
    table.items {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 22px;
    }
    table.items thead th {
      background: #000000;
      color: #FFFFFF;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 11px 12px;
      text-align: left;
    }
    table.items thead th:first-child { border-radius: 8px 0 0 0; }
    table.items thead th:last-child { border-radius: 0 8px 0 0; }
    table.items tbody td {
      padding: 12px;
      border-bottom: 1px solid #E4E4E7;
      vertical-align: top;
      font-size: 11.5px;
    }
    table.items tbody tr:nth-child(even) {
      background: #FAFAFA;
    }
    .col-num { width: 38px; color: #71717A; font-weight: 700; }
    .col-center { width: 65px; text-align: center !important; font-weight: 700; }
    .col-right { width: 125px; text-align: right !important; font-variant-numeric: tabular-nums; }
    .bold { font-weight: 800; color: #000000; }
    .item-title { font-weight: 700; color: #000000; font-size: 12px; }
    .item-meta { font-size: 10px; color: #71717A; margin-top: 2px; }
    .summary-grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 20px;
      margin-bottom: 24px;
      align-items: start;
    }
    .words-box {
      background: #FAFAFA;
      border: 1px solid #E4E4E7;
      border-radius: 10px;
      padding: 14px 16px;
      margin-bottom: 12px;
    }
    .words-value {
      font-size: 11.5px;
      font-weight: 700;
      color: #000000;
      margin-top: 3px;
    }
    .totals-box {
      border: 1px solid #E4E4E7;
      border-radius: 10px;
      overflow: hidden;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 9px 14px;
      font-size: 11.5px;
      border-bottom: 1px solid #F4F4F5;
      color: #3F3F46;
    }
    .total-row strong { color: #000000; }
    .grand-total-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #000000;
      color: #FFFFFF;
      padding: 13px 14px;
      font-size: 14px;
      font-weight: 900;
    }
    .terms-box {
      border-top: 1px solid #E4E4E7;
      padding-top: 16px;
      margin-bottom: 26px;
    }
    .terms-list {
      margin: 6px 0 0 16px;
      padding: 0;
      font-size: 10.5px;
      color: #52525B;
      line-height: 1.6;
    }
    .footer-sign {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding-top: 12px;
    }
    .status-stamp {
      display: inline-block;
      border: 1.5px solid #000000;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: #000000;
    }
    .sign-block {
      text-align: right;
    }
    .sign-line {
      width: 170px;
      border-top: 1px solid #18181B;
      margin: 36px 0 6px auto;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top-bar"></div>

    <div class="header">
      <div>
        <img src="${window.location.origin}/assets/Logo.png" alt="KGMS Energy Private Limited" style="height: 44px; width: auto; object-fit: contain; display: block; margin-bottom: 6px;" />
        <h1 class="brand-name" style="font-size: 16px;">KGMS ENERGY PRIVATE LIMITED</h1>
        <div class="brand-sub">Authorized Sales & Service Partner · Cummins · Honda · Solar</div>
        <div class="brand-contact">
          132 Sir Thyagaraya Road, T. Nagar, Chennai - 600017, Tamil Nadu<br />
          Phone: +91 98401 23556 · Email: sales@kgmsenergy.com · GSTIN: 33AAACK4918Q1Z8
        </div>
      </div>
      <div class="quote-badge-box">
        <div class="quote-pill">PRICE QUOTATION</div>
        <div class="quote-num">${quotationNumber}</div>
        <div class="quote-meta">
          Date: <strong>${issueDateFormatted}</strong><br />
          Valid Until: <strong>${validUntilFormatted}</strong><br />
          Division: <strong>${businessEdition}</strong>
        </div>
      </div>
    </div>

    <div class="info-grid">
      <div class="info-card">
        <div class="info-label">Prepared For (Customer)</div>
        <div class="customer-title">${customerName}</div>
        <div class="info-text">
          Attn: Procurement / Facility Team<br />
          Delivery Location: As per customer site address
        </div>
      </div>
      <div class="info-card">
        <div class="info-label">Key Commercial Terms</div>
        <div class="info-text">
          <strong>Payment:</strong> 30% Advance, 70% Before Dispatch<br />
          <strong>Delivery:</strong> 2 to 3 Weeks from Order<br />
          <strong>Warranty:</strong> 24 Months Standard OEM Warranty
        </div>
      </div>
    </div>

    <table class="items">
      <thead>
        <tr>
          <th class="col-num">#</th>
          <th>Equipment / Item Description</th>
          <th class="col-center">Qty</th>
          <th class="col-right">Unit Price</th>
          <th class="col-right">Total</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="summary-grid">
      <div>
        <div class="words-box">
          <div class="info-label">Total Amount in Words</div>
          <div class="words-value">${numberToIndianWords(grandTotal)}</div>
        </div>
        <div class="words-box" style="margin-bottom: 0;">
          <div class="info-label">Bank Transfer Details (NEFT / RTGS)</div>
          <div class="info-text">
            <strong>Bank:</strong> HDFC Bank Ltd, T. Nagar, Chennai<br />
            <strong>Account Name:</strong> KGMS ENERGY PRIVATE LIMITED<br />
            <strong>A/C No:</strong> 50200084030193 · <strong>IFSC:</strong> HDFC0000004
          </div>
        </div>
      </div>

      <div class="totals-box">
        <div class="total-row">
          <span>Items Subtotal</span>
          <strong>${formatCurrency(subtotal)}</strong>
        </div>
        ${
          discountAmount > 0
            ? `<div class="total-row"><span>Discount (${discountPct}%)</span><strong>- ${formatCurrency(discountAmount)}</strong></div>`
            : ''
        }
        <div class="total-row">
          <span>Taxable Amount</span>
          <strong>${formatCurrency(taxableAmount)}</strong>
        </div>
        <div class="total-row">
          <span>CGST (9%)</span>
          <strong>${formatCurrency(cgst)}</strong>
        </div>
        <div class="total-row">
          <span>SGST (9%)</span>
          <strong>${formatCurrency(sgst)}</strong>
        </div>
        <div class="grand-total-bar">
          <span>Grand Total (Incl. GST)</span>
          <span>${formatCurrency(grandTotal)}</span>
        </div>
      </div>
    </div>

    <div class="terms-box">
      <div class="info-label">Simple Terms & Conditions</div>
      <ol class="terms-list">
        <li><strong>Taxes:</strong> GST is calculated as per current government rates.</li>
        <li><strong>Site Preparation:</strong> Unloading, concrete foundation, and earthing are arranged at site.</li>
        <li><strong>Warranty:</strong> Covered by standard OEM manufacturer warranty against manufacturing defects.</li>
        <li><strong>Quote Validity:</strong> Prices in this quote remain valid for 30 days from the issue date.</li>
      </ol>
    </div>

    <div class="footer-sign">
      <div>
        <div class="status-stamp">
          ${isApproved ? 'APPROVED QUOTATION' : 'DRAFT QUOTATION'}
        </div>
      </div>
      <div class="sign-block">
        <div style="font-size: 10.5px; font-weight: 800; color: #000000;">For KGMS ENERGY PRIVATE LIMITED</div>
        <div class="sign-line"></div>
        <div style="font-size: 11px; font-weight: 700; color: #000000;">Authorized Signatory</div>
      </div>
    </div>
  </div>

  <script>
    window.addEventListener('DOMContentLoaded', function() {
      setTimeout(function() { window.print(); }, 300);
    });
  </script>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
