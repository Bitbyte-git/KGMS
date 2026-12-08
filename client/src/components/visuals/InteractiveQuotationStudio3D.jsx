import { useState } from 'react';
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Download,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Building2,
  FileCheck2,
  Printer,
  Sliders,
  DollarSign,
  Percent,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { downloadQuotationPdf } from '../../utils/quotationPdf';
import Select from '../ui/Select';

const DEFAULT_ITEMS = [
  {
    id: 1,
    desc: 'Cummins C250D5 Silent Diesel Generator Set (250 kVA / 200 kWe Prime)',
    hsn: '8502',
    qty: 1,
    unitPrice: 2850000,
    gstRate: 18,
  },
  {
    id: 2,
    desc: 'Motorized Auto-Mains Failure (AMF) 400A 4-Pole Synchronizing Panel',
    hsn: '8537',
    qty: 1,
    unitPrice: 185000,
    gstRate: 18,
  },
  {
    id: 3,
    desc: 'Armoured 3.5C x 300 sq.mm XLPE Copper Power Cabling (per meter)',
    hsn: '8544',
    qty: 45,
    unitPrice: 3200,
    gstRate: 18,
  },
  {
    id: 4,
    desc: 'Rigid Acoustic Exhaust Piping with Thermal Glasswool Insulation',
    hsn: '7306',
    qty: 1,
    unitPrice: 95000,
    gstRate: 18,
  },
];

