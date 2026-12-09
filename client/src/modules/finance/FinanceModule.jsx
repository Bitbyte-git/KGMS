import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { RefreshCw, Receipt, CheckCircle2, Clock, AlertTriangle, Eye, Plus, CreditCard, FileDown, Trash2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';
import { downloadInvoicePdf } from '../../utils/invoicePdf';
import financeService from '../../services/finance.service';
import crmService from '../../services/crm.service';
import salesOrderService from '../../services/salesOrder.service';

export const FinanceModule = () => {
  const activeEdition = useSelector(selectActiveEdition);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isSyncing, setIsSyncing] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Create invoice modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [division, setDivision] = useState(activeEdition || 'CUMMINS');
  const [invoiceDueDate, setInvoiceDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });
  const [invoiceItems, setInvoiceItems] = useState([
    { description: 'Generator Equipment & Services', quantity: 1, unitPrice: '', taxRate: 18 },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Payment modal
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [payModeType, setPayModeType] = useState('PARTIAL');
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('NEFT');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');

  const fetchFinance = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (activeEdition) params.edition = activeEdition;
      const [res, custRes, ordRes] = await Promise.all([
        financeService.getInvoices(params),
        crmService.getCustomers({ limit: 50 }).catch(() => ({ data: [] })),
        salesOrderService.getOrders({ limit: 50 }).catch(() => ({ data: [] })),
      ]);
      setInvoices(res.data || []);
      setCustomers(custRes.data || []);
      setOrders(ordRes.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load finance invoices');
    } finally {
      setLoading(false);
    }
  }, [activeEdition]);

  useEffect(() => {
    fetchFinance();
  }, [fetchFinance]);

  const filteredData = invoices.filter((item) => {
    const custName = item.customer?.companyName || item.customer?.firstName || item.customerName || '';
    const ref = item.salesOrder?.orderNumber || item.orderReference || '';
    const st = item.status || item.paymentStatus || 'UNPAID';
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'PARTIAL' && (st === 'PARTIAL' || st === 'PARTIALLY_PAID')) ||
      st === statusFilter;
    const matchesSearch =
      !search ||
      custName.toLowerCase().includes(search.toLowerCase()) ||
      (item.invoiceNumber || '').toLowerCase().includes(search.toLowerCase()) ||
      ref.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalBilled = filteredData.reduce((s, i) => s + (i.totalAmount || 0), 0);
  const totalPaid = filteredData.reduce((s, i) => s + (i.paidAmount || 0), 0);
  const totalOutstanding = filteredData.reduce((s, i) => s + (i.outstandingAmount ?? ((i.totalAmount || 0) - (i.paidAmount || 0))), 0);

  const handleDownloadInvoicePdf = (inv, extraPayment = {}) => {
    if (!inv) return;
    const custName =
      inv.customer?.companyName ||
      `${inv.customer?.firstName || ''} ${inv.customer?.lastName || ''}`.trim() ||
      inv.customerName ||
      'Valued Customer';
    downloadInvoicePdf({
      invoiceNumber: inv.invoiceNumber,
      invoiceDate: inv.invoiceDate || inv.createdAt,
      dueDate: inv.dueDate || inv.invoiceDate || inv.createdAt,
      customerName: custName,
      customerPhone: inv.customer?.mobile || '',
      orderReference: inv.salesOrder?.orderNumber || inv.orderReference || 'Direct Billing',
      businessEdition: inv.businessEdition || 'CUMMINS',
      subtotal: inv.subtotal || 0,
      taxAmount: inv.taxAmount || 0,
      totalAmount: inv.totalAmount || 0,
      paidAmount: inv.paidAmount || 0,
      outstandingAmount:
        inv.outstandingAmount ?? Math.max(0, (inv.totalAmount || 0) - (inv.paidAmount || 0)),
      status: inv.status || inv.paymentStatus || 'UNPAID',
      paymentMode: extraPayment.paymentMode || '',
      paymentReference: extraPayment.referenceNumber || '',
    });
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await financeService.syncBilling();
      toast.success('Billing synchronization completed');
      fetchFinance();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Billing sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const columns = [
    {
      key: 'invoiceNumber',
      label: 'Invoice #',
      sortable: true,
      render: (val) => <span className="font-mono font-bold text-black">{val}</span>,
    },
    {
      key: 'customer',
      label: 'Customer / Order Ref',
      render: (val, row) => (
        <div>
          <p className="font-bold text-black">
            {val?.companyName || `${val?.firstName || ''} ${val?.lastName || ''}`.trim() || row.customerName || 'Client'}
          </p>
          <span className="font-mono text-2xs text-zinc-500">
            Ref: {row.salesOrder?.orderNumber || row.orderReference || 'Direct'}
          </span>
        </div>
      ),
    },
    {
      key: 'businessEdition',
      label: 'Division',
      render: (val) => (
        <span
          className={`px-2 py-0.5 rounded text-2xs font-extrabold uppercase border ${
            val === 'HONDA'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : val === 'CUMMINS'
              ? 'bg-blue-50 text-blue-800 border-blue-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
        >
          {EDITION_LABELS[val] || val || 'CUMMINS'}
        </span>
      ),
    },
    {
      key: 'invoiceDate',
      label: 'Invoice Date',
      render: (val, row) => <span className="text-xs text-zinc-500">{formatDate(val || row.createdAt)}</span>,
    },
    {
      key: 'totalAmount',
      label: 'Total Billed',
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-black block">{formatCurrency(val || 0)}</span>
          {(row.paidAmount || 0) > 0 && (
            <span className="font-mono text-[10px] font-semibold text-emerald-700">
              Paid: {formatCurrency(row.paidAmount)}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'outstandingAmount',
      label: 'Outstanding',
      render: (val, row) => {
        const bal = val ?? ((row.totalAmount || 0) - (row.paidAmount || 0));
        return (
          <span className={`font-mono font-bold ${bal > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
            {formatCurrency(bal)}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Payment Status',
      render: (val, row) => {
        const st = val || row.paymentStatus || 'UNPAID';
        return (
          <span
            className={`px-2 py-0.5 rounded text-2xs font-mono font-bold uppercase border ${
              st === 'PAID'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : st === 'PARTIAL' || st === 'PARTIALLY_PAID'
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-rose-50 text-rose-800 border-rose-300'
            }`}
          >
            {st.replace(/_/g, ' ')}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Action',
      render: (_, row) => {
        const bal = row.outstandingAmount ?? ((row.totalAmount || 0) - (row.paidAmount || 0));
        return (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSelectedInvoice(row)}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors cursor-pointer"
              title="View Invoice"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => handleDownloadInvoicePdf(row)}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                bal <= 0 || row.status === 'PAID'
                  ? 'bg-black text-white hover:bg-zinc-800'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
              title={bal <= 0 || row.status === 'PAID' ? 'Download Paid Tax Invoice PDF' : 'Download Invoice PDF'}
            >
              <FileDown size={11} /> Invoice
            </button>
            {bal > 0 && (
              <button
                onClick={() => {
                  setPaymentTarget(row);
                  setPayModeType('FULL');
                  setPayAmount(String(bal));
                  setPayRef('');
                  setPayNotes('');
                }}
                className="px-2 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 hover:bg-black hover:text-white text-black transition-colors cursor-pointer inline-flex items-center gap-1"
                title="Record Full or Partial Payment"
              >
                <CreditCard size={11} /> Pay
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* Editorial Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E9EC] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#1E1E1E] text-white mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
            FINANCE & RECEIVABLES LEDGER
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
            Invoices & Customer Payments
          </h1>
          <p className="text-xs text-[#71717A] mt-1">
            Create GST invoices, see who still owes money, and record customer payments received.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-center">
          <button
            type="button"
            onClick={async () => {
              try {
                const params = {};
                if (activeEdition) params.edition = activeEdition;
                await financeService.exportInvoices(params);
                toast.success('Invoice CSV downloaded');
              } catch (err) {
                toast.error(err.response?.data?.message || 'Could not export invoices');
              }
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F2F3F5] hover:bg-[#E8E9EC] text-[#18181B] border border-[#E8E9EC] font-semibold text-xs transition-colors cursor-pointer"
          >
            <FileDown size={14} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleSync}
            disabled={isSyncing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F2F3F5] hover:bg-[#E8E9EC] text-[#18181B] border border-[#E8E9EC] font-semibold text-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Ledger'}</span>
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus size={14} />
            <span>New Invoice</span>
          </button>
        </div>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-white rounded-2xl border border-[#E8E9EC] px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-[#71717A] font-medium">
        <span className="px-2.5 py-0.5 rounded-full bg-[#1E1E1E] text-white font-bold text-[10px]">FLOW</span>
        <span>1. Click "New Invoice" to bill a customer</span>
        <span className="text-[#E8E9EC]">→</span>
        <span>2. Click "Pay" when money is received</span>
        <span className="text-[#E8E9EC]">→</span>
        <span>3. Balance updates automatically</span>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl p-5 bg-gradient-to-br from-[#F25C38] to-[#FA8566] text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <span className="text-[11px] font-bold uppercase tracking-wider text-white/90 block">
            Collected Receipts
          </span>
          <span className="font-display text-3xl font-extrabold block mt-2 mb-1.5 tabular-nums">
            {formatCurrency(totalPaid)}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 text-white">
            <CheckCircle2 size={11} /> Cleared Funds
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:-translate-y-0.5 hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
            Total Billed (Live)
          </span>
          <span className="font-display text-3xl font-extrabold text-[#18181B] block mt-2 mb-1.5 tabular-nums">
            {formatCurrency(totalBilled)}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F2F3F5] text-[#18181B]">
            <Receipt size={11} /> {filteredData.length} Invoices
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:-translate-y-0.5 hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
            Total Receivables
          </span>
          <span className="font-display text-3xl font-extrabold text-[#18181B] block mt-2 mb-1.5 tabular-nums">
            {formatCurrency(totalOutstanding)}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EF4444]/10 text-[#EF4444]">
            <AlertTriangle size={11} /> Pending Collection
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:-translate-y-0.5 hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
            Reconciliation Status
          </span>
          <span className="font-display text-3xl font-extrabold text-[#18181B] block mt-2 mb-1.5">
            Synced
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#22C55E]/10 text-[#15803D]">
            <Clock size={11} /> MongoDB Ledger
          </span>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'ALL', label: 'All Invoices' },
          { key: 'UNPAID', label: 'Unpaid' },
          { key: 'PARTIAL', label: 'Partial Paid' },
          { key: 'PAID', label: 'Paid' },
        ].map((pill) => {
          const count =
            pill.key === 'ALL'
              ? invoices.length
              : invoices.filter((i) => {
                  const st = i.status || i.paymentStatus || 'UNPAID';
                  return pill.key === 'PARTIAL' ? st === 'PARTIAL' || st === 'PARTIALLY_PAID' : st === pill.key;
                }).length;
          return (
            <button
              key={pill.key}
              type="button"
              onClick={() => setStatusFilter(pill.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                statusFilter === pill.key
                  ? 'bg-black text-white border-black shadow-xs'
                  : 'bg-white text-zinc-700 border-zinc-200 hover:border-black hover:text-black'
              }`}
            >
              <span>{pill.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                  statusFilter === pill.key ? 'bg-white/20 text-white' : 'bg-zinc-100 text-zinc-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <DataTable
        columns={columns}
        data={filteredData}
        loading={loading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Filter invoices by invoice #, customer, or order ref..."
        emptyTitle="No invoices recorded"
        emptyDescription="Sync billing or convert a delivered sales order to view invoices."
      />

      <Modal
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title={`Invoice ${selectedInvoice?.invoiceNumber || ''}`}
        subtitle={
          selectedInvoice?.customer?.companyName ||
          selectedInvoice?.customerName ||
          'Customer Ledger Entry'
        }
        size="md"
      >
        {selectedInvoice && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-zinc-50 border border-zinc-200">
              <div>
                <span className="text-zinc-500 block">Invoice Date</span>
                <span className="font-bold text-black">
                  {formatDate(selectedInvoice.invoiceDate || selectedInvoice.createdAt)}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Division</span>
                <span className="font-bold text-black">
                  {EDITION_LABELS[selectedInvoice.businessEdition] || selectedInvoice.businessEdition || 'CUMMINS'}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Order Reference</span>
                <span className="font-mono font-bold text-black">
                  {selectedInvoice.salesOrder?.orderNumber || selectedInvoice.orderReference || 'Direct'}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Payment Status</span>
                <span className="font-mono font-bold text-black">
                  {(selectedInvoice.status || selectedInvoice.paymentStatus || 'UNPAID').replace(/_/g, ' ')}
                </span>
              </div>
            </div>
            <div className="space-y-2 p-4 rounded-xl border border-zinc-200">
              <div className="flex justify-between">
                <span className="text-zinc-600">Total Billed</span>
                <span className="font-mono font-bold text-black">{formatCurrency(selectedInvoice.totalAmount || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">Paid Amount</span>
                <span className="font-mono font-bold text-emerald-700">{formatCurrency(selectedInvoice.paidAmount || 0)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-zinc-200">
                <span className="font-bold text-black">Outstanding Balance</span>
                <span className="font-mono font-black text-rose-700">
                  {formatCurrency(
                    selectedInvoice.outstandingAmount ??
                      (selectedInvoice.totalAmount || 0) - (selectedInvoice.paidAmount || 0)
                  )}
                </span>
              </div>
            </div>
            {Array.isArray(selectedInvoice.payments) && selectedInvoice.payments.length > 0 && (
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2">
                <span className="text-[11px] font-bold uppercase text-zinc-500 block">
                  Payment Installments ({selectedInvoice.payments.length})
                </span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {selectedInvoice.payments.map((p, idx) => (
                    <div key={p._id || idx} className="flex items-center justify-between gap-2 text-[11px] py-1 border-b border-zinc-200 last:border-0">
                      <div>
                        <span className="font-mono font-bold text-black">{p.paymentMode || 'NEFT'}</span>
                        {p.referenceNumber ? <span className="text-zinc-500 ml-1.5">· {p.referenceNumber}</span> : null}
                        {p.notes ? <span className="text-zinc-600 ml-1.5">— {p.notes}</span> : null}
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-emerald-700">{formatCurrency(p.amount || 0)}</span>
                        <span className="text-zinc-400 ml-2">{formatDate(p.paymentDate || p.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
              <Button type="button" variant="secondary" onClick={() => setSelectedInvoice(null)}>
                Close
              </Button>
              <Button type="button" onClick={() => handleDownloadInvoicePdf(selectedInvoice)}>
                <FileDown size={14} className="mr-1.5" />
                Download Tax Invoice PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Invoice Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create GST Invoice"
        subtitle="Map customer & sales order, configure line items, and compute GST totals"
        size="lg"
      >
        {(() => {
          const calcSubtotal = invoiceItems.reduce(
            (s, it) => s + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0),
            0
          );
          const calcTax = invoiceItems.reduce((s, it) => {
            const line = (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0);
            return s + Math.round((line * (Number(it.taxRate) ?? 18)) / 100);
          }, 0);
          const calcTotal = calcSubtotal + calcTax;

          return (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (calcSubtotal <= 0) {
                  toast.error('Add at least one item with a valid unit price');
                  return;
                }
                setIsSubmitting(true);
                try {
                  await financeService.createInvoice({
                    customer: customerId || undefined,
                    salesOrder: selectedOrderId || undefined,
                    businessEdition: division,
                    dueDate: invoiceDueDate,
                    subtotal: calcSubtotal,
                    taxAmount: calcTax,
                    totalAmount: calcTotal,
                  });
                  toast.success('GST Invoice created');
                  setIsCreateOpen(false);
                  setSelectedOrderId('');
                  setInvoiceItems([{ description: 'Generator Equipment & Services', quantity: 1, unitPrice: '', taxRate: 18 }]);
                  fetchFinance();
                } catch (err) {
                  toast.error(err.response?.data?.message || 'Failed to create invoice');
                } finally {
                  setIsSubmitting(false);
                }
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label-base">Customer</label>
                  <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)} allowOther={false} searchable>
                    <option value="">Walk-in / Direct Account</option>
                    {customers.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.companyName || `${c.firstName || ''} ${c.lastName || ''}`.trim()}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="label-base">Map Sales Order (Optional)</label>
                  <Select
                    value={selectedOrderId}
                    onChange={(e) => {
                      const oid = e.target.value;
                      setSelectedOrderId(oid);
                      const ord = orders.find((o) => o._id === oid);
                      if (ord) {
                        if (ord.customer?._id || ord.customer) setCustomerId(ord.customer?._id || ord.customer);
                        if (ord.businessEdition) setDivision(ord.businessEdition);
                        const orderNet = ord.subtotal || Math.round((ord.totalAmount || 0) / 1.18);
                        if (orderNet > 0) {
                          setInvoiceItems([
                            {
                              description: `Sales Order ${ord.orderNumber} Supply & Commissioning`,
                              quantity: 1,
                              unitPrice: String(orderNet),
                              taxRate: 18,
                            },
                          ]);
                        }
                      }
                    }}
                    allowOther={false}
                    searchable
                  >
                    <option value="">Direct Invoice (No Order)</option>
                    {orders.map((o) => (
                      <option key={o._id} value={o._id}>
                        {o.orderNumber} — {o.customer?.companyName || 'Client'} ({formatCurrency(o.totalAmount || 0)})
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="label-base">Division</label>
                  <Select value={division} onChange={(e) => setDivision(e.target.value)} allowOther={false}>
                    <option value="CUMMINS">Cummins</option>
                    <option value="HONDA">Honda</option>
                    <option value="SOLAR">Solar</option>
                  </Select>
                </div>
                <Input
                  label="Due Date"
                  type="date"
                  value={invoiceDueDate}
                  onChange={(e) => setInvoiceDueDate(e.target.value)}
                  required
                />
              </div>

              {/* Line Items */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="label-base mb-0">Invoice Line Items</span>
                  <button
                    type="button"
                    onClick={() =>
                      setInvoiceItems((prev) => [...prev, { description: '', quantity: 1, unitPrice: '', taxRate: 18 }])
                    }
                    className="text-xs font-bold text-black hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Item
                  </button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {invoiceItems.map((it, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-zinc-50 border border-zinc-200">
                      <div className="col-span-12 sm:col-span-5">
                        <Input
                          placeholder="Item / Service description"
                          value={it.description}
                          onChange={(e) => {
                            const next = [...invoiceItems];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setInvoiceItems(next);
                          }}
                          required
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <Input
                          type="number"
                          min="1"
                          placeholder="Qty"
                          value={it.quantity}
                          onChange={(e) => {
                            const next = [...invoiceItems];
                            next[idx] = { ...next[idx], quantity: e.target.value };
                            setInvoiceItems(next);
                          }}
                          required
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-3">
                        <Input
                          type="number"
                          min="1"
                          placeholder="Unit Price ₹"
                          value={it.unitPrice}
                          onChange={(e) => {
                            const next = [...invoiceItems];
                            next[idx] = { ...next[idx], unitPrice: e.target.value };
                            setInvoiceItems(next);
                          }}
                          required
                        />
                      </div>
                      <div className="col-span-3 sm:col-span-1">
                        <Input
                          type="number"
                          min="0"
                          max="28"
                          placeholder="GST%"
                          value={it.taxRate}
                          onChange={(e) => {
                            const next = [...invoiceItems];
                            next[idx] = { ...next[idx], taxRate: e.target.value };
                            setInvoiceItems(next);
                          }}
                        />
                      </div>
                      <div className="col-span-1 flex justify-end">
                        {invoiceItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setInvoiceItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 cursor-pointer"
                            title="Remove Item"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Tax & Total Computation */}
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Taxable Subtotal</span>
                  <span className="font-mono font-bold text-black">{formatCurrency(calcSubtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">GST (CGST + SGST)</span>
                  <span className="font-mono font-bold text-black">{formatCurrency(calcTax)}</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-zinc-200">
                  <span className="font-extrabold text-black">Total Invoice Amount (Incl. GST)</span>
                  <span className="font-mono font-black text-black">{formatCurrency(calcTotal)}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={isSubmitting}>
                  Issue Invoice
                </Button>
              </div>
            </form>
          );
        })()}
      </Modal>

      {/* Record Payment Modal (Supports Full & Partial Payments) */}
      <Modal
        isOpen={Boolean(paymentTarget)}
        onClose={() => setPaymentTarget(null)}
        title="Record Customer Payment"
        subtitle={paymentTarget?.invoiceNumber}
        size="md"
      >
        {paymentTarget && (() => {
          const currentOutstanding = Math.max(
            0,
            paymentTarget.outstandingAmount ?? (paymentTarget.totalAmount || 0) - (paymentTarget.paidAmount || 0)
          );
          const amt = Number(payAmount) || 0;
          const remainingAfter = Math.max(0, currentOutstanding - amt);
          const resultingStatus = amt > 0 && remainingAfter <= 0 ? 'PAID' : 'PARTIAL';

          return (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!paymentTarget?._id) return;
                if (amt <= 0) {
                  toast.error('Enter a payment amount greater than zero');
                  return;
                }
                if (amt > currentOutstanding) {
                  toast.error(`Amount cannot exceed outstanding balance (${formatCurrency(currentOutstanding)})`);
                  return;
                }
                setIsSubmitting(true);
                try {
                  const res = await financeService.recordPayment(paymentTarget._id, {
                    amount: amt,
                    paymentMode: payMode,
                    referenceNumber: payRef,
                    notes: payNotes.trim(),
                  });
                  const updatedInv = res?.data?.invoice || {
                    ...paymentTarget,
                    paidAmount: (paymentTarget.paidAmount || 0) + amt,
                    outstandingAmount: Math.max(0, currentOutstanding - amt),
                    status: currentOutstanding - amt <= 0 ? 'PAID' : 'PARTIAL',
                  };
                  if (updatedInv.status === 'PAID' || (updatedInv.outstandingAmount ?? 0) <= 0) {
                    toast.success('Full payment received! Generating Paid Tax Invoice PDF...');
                    handleDownloadInvoicePdf(
                      { ...paymentTarget, ...updatedInv, customer: paymentTarget.customer, salesOrder: paymentTarget.salesOrder },
                      { paymentMode: payMode, referenceNumber: payRef }
                    );
                  } else {
                    toast.success(
                      `Partial payment of ${formatCurrency(amt)} recorded. Remaining: ${formatCurrency(updatedInv.outstandingAmount)}`
                    );
                  }
                  setPaymentTarget(null);
                  fetchFinance();
                } catch (err) {
                  toast.error(err.response?.data?.message || 'Payment failed');
                } finally {
                  setIsSubmitting(false);
                }
              }}
              className="space-y-4"
            >
              {/* Payment Type Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-100 border border-zinc-200">
                <button
                  type="button"
                  onClick={() => {
                    setPayModeType('PARTIAL');
                    setPayAmount(String(Math.max(1, Math.round(currentOutstanding * 0.5))));
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    payModeType === 'PARTIAL' ? 'bg-black text-white shadow-xs' : 'text-zinc-600 hover:text-black'
                  }`}
                >
                  Partial Payment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPayModeType('FULL');
                    setPayAmount(String(currentOutstanding));
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    payModeType === 'FULL' ? 'bg-black text-white shadow-xs' : 'text-zinc-600 hover:text-black'
                  }`}
                >
                  Full Balance ({formatCurrency(currentOutstanding)})
                </button>
              </div>

              {/* Quick % Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-zinc-500 mr-1">Quick Split:</span>
                {[
                  { label: '30%', pct: 0.3 },
                  { label: '50%', pct: 0.5 },
                  { label: '75%', pct: 0.75 },
                  { label: '100% Full', pct: 1 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      const val = preset.pct === 1 ? currentOutstanding : Math.max(1, Math.round(currentOutstanding * preset.pct));
                      setPayModeType(preset.pct === 1 ? 'FULL' : 'PARTIAL');
                      setPayAmount(String(val));
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-zinc-100 hover:bg-black hover:text-white text-black transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={`Receipt Amount (Max ${formatCurrency(currentOutstanding)}) *`}
                  type="number"
                  min="1"
                  max={currentOutstanding}
                  value={payAmount}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPayAmount(v);
                    setPayModeType(Number(v) >= currentOutstanding ? 'FULL' : 'PARTIAL');
                  }}
                  required
                />
                <div>
                  <label className="label-base">Payment Mode</label>
                  <Select value={payMode} onChange={(e) => setPayMode(e.target.value)}>
                    <option value="NEFT">NEFT / IMPS</option>
                    <option value="RTGS">RTGS</option>
                    <option value="UPI">UPI</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="CASH">Cash</option>
                    <option value="CARD">Card</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="UTR / Cheque Reference"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="Optional transaction reference"
                />
                <Input
                  label="Payment Notes"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  placeholder="e.g. 1st installment / Advance"
                />
              </div>

              {/* Live Balance Preview */}
              <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Current Outstanding</span>
                  <span className="font-mono font-bold text-black">{formatCurrency(currentOutstanding)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Paying Now</span>
                  <span className="font-mono font-bold text-emerald-700">- {formatCurrency(amt)}</span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-zinc-200">
                  <span className="font-bold text-black">
                    Remaining Balance ({resultingStatus})
                  </span>
                  <span className={`font-mono font-black ${remainingAfter > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {formatCurrency(remainingAfter)}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setPaymentTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" loading={isSubmitting}>
                  {resultingStatus === 'PAID' ? 'Confirm Full Payment & Print Invoice' : 'Record Partial Payment'}
                </Button>
              </div>
            </form>
          );
        })()}
      </Modal>
    </div>
  );
};

export default FinanceModule;
