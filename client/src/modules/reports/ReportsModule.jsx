import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Download,
  FileSpreadsheet,
  Filter,
  Calendar,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import { formatCurrency } from '../../utils/formatters';
import reportsService from '../../services/reports.service';

const REPORT_TEMPLATES = [
  { id: 'sales-summary', title: 'Monthly Sales & Revenue Report', category: 'Sales', format: 'CSV / Excel' },
  { id: 'conversion-funnel', title: 'Enquiry to Quotation Conversion Funnel', category: 'CRM', format: 'CSV / Excel' },
  { id: 'stock-valuation', title: 'Inventory Valuation & Reorder Ledger', category: 'Inventory', format: 'CSV / Excel' },
  { id: 'technician-sla', title: 'Service SLA & Technician Performance', category: 'Service', format: 'CSV / Excel' },
  { id: 'amc-renewals', title: 'Upcoming AMC Contract Renewals & Expiries', category: 'AMC', format: 'CSV / Excel' },
  { id: 'component-wear', title: 'Component Wear & Replacement Audit', category: 'Lifecycle', format: 'CSV / Excel' },
  { id: 'gst-summary', title: 'GST Summary Report for Filing (GSTR-1 Ready)', category: 'Finance', format: 'CSV / Excel' },
];

export const ReportsModule = () => {
  const activeEdition = useSelector(selectActiveEdition);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [fromDate, setFromDate] = useState('2026-11-01');
  const [toDate, setToDate] = useState('2026-12-31');
  const [taxSummary, setTaxSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReportsData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { from: fromDate, to: toDate };
      if (activeEdition) params.edition = activeEdition;
      const res = await reportsService.getTaxSummary(params);
      setTaxSummary(res.data || null);
    } catch (_) {
      // Keep UI functional even if no tax records exist yet
    } finally {
      setLoading(false);
    }
  }, [activeEdition, fromDate, toDate]);

  useEffect(() => {
    fetchReportsData();
  }, [fetchReportsData]);

  const filteredReports = REPORT_TEMPLATES.filter(
    (r) => selectedCategory === 'ALL' || r.category === selectedCategory
  );

  const handleDownloadCsv = (reportTitle) => {
    const editionLabel = activeEdition || 'ALL';
    const rows = [
      ['KGMS Energy ERP - Official Report Export'],
      ['Report', reportTitle],
      ['Business Edition', editionLabel],
      ['Period', `${fromDate} to ${toDate}`],
      ['Generated At', new Date().toISOString()],
      [],
      ['Metric / Category', 'Value'],
      ['Total Taxable Value (INR)', taxSummary?.totalTaxableAmount ?? 0],
      ['Total GST Collected (INR)', taxSummary?.totalTaxAmount ?? 0],
      ['Total Billed Invoices (INR)', taxSummary?.totalGrandAmount ?? 0],
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KGMS_${reportTitle.replace(/[^a-z0-9]/gi, '_')}_${editionLabel}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${reportTitle} (CSV)`);
  };

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* Header */}
      <div className="bg-black text-white rounded-2xl p-6 sm:p-7 border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ANALYTICS & GST REPORTING
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
            GST & Sales Reports
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            View monthly GST tax totals and download clean Excel/CSV reports in 1 click.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={fetchReportsData}
            className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 cursor-pointer"
            title="Refresh Report Data"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => handleDownloadCsv('Consolidated_Executive_Report')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-black font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Download size={14} />
            <span>Export Consolidated CSV</span>
          </button>
        </div>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-zinc-50 rounded-2xl border border-zinc-200 px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-zinc-600 font-medium">
        <span className="px-2 py-0.5 rounded-md bg-black text-white font-bold text-[11px]">HOW IT WORKS</span>
        <span>1. Choose a report type or date range</span>
        <span className="text-zinc-400">→</span>
        <span>2. Review live GST & sales totals</span>
        <span className="text-zinc-400">→</span>
        <span>3. Click "Download CSV" to open in Excel</span>
      </div>

      {/* Live GST / Tax Summary Strip */}
      {taxSummary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              Taxable Value ({activeEdition || 'ALL'})
            </span>
            <span className="font-display text-2xl font-black text-black block mt-1.5">
              {formatCurrency(taxSummary.totalTaxableAmount || 0)}
            </span>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              Total GST (CGST + SGST / IGST)
            </span>
            <span className="font-display text-2xl font-black text-black block mt-1.5">
              {formatCurrency(taxSummary.totalTaxAmount || 0)}
            </span>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
              Gross Invoice Total
            </span>
            <span className="font-display text-2xl font-black text-black block mt-1.5">
              {formatCurrency(taxSummary.totalGrandAmount || 0)}
            </span>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 flex flex-wrap items-center gap-4 border border-zinc-200 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-black text-white">
            <Filter size={14} />
          </div>
          <span className="text-xs font-black text-black uppercase tracking-wider">
            Scope & Dates
          </span>
        </div>
        <div className="w-52">
          <Select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
            <option value="ALL">All Report Categories</option>
            <option value="Sales">Sales & Commercial</option>
            <option value="CRM">CRM & Enquiries</option>
            <option value="Inventory">Inventory & Stock</option>
            <option value="Service">Service Operations</option>
            <option value="AMC">AMC & Warranties</option>
            <option value="Lifecycle">Component Lifecycle</option>
            <option value="Finance">Finance & GST</option>
          </Select>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-600 font-medium">
          <Calendar size={14} className="text-zinc-400" />
          <span>Period:</span>
          <Input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="py-1 px-2.5 text-xs w-36" />
          <span>to</span>
          <Input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="py-1 px-2.5 text-xs w-36" />
        </div>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredReports.map((report) => (
          <div
            key={report.id}
            className="group bg-white rounded-2xl p-6 border border-zinc-200 hover:border-black shadow-xs transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 rounded bg-zinc-100 text-black border border-zinc-200 text-[10px] font-mono font-bold uppercase">
                  {report.category}
                </span>
                <span className="text-2xs font-mono text-zinc-400 font-bold">{report.format}</span>
              </div>
              <h3 className="font-display font-black text-sm text-black leading-snug mb-4">
                {report.title}
              </h3>
            </div>

            <button
              onClick={() => handleDownloadCsv(report.title)}
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-50 hover:bg-black text-black hover:text-white border border-zinc-200 hover:border-black font-bold text-xs flex items-center justify-between transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <FileSpreadsheet size={14} />
                <span>Download CSV Export</span>
              </span>
              <ArrowRight size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportsModule;