export const InteractiveQuotationStudio3D = () => {
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [discountPct, setDiscountPct] = useState(5);
  const [customerName, setCustomerName] = useState('Kaveri Hospital & Research Centre');
  const [isApproved, setIsApproved] = useState(false);

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const taxableAmount = subtotal - discountAmount;
  const gstTotal = items.reduce((sum, item) => {
    const itemSubtotal = item.qty * item.unitPrice;
    const itemTaxable = itemSubtotal - (itemSubtotal * discountPct) / 100;
    return sum + Math.round((itemTaxable * item.gstRate) / 100);
  }, 0);
  const grandTotal = taxableAmount + gstTotal;

  const handleAddItem = () => {
    const newItem = {
      id: Date.now(),
      desc: 'Standard Field Engineering Installation, Testing & Commissioning Service',
      hsn: '9987',
      qty: 1,
      unitPrice: 65000,
      gstRate: 18,
    };
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (id) => {
    if (items.length <= 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const handleUpdateItem = (id, field, value) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  const handleExportPdf = () => {
    downloadQuotationPdf({
      quotationNumber: 'QT-2026-0842',
      customerName,
      items,
      discountPct,
      isApproved,
      businessEdition: 'CUMMINS',
    });
  };

  return (
    <div className="p-4 sm:p-7 bg-white rounded-2xl border border-zinc-200 shadow-xs w-full max-w-full overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-100">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-black bg-zinc-100 border border-zinc-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5">
            <FileSpreadsheet size={11} />
            Easy Quote Builder
          </span>
          <h3 className="font-display text-base font-black text-black tracking-tight mt-1">
            Build & Preview Customer Price Quote
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsApproved(!isApproved)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${isApproved
                ? 'bg-black text-white font-black'
                : 'bg-white border border-zinc-200 text-black hover:border-black'
              }`}
          >
            <CheckCircle2 size={14} className={isApproved ? 'text-white' : 'text-zinc-400'} />
            <span>{isApproved ? 'Quote Approved' : 'Approve Quote'}</span>
          </button>

          <button
            onClick={handleExportPdf}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-black hover:bg-zinc-800 text-white shadow-sm transition-all cursor-pointer active:scale-95"
            title="Download PDF Quote"
          >
            <Download size={14} className="text-white" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left: Dynamic Line Item Controls (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200">
            <label className="text-xs font-black text-black block mb-1">Customer Name</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 text-xs font-bold bg-white border border-zinc-200 rounded-lg text-black focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black"
              placeholder="Client Name"
            />
          </div>

          {/* Interactive Discount Slider */}
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200">
            <div className="flex items-center justify-between text-xs font-black text-black mb-2">
              <span className="flex items-center gap-1">
                <Percent size={13} className="text-black" />
                Customer Discount
              </span>
              <span className="text-black font-black font-mono text-sm">{discountPct}% Off</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value))}
              className="w-full accent-black cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-500 font-medium mt-1">
              <span>0% (No Discount)</span>
              <span>10% (Special)</span>
              <span>20% (Max)</span>
            </div>
          </div>

          {/* Line Items Editor List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-black text-black">
              <span>Items & Prices</span>
              <button
                onClick={handleAddItem}
                className="text-2xs text-black hover:underline flex items-center gap-1 font-black cursor-pointer"
              >
                <Plus size={12} />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-white border border-zinc-200 shadow-2xs hover:border-black transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <input
                      type="text"
                      value={item.desc}
                      onChange={(e) => handleUpdateItem(item.id, 'desc', e.target.value)}
                      className="text-xs font-bold text-black w-full bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-black rounded p-0.5"
                    />
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-zinc-300 hover:text-rose-600 p-1 shrink-0 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 pt-2 border-t border-zinc-100 text-xs">
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 block uppercase">Qty</span>
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => handleUpdateItem(item.id, 'qty', Math.max(1, Number(e.target.value)))}
                        className="w-full px-2 py-1 text-xs font-bold border border-zinc-200 rounded-lg text-black"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 block uppercase">Unit Rate (₹)</span>
                      <input
                        type="number"
                        step="1000"
                        value={item.unitPrice}
                        onChange={(e) => handleUpdateItem(item.id, 'unitPrice', Number(e.target.value))}
                        className="w-full px-2 py-1 text-xs font-bold border border-zinc-200 rounded-lg text-black"
                      />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-zinc-400 block uppercase mb-1">GST %</span>
                      <Select
                        value={item.gstRate}
                        onChange={(e) => handleUpdateItem(item.id, 'gstRate', Number(e.target.value))}
                        allowOther={false}
                      >
                        <option value="5">5% (Solar)</option>
                        <option value="18">18% (Standard)</option>
                        <option value="28">28% (Luxury)</option>
                      </Select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live Formal Preview Sheet (7 Cols) */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl p-4 sm:p-7 bg-white border border-zinc-300 shadow-sm relative overflow-hidden w-full max-w-full">
            {/* Watermark Crest */}
            <div className="absolute right-6 -bottom-10 opacity-[0.03] pointer-events-none">
              <Building2 size={240} />
            </div>

            {/* Document Header */}
            <div className="flex items-start justify-between pb-4 border-b-2 border-black">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-black text-base tracking-tight text-black">
                    KGMS
                  </span>
                  <span className="font-display font-black text-base tracking-tight text-black">
                    ENERGY
                  </span>
                  <span className="text-2xs font-mono font-bold text-zinc-400">PVT LTD</span>
                </div>
                <p className="text-[10px] text-zinc-500 mt-0.5 font-medium">
                  Authorised Sales, Service & Engineering Systems Provider
                </p>
                <p className="text-[10px] text-zinc-400 font-mono">
                  GSTIN: 33AAACK4910Q1Z8 · CIN: U40106TN2022PTC150241
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs font-mono font-black text-black block">
                  QT-2026-0842
                </span>
                <span className="text-[10px] text-zinc-400">Date: {new Date().toLocaleDateString('en-IN')}</span>
                <span className="text-[10px] text-black font-bold block">Validity: 30 Days</span>
              </div>
            </div>

            {/* Client Addressee Box */}
            <div className="py-3 border-b border-zinc-100 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Valued Customer</span>
                <p className="font-black text-black text-sm">{customerName}</p>
              </div>
              <div className="text-right">
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-zinc-100 text-black border border-zinc-200">
                  Prime Commercial Quotation
                </span>
              </div>
            </div>

            {/* Bill of Quantities Table */}
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-400 font-black text-[10px] uppercase">
                    <th className="py-2 text-left">Item Description</th>
                    <th className="py-2 text-center w-12">Qty</th>
                    <th className="py-2 text-right w-24">Rate (₹)</th>
                    <th className="py-2 text-right w-24">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-zinc-50/50">
                      <td className="py-2.5 font-medium text-black pr-2">
                        {item.desc}
                        <span className="text-[10px] text-zinc-400 block font-mono">HSN: {item.hsn} · GST: {item.gstRate}%</span>
                      </td>
                      <td className="py-2.5 text-center font-bold text-black">{item.qty}</td>
                      <td className="py-2.5 text-right tabular-nums text-zinc-600">{formatCurrency(item.unitPrice)}</td>
                      <td className="py-2.5 text-right tabular-nums font-black text-black">
                        {formatCurrency(item.qty * item.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Commercial Summary Calculation Totals */}
            <div className="mt-4 pt-3 border-t-2 border-zinc-100 flex justify-end w-full">
              <div className="w-full sm:w-64 space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Gross Subtotal:</span>
                  <span className="font-bold tabular-nums text-black">{formatCurrency(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-rose-700 font-bold">
                    <span>Discount ({discountPct}%):</span>
                    <span className="tabular-nums">- {formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>Taxable Base:</span>
                  <span className="font-bold tabular-nums text-black">{formatCurrency(taxableAmount)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>GST Taxes (CGST + SGST):</span>
                  <span className="font-bold tabular-nums text-black">+{formatCurrency(gstTotal)}</span>
                </div>
                <div className="pt-2 border-t-2 border-black flex justify-between text-black font-black text-sm">
                  <span>Grand Total (INR):</span>
                  <span className="tabular-nums text-base">{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* 3D Visual Management Stamp / Approval Seal */}
            {isApproved && (
              <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between animate-in zoom-in-95 duration-200">
                <div className="flex items-center gap-2 text-xs text-black font-bold">
                  <div className="w-8 h-8 rounded-full border-2 border-black text-black flex items-center justify-center font-black text-2xs rotate-[-12deg] shadow-xs">
                    SEAL
                  </div>
                  <div>
                    <span className="block leading-none font-black">AUTHORIZED COMMERCIAL APPROVAL</span>
                    <span className="text-[10px] text-zinc-500 font-normal">Digitally certified for immediate dispatch</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveQuotationStudio3D;
