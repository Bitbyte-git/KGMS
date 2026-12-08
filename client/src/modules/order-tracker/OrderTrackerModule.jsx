import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  GitCommitHorizontal,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  ArrowRight,
  Phone,
  FileSpreadsheet,
  Zap,
  ShieldCheck,
  Receipt,
  Users,
  MessageSquare,
  FileDown,
} from 'lucide-react';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';
import { downloadInvoicePdf } from '../../utils/invoicePdf';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import { CardListSkeleton } from '../../components/ui/Skeleton';
import crmService from '../../services/crm.service';
import quotationService from '../../services/quotation.service';
import salesOrderService from '../../services/salesOrder.service';
import amcWarrantyService from '../../services/amcWarranty.service';
import financeService from '../../services/finance.service';

const STEPS = [
  { key: 'INQUIRY', label: '1. Inquiry', path: '/crm' },
  { key: 'QUOTE', label: '2. Quote', path: '/quotations' },
  { key: 'ORDER', label: '3. Order & Stock', path: '/generator-sales' },
  { key: 'DELIVERED', label: '4. Delivered', path: '/generator-sales' },
  { key: 'AMC', label: '5. Warranty / AMC', path: '/amc-warranty' },
  { key: 'BILLED', label: '6. Billed', path: '/finance' },
];

export const OrderTrackerModule = () => {
  const navigate = useNavigate();
  const activeEdition = useSelector(selectActiveEdition);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('ALL');

  const [enquiries, setEnquiries] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [orders, setOrders] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [generators, setGenerators] = useState([]);

  // Move to Next Step with Admin Comment Modal
  const [moveTarget, setMoveTarget] = useState(null);
  const [stepComment, setStepComment] = useState('');
  const [stepDate, setStepDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [coverageMode, setCoverageMode] = useState('WARRANTY');
  const [selectedGenId, setSelectedGenId] = useState('');
  const [amcValue, setAmcValue] = useState('45000');
  const [movingStep, setMovingStep] = useState(false);

  // Quotation Approval Workflow Modal
  const [approvalTarget, setApprovalTarget] = useState(null);
  const [approvalDecision, setApprovalDecision] = useState('APPROVED');
  const [approvalComment, setApprovalComment] = useState('');
  const [convertAfterApprove, setConvertAfterApprove] = useState(true);
  const [submittingApproval, setSubmittingApproval] = useState(false);
  const [stepCommentsMap, setStepCommentsMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kgms_tracker_step_comments') || '{}');
    } catch {
      return {};
    }
  });

  const saveStepComment = (dealId, fromLabel, toLabel, comment) => {
    const entry = {
      from: fromLabel,
      to: toLabel,
      comment: comment.trim(),
      at: new Date().toISOString(),
    };
    setStepCommentsMap((prev) => {
      const next = { ...prev, [dealId]: [entry, ...(prev[dealId] || [])].slice(0, 5) };
      try {
        localStorage.setItem('kgms_tracker_step_comments', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 100 };
      if (activeEdition) params.edition = activeEdition;
      const [enqRes, qtRes, ordRes, amcRes, wtyRes, invRes, genRes] = await Promise.all([
        crmService.getEnquiries(params).catch(() => ({ data: [] })),
        quotationService.getQuotations(params).catch(() => ({ data: [] })),
        salesOrderService.getOrders(params).catch(() => ({ data: [] })),
        amcWarrantyService.getContracts(params).catch(() => ({ data: [] })),
        amcWarrantyService.getWarranties(params).catch(() => ({ data: [] })),
        financeService.getInvoices(params).catch(() => ({ data: [] })),
        salesOrderService.getGenerators(params).catch(() => ({ data: [] })),
      ]);
      setEnquiries(enqRes.data || []);
      setQuotations(qtRes.data || []);
      setOrders(ordRes.data || []);
      setContracts(amcRes.data || []);
      setWarranties(wtyRes.data || []);
      setInvoices(invRes.data || []);
      setGenerators(genRes.data || []);
    } catch {
      toast.error('Failed to load end-to-end tracking data');
    } finally {
      setLoading(false);
    }
  }, [activeEdition]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Build unified end-to-end journeys anchored by Quotations & Orders (and open Enquiries)
  const journeys = useMemo(() => {
    const orderByQuoteId = new Map();
    orders.forEach((o) => {
      const qid = o.quotation?._id || o.quotation;
      if (qid) orderByQuoteId.set(String(qid), o);
    });

    const invoiceByOrderId = new Map();
    const invoiceByCustomerId = new Map();
    invoices.forEach((inv) => {
      const oid = inv.salesOrder?._id || inv.salesOrder;
      const cid = inv.customer?._id || inv.customer;
      if (oid) invoiceByOrderId.set(String(oid), inv);
      if (cid && !invoiceByCustomerId.has(String(cid))) invoiceByCustomerId.set(String(cid), inv);
    });

    const warrantyByCustomerId = new Map();
    warranties.forEach((w) => {
      const cid = w.customer?._id || w.customer;
      if (cid && !warrantyByCustomerId.has(String(cid))) warrantyByCustomerId.set(String(cid), w);
    });

    const amcByCustomerId = new Map();
    contracts.forEach((c) => {
      const cid = c.customer?._id || c.customer;
      if (cid && !amcByCustomerId.has(String(cid))) amcByCustomerId.set(String(cid), c);
    });

    const usedQuoteIds = new Set();
    const usedOrderIds = new Set();
    const list = [];

    // 1. Start from every Quotation (links backwards to Enquiry, forwards to Order/Delivery/AMC/Invoice)
    quotations.forEach((q) => {
      usedQuoteIds.add(String(q._id));
      const cid = String(q.customer?._id || q.customer || '');
      const linkedOrder = orderByQuoteId.get(String(q._id)) || orders.find((o) => String(o.quotation?._id || o.quotation) === String(q._id));
      if (linkedOrder) usedOrderIds.add(String(linkedOrder._id));

      const linkedInvoice =
        (linkedOrder && invoiceByOrderId.get(String(linkedOrder._id))) ||
        invoiceByCustomerId.get(cid) ||
        null;
      const linkedWarranty = warrantyByCustomerId.get(cid) || null;
      const linkedAmc = amcByCustomerId.get(cid) || null;

      const isDelivered =
        linkedOrder && ['DELIVERED', 'COMMISSIONING', 'HANDED_OVER', 'CLOSED'].includes(linkedOrder.status);
      const hasCoverage = Boolean(linkedWarranty || linkedAmc);
      const isBilled = Boolean(linkedInvoice);

      const currentStepIdx = isBilled
        ? 5
        : hasCoverage
        ? 4
        : isDelivered
        ? 3
        : linkedOrder
        ? 2
        : 1;

      list.push({
        id: `qt-${q._id}`,
        customerName:
          q.customer?.companyName ||
          `${q.customer?.firstName || ''} ${q.customer?.lastName || ''}`.trim() ||
          'Customer',
        phone: q.customer?.mobile || '',
        edition: q.businessEdition || 'CUMMINS',
        value: linkedOrder?.totalAmount || q.grandTotal || 0,
        updatedAt: linkedOrder?.updatedAt || q.updatedAt || q.createdAt,
        enquiryId: q.enquiry?.enquiryId || '',
        quotation: q,
        order: linkedOrder || null,
        warranty: linkedWarranty,
        amc: linkedAmc,
        invoice: linkedInvoice,
        currentStepIdx,
        isDelivered,
        hasCoverage,
        isBilled,
      });
    });

    // 2. Include any standalone Sales Orders not matched to a Quotation above
    orders.forEach((o) => {
      if (usedOrderIds.has(String(o._id))) return;
      const cid = String(o.customer?._id || o.customer || '');
      const linkedInvoice = invoiceByOrderId.get(String(o._id)) || invoiceByCustomerId.get(cid) || null;
      const linkedWarranty = warrantyByCustomerId.get(cid) || null;
      const linkedAmc = amcByCustomerId.get(cid) || null;
      const isDelivered = ['DELIVERED', 'COMMISSIONING', 'HANDED_OVER', 'CLOSED'].includes(o.status);
      const hasCoverage = Boolean(linkedWarranty || linkedAmc);
      const isBilled = Boolean(linkedInvoice);

      list.push({
        id: `ord-${o._id}`,
        customerName:
          o.customer?.companyName ||
          `${o.customer?.firstName || ''} ${o.customer?.lastName || ''}`.trim() ||
          'Customer',
        phone: o.customer?.mobile || '',
        edition: o.businessEdition || 'CUMMINS',
        value: o.totalAmount || 0,
        updatedAt: o.updatedAt || o.createdAt,
        enquiryId: '',
        quotation: o.quotation || null,
        order: o,
        warranty: linkedWarranty,
        amc: linkedAmc,
        invoice: linkedInvoice,
        currentStepIdx: isBilled ? 5 : hasCoverage ? 4 : isDelivered ? 3 : 2,
        isDelivered,
        hasCoverage,
        isBilled,
      });
    });

    return list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, [quotations, orders, invoices, warranties, contracts]);

  const filtered = journeys.filter((j) => {
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      j.customerName.toLowerCase().includes(term) ||
      (j.quotation?.quotationNumber || '').toLowerCase().includes(term) ||
      (j.order?.orderNumber || '').toLowerCase().includes(term) ||
      (j.invoice?.invoiceNumber || '').toLowerCase().includes(term);

    const matchesStage =
      stageFilter === 'QUOTE'
        ? !j.order
        : stageFilter === 'ORDER'
        ? Boolean(j.order) && !j.isDelivered
        : stageFilter === 'DELIVERED'
        ? j.isDelivered
        : stageFilter === 'BILLED'
        ? j.isBilled
        : true;

    return matchesSearch && matchesStage;
  });

  const quoteStageCount = journeys.filter((j) => !j.order).length;
  const orderStageCount = journeys.filter((j) => Boolean(j.order) && !j.isDelivered).length;
  const deliveredCount = journeys.filter((j) => j.isDelivered).length;

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* Header */}
      <div className="bg-black text-white rounded-2xl p-6 sm:p-7 border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            UNIFIED DEAL MONITORING
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
            End-to-End Quote & Order Tracker
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            Monitor every customer deal in one place — from price quote and revisions to order confirmation, delivery, warranty/AMC, and billing.
          </p>
        </div>

        <button
          onClick={fetchAll}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-800 text-xs font-bold self-start lg:self-center cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Live Status</span>
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setStageFilter('ALL')}
          className={`text-left bg-white rounded-2xl p-5 border shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150 cursor-pointer group ${
            stageFilter === 'ALL' ? 'border-[#1E1E1E] ring-1 ring-[#1E1E1E]/10' : 'border-[#E8E9EC]'
          }`}
        >
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#71717A] group-hover:text-[#18181B] transition-colors block">
            Total Tracked Deals
          </span>
          <span className="font-display text-3xl font-black text-[#18181B] block mt-2 mb-1">
            {journeys.length} Deals
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-[#F2F3F5] text-[#18181B] border border-[#E8E9EC]">
            <GitCommitHorizontal size={11} /> Quotes + Orders
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStageFilter('QUOTE')}
          className={`text-left bg-white rounded-2xl p-5 border shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150 cursor-pointer group ${
            stageFilter === 'QUOTE' ? 'border-[#1E1E1E] ring-1 ring-[#1E1E1E]/10' : 'border-[#E8E9EC]'
          }`}
        >
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#71717A] group-hover:text-[#18181B] transition-colors block">
            In Quote / Revision
          </span>
          <span className="font-display text-3xl font-black text-[#18181B] block mt-2 mb-1">
            {quoteStageCount} Quotes
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-300">
            <Clock size={11} /> Awaiting Order
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStageFilter('ORDER')}
          className={`text-left bg-white rounded-2xl p-5 border shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150 cursor-pointer group ${
            stageFilter === 'ORDER' ? 'border-[#1E1E1E] ring-1 ring-[#1E1E1E]/10' : 'border-[#E8E9EC]'
          }`}
        >
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#71717A] group-hover:text-[#18181B] transition-colors block">
            Confirmed / In Delivery
          </span>
          <span className="font-display text-3xl font-black text-[#18181B] block mt-2 mb-1">
            {orderStageCount} Orders
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-[#FFF1ED] text-[#F25C38] border border-[#FA8566]/40">
            <Zap size={11} /> Stock Reserved
          </span>
        </button>

        <button
          type="button"
          onClick={() => setStageFilter('DELIVERED')}
          className={`text-left bg-white rounded-2xl p-5 border shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150 cursor-pointer group ${
            stageFilter === 'DELIVERED' ? 'border-[#1E1E1E] ring-1 ring-[#1E1E1E]/10' : 'border-[#E8E9EC]'
          }`}
        >
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#71717A] group-hover:text-[#18181B] transition-colors block">
            Delivered & Handed Over
          </span>
          <span className="font-display text-3xl font-black text-[#18181B] block mt-2 mb-1">
            {deliveredCount} Completed
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
            <CheckCircle2 size={11} /> Warranty / AMC Active
          </span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'ALL', label: `All (${journeys.length})` },
            { key: 'QUOTE', label: `In Quote (${quoteStageCount})` },
            { key: 'ORDER', label: `Confirmed Orders (${orderStageCount})` },
            { key: 'DELIVERED', label: `Delivered (${deliveredCount})` },
            { key: 'BILLED', label: 'Billed / Invoiced' },
          ].map((pill) => (
            <button
              key={pill.key}
              onClick={() => setStageFilter(pill.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                stageFilter === pill.key
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-zinc-700 border-zinc-200 hover:border-black'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, quote #, order #..."
            className="pl-9 pr-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-xs text-black placeholder-zinc-400 focus:outline-none focus:border-black w-full sm:w-64"
          />
        </div>
      </div>

      {/* End-to-End Journey Cards */}
      <div className="space-y-4">
        {loading && filtered.length === 0 ? (
          <CardListSkeleton count={4} />
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E8E9EC] p-10 text-center text-xs text-zinc-500">
            No deals match your search or filter.
          </div>
        ) : (
          filtered.map((j) => (
            <div
              key={j.id}
              className="bg-white rounded-2xl border border-zinc-200 hover:border-black p-5 shadow-xs transition-all space-y-4"
            >
              {/* Top Row: Customer + Deal Value */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-black text-black">{j.customerName}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-zinc-100 text-black border border-zinc-200">
                      {EDITION_LABELS[j.edition] || j.edition}
                    </span>
                    {j.quotation?.version > 1 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Revised v{j.quotation.version}
                      </span>
                    )}
                    {j.quotation?.status && !j.order && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                          ['APPROVED', 'ACCEPTED', 'CONVERTED'].includes(j.quotation.status)
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : j.quotation.status === 'REJECTED'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        Quote: {j.quotation.status.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 mt-1">
                    {j.phone && (
                      <a href={`tel:${j.phone}`} className="inline-flex items-center gap-1 font-bold text-black hover:underline">
                        <Phone size={11} /> {j.phone}
                      </a>
                    )}
                    {j.quotation?.quotationNumber && (
                      <span className="font-mono font-bold text-zinc-700">Quote: {j.quotation.quotationNumber}</span>
                    )}
                    {j.order?.orderNumber && (
                      <span className="font-mono font-bold text-zinc-700">Order: {j.order.orderNumber}</span>
                    )}
                    {j.invoice?.invoiceNumber && (
                      <span className="font-mono font-bold text-zinc-700">
                        Bill: {j.invoice.invoiceNumber} ({j.invoice.status})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center sm:flex-col sm:items-end justify-between gap-2 shrink-0">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                      Deal Value
                    </span>
                    <span className="font-display text-xl font-black text-black tabular-nums">
                      {formatCurrency(j.value)}
                    </span>
                  </div>
                  {j.invoice && (j.invoice.status === 'PAID' || (j.invoice.outstandingAmount ?? 1) <= 0) && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadInvoicePdf({
                          invoiceNumber: j.invoice.invoiceNumber,
                          invoiceDate: j.invoice.invoiceDate || j.invoice.createdAt,
                          dueDate: j.invoice.dueDate || j.invoice.invoiceDate || j.invoice.createdAt,
                          customerName: j.customerName,
                          customerPhone: j.phone,
                          orderReference: j.order?.orderNumber || j.quotation?.quotationNumber || 'Direct Billing',
                          businessEdition: j.edition,
                          subtotal: j.invoice.subtotal || 0,
                          taxAmount: j.invoice.taxAmount || 0,
                          totalAmount: j.invoice.totalAmount || j.value || 0,
                          paidAmount: j.invoice.paidAmount || j.invoice.totalAmount || 0,
                          outstandingAmount: j.invoice.outstandingAmount ?? 0,
                          status: 'PAID',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold transition-all cursor-pointer shadow-xs"
                    >
                      <FileDown size={12} />
                      <span>Paid Invoice PDF</span>
                    </button>
                  )}
                  {j.currentStepIdx === 1 &&
                  j.quotation?._id &&
                  !['APPROVED', 'ACCEPTED', 'CONVERTED'].includes(j.quotation.status) ? (
                    <button
                      type="button"
                      onClick={() => {
                        setApprovalTarget(j);
                        setApprovalDecision('APPROVED');
                        setApprovalComment('');
                        setConvertAfterApprove(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F25C38] hover:bg-[#1E1E1E] text-white text-[11px] font-extrabold transition-all cursor-pointer shadow-xs"
                    >
                      <span>Review / Approve Quote</span>
                      <ArrowRight size={12} />
                    </button>
                  ) : (
                    j.currentStepIdx < 5 && (
                      <button
                        type="button"
                        onClick={() => {
                          setMoveTarget(j);
                          setStepComment('');
                          setStepDate(new Date().toISOString().split('T')[0]);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black hover:bg-zinc-800 text-white text-[11px] font-extrabold transition-all cursor-pointer shadow-xs"
                      >
                        <span>Move to {STEPS[j.currentStepIdx + 1]?.label}</span>
                        <ArrowRight size={12} />
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* 6-Step Visual Progress Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {STEPS.map((st, idx) => {
                  const isDone = idx < j.currentStepIdx || (idx === 5 && j.isBilled);
                  const isCurrent = idx === j.currentStepIdx && !(idx === 5 && j.isBilled);
                  const isNext = idx === j.currentStepIdx + 1;

                  return (
                    <button
                      key={st.key}
                      onClick={() => {
                        if (
                          (isCurrent || isNext) &&
                          j.currentStepIdx === 1 &&
                          j.quotation?._id &&
                          !['APPROVED', 'ACCEPTED', 'CONVERTED'].includes(j.quotation.status)
                        ) {
                          setApprovalTarget(j);
                          setApprovalDecision('APPROVED');
                          setApprovalComment('');
                          setConvertAfterApprove(true);
                        } else if ((isCurrent || isNext) && j.currentStepIdx < 5) {
                          setMoveTarget(j);
                          setStepComment('');
                          setStepDate(new Date().toISOString().split('T')[0]);
                        } else {
                          navigate(st.path);
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-black text-white border-black shadow-xs'
                          : isDone
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:border-emerald-400'
                          : isNext
                          ? 'bg-zinc-50 text-zinc-700 border-zinc-300 hover:border-black'
                          : 'bg-zinc-50 text-zinc-400 border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-black">{st.label}</span>
                        {isDone && <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />}
                        {isCurrent && <ArrowRight size={12} className="text-white shrink-0" />}
                      </div>
                      <span className={`text-[10px] block truncate ${isCurrent ? 'text-zinc-300' : 'text-zinc-500'}`}>
                        {idx === 0 && (j.enquiryId || 'Registered')}
                        {idx === 1 && (j.quotation?.quotationNumber || 'Pending')}
                        {idx === 2 && (j.order?.orderNumber || 'Not Ordered')}
                        {idx === 3 && (j.isDelivered ? 'Handed Over' : j.order?.status || 'Pending')}
                        {idx === 4 && (j.amc ? j.amc.contractNumber : j.warranty ? '2-Yr Warranty' : 'Pending')}
                        {idx === 5 && (j.invoice ? `${j.invoice.status}` : 'Not Billed')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Latest Admin Step Comment */}
              {(stepCommentsMap[j.id]?.[0] || j.order?.deliveryNotes || j.order?.notes) && (
                <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-700">
                  <MessageSquare size={13} className="text-black shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="font-bold text-black">Admin Comment: </span>
                    <span>
                      {stepCommentsMap[j.id]?.[0]?.comment || j.order?.deliveryNotes || j.order?.notes}
                    </span>
                    {stepCommentsMap[j.id]?.[0]?.to && (
                      <span className="ml-2 text-[10px] font-mono text-zinc-500">
                        ({stepCommentsMap[j.id][0].from} → {stepCommentsMap[j.id][0].to})
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Quotation Approval Workflow Modal (Approve / Reject with Comments) */}
      <Modal
        isOpen={Boolean(approvalTarget)}
        onClose={() => setApprovalTarget(null)}
        title={`Quotation Approval · ${approvalTarget?.quotation?.quotationNumber || ''}`}
        subtitle={`${approvalTarget?.customerName || 'Customer'} · ${formatCurrency(approvalTarget?.value || 0)}`}
        size="md"
      >
        {approvalTarget && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (approvalComment.trim().length < 3) {
                toast.error('Please enter an approval or rejection comment (at least 3 characters).');
                return;
              }
              const qId = approvalTarget.quotation?._id;
              if (!qId) return;
              setSubmittingApproval(true);
              try {
                await quotationService.approveQuotation(qId, {
                  decision: approvalDecision,
                  comments: approvalComment.trim(),
                });

                if (approvalDecision === 'APPROVED' && convertAfterApprove) {
                  try {
                    await salesOrderService.convertFromQuotation({
                      quotationId: qId,
                      notes: approvalComment.trim(),
                    });
                    toast.success('Quotation approved & converted to Sales Order!');
                    saveStepComment(approvalTarget.id, '2. Quote', '3. Order & Stock', approvalComment);
                  } catch (convErr) {
                    toast.success('Quotation approved! (Order conversion needs stock check: ' + (convErr.response?.data?.message || 'Check Orders') + ')');
                    saveStepComment(approvalTarget.id, '2. Quote', 'Approved', approvalComment);
                  }
                } else {
                  toast.success(
                    approvalDecision === 'APPROVED'
                      ? 'Quotation approved successfully'
                      : 'Quotation rejected with feedback'
                  );
                  saveStepComment(
                    approvalTarget.id,
                    '2. Quote',
                    approvalDecision === 'APPROVED' ? 'Approved' : 'Rejected',
                    approvalComment
                  );
                }

                setApprovalTarget(null);
                fetchAll();
              } catch (err) {
                toast.error(err.response?.data?.message || 'Failed to submit approval decision');
              } finally {
                setSubmittingApproval(false);
              }
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F2F3F5] border border-[#E8E9EC]">
              <button
                type="button"
                onClick={() => setApprovalDecision('APPROVED')}
                className={`py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  approvalDecision === 'APPROVED'
                    ? 'bg-[#1E1E1E] text-white shadow-xs'
                    : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                Approve Quotation
              </button>
              <button
                type="button"
                onClick={() => setApprovalDecision('REJECTED')}
                className={`py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  approvalDecision === 'REJECTED'
                    ? 'bg-[#EF4444] text-white shadow-xs'
                    : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                Reject Quotation
              </button>
            </div>

            {approvalDecision === 'APPROVED' && (
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F7F7F7] border border-[#E8E9EC] text-xs font-semibold text-[#18181B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={convertAfterApprove}
                  onChange={(e) => setConvertAfterApprove(e.target.checked)}
                  className="rounded border-zinc-300 text-[#F25C38] focus:ring-[#F25C38]"
                />
                <span>Also convert to Sales Order (3. Order & Stock) immediately</span>
              </label>
            )}

            <div>
              <label className="label-base">
                {approvalDecision === 'APPROVED' ? 'Admin Approval Remarks *' : 'Rejection Reason / Feedback *'}
              </label>
              <textarea
                rows={3}
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                placeholder={
                  approvalDecision === 'APPROVED'
                    ? 'e.g. Pricing & margin verified; approved for order confirmation...'
                    : 'e.g. Discount exceeds threshold; revise unit pricing...'
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E9EC] bg-white text-xs text-[#18181B] placeholder-zinc-400 focus:outline-none focus:border-[#1E1E1E] resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8E9EC]">
              <button
                type="button"
                onClick={() => {
                  setApprovalTarget(null);
                  navigate('/quotations');
                }}
                className="text-xs font-bold text-[#71717A] hover:text-[#18181B] underline cursor-pointer"
              >
                Open Price Quotes
              </button>
              <div className="flex items-center gap-2">
                <Button type="button" variant="secondary" onClick={() => setApprovalTarget(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant={approvalDecision === 'REJECTED' ? 'danger' : 'primary'}
                  loading={submittingApproval}
                >
                  {approvalDecision === 'APPROVED'
                    ? convertAfterApprove
                      ? 'Approve & Create Order'
                      : 'Approve Quote'
                    : 'Reject Quote'}
                </Button>
              </div>
            </div>
          </form>
        )}
      </Modal>

      {/* Move to Next Step Modal (Requires Admin Comment) */}
      <Modal
        isOpen={Boolean(moveTarget)}
        onClose={() => setMoveTarget(null)}
        title={`Move to ${STEPS[(moveTarget?.currentStepIdx ?? 0) + 1]?.label || 'Next Step'}`}
        subtitle={
          moveTarget
            ? `${moveTarget.customerName} · ${STEPS[moveTarget.currentStepIdx]?.label} → ${STEPS[moveTarget.currentStepIdx + 1]?.label}`
            : ''
        }
        size="md"
      >
        {moveTarget && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (stepComment.trim().length < 3) {
                toast.error('Please enter a proper admin comment (at least 3 characters) before moving to the next step.');
                return;
              }
              const fromStep = STEPS[moveTarget.currentStepIdx];
              const toStep = STEPS[moveTarget.currentStepIdx + 1];
              setMovingStep(true);
              try {
                if (moveTarget.currentStepIdx === 1 && moveTarget.quotation?._id) {
                  // Quote -> Order & Stock
                  if (!['APPROVED', 'CONVERTED_TO_ORDER', 'ACCEPTED'].includes(moveTarget.quotation.status)) {
                    await quotationService.approveQuotation(moveTarget.quotation._id, {
                      decision: 'APPROVED',
                      comments: stepComment.trim(),
                    });
                  }
                  await salesOrderService.convertFromQuotation({
                    quotationId: moveTarget.quotation._id,
                    notes: stepComment.trim(),
                  });
                  toast.success(`Moved to ${toStep.label} with admin comment`);
                } else if (moveTarget.currentStepIdx === 2 && moveTarget.order?._id) {
                  // Order & Stock -> Delivered
                  await salesOrderService.updateDelivery(moveTarget.order._id, {
                    actualDeliveryDate: new Date(stepDate).toISOString(),
                    deliveryNotes: stepComment.trim(),
                  });
                  toast.success(`Marked Delivered with admin comment`);
                } else if (moveTarget.currentStepIdx === 3) {
                  // Delivered -> Warranty / AMC
                  const custId =
                    moveTarget.order?.customer?._id ||
                    moveTarget.order?.customer ||
                    moveTarget.quotation?.customer?._id ||
                    moveTarget.quotation?.customer;
                  let genId = selectedGenId;
                  if (!genId) {
                    const matched = generators.find(
                      (g) =>
                        String(g.salesOrder?._id || g.salesOrder) === String(moveTarget.order?._id) ||
                        String(g.customer?._id || g.customer) === String(custId)
                    );
                    genId = matched?._id || generators[0]?._id || '';
                  }
                  if (!genId && moveTarget.order?._id) {
                    const allocRes = await salesOrderService.allocateGenerator(moveTarget.order._id, {
                      serialNumber: `${moveTarget.edition?.slice(0, 3) || 'GEN'}-${Date.now().toString().slice(-6)}`,
                      model: moveTarget.order?.orderedItems?.[0]?.description || `${moveTarget.edition} DG Set`,
                      kvaRating: 125,
                    });
                    genId = allocRes?.data?.generator?._id || allocRes?.data?._id || '';
                  }
                  if (!genId || !custId) {
                    toast.error('Customer or generator record missing for warranty registration.');
                    setMovingStep(false);
                    return;
                  }
                  const start = new Date(stepDate || Date.now());
                  const end = new Date(start);
                  end.setFullYear(end.getFullYear() + (coverageMode === 'WARRANTY' ? 2 : 1));

                  if (coverageMode === 'AMC') {
                    await amcWarrantyService.createContract({
                      generator: genId,
                      customer: custId,
                      businessEdition: moveTarget.edition || 'CUMMINS',
                      contractType: 'COMPREHENSIVE',
                      startDate: start.toISOString(),
                      endDate: end.toISOString(),
                      visitsPerYear: 4,
                      partsIncluded: true,
                      labourIncluded: true,
                      coverageDetails: stepComment.trim(),
                      contractValue: Number(amcValue) || 45000,
                    });
                    toast.success('1-Year AMC Contract activated!');
                  } else {
                    await amcWarrantyService.registerWarranty({
                      generator: genId,
                      customer: custId,
                      businessEdition: moveTarget.edition || 'CUMMINS',
                      startDate: start.toISOString(),
                      endDate: end.toISOString(),
                      coverageScope: stepComment.trim(),
                    });
                    toast.success('2-Year OEM Warranty activated!');
                  }
                } else if (moveTarget.currentStepIdx === 4) {
                  // Warranty / AMC -> Billed
                  const custId =
                    moveTarget.order?.customer?._id ||
                    moveTarget.order?.customer ||
                    moveTarget.quotation?.customer?._id ||
                    moveTarget.quotation?.customer;
                  const total = Number(moveTarget.value) || 0;
                  const subtotal = Math.round(total / 1.18);
                  const taxAmount = Math.max(0, total - subtotal);
                  await financeService.createInvoice({
                    customer: custId || undefined,
                    salesOrder: moveTarget.order?._id || undefined,
                    businessEdition: moveTarget.edition || 'CUMMINS',
                    subtotal,
                    taxAmount,
                    totalAmount: total,
                  });
                  toast.success('Tax Invoice generated & deal billed!');
                }

                saveStepComment(moveTarget.id, fromStep.label, toStep.label, stepComment);
                setMoveTarget(null);
                fetchAll();
              } catch (err) {
                toast.error(err.response?.data?.message || 'Failed to advance deal to next step');
              } finally {
                setMovingStep(false);
              }
            }}
            className="space-y-4"
          >
            <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs flex items-center justify-between gap-2">
              <div>
                <span className="text-zinc-500 block">Current Stage</span>
                <span className="font-bold text-black">{STEPS[moveTarget.currentStepIdx]?.label}</span>
              </div>
              <ArrowRight size={15} className="text-zinc-400" />
              <div className="text-right">
                <span className="text-zinc-500 block">Next Stage</span>
                <span className="font-bold text-emerald-700">{STEPS[moveTarget.currentStepIdx + 1]?.label}</span>
              </div>
            </div>

            {moveTarget.currentStepIdx === 2 && (
              <div>
                <label className="label-base">Actual Delivery Date *</label>
                <input
                  type="date"
                  value={stepDate}
                  onChange={(e) => setStepDate(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-black focus:outline-none focus:border-black"
                />
              </div>
            )}

            {moveTarget.currentStepIdx === 3 && (
              <div className="space-y-3">
                <div>
                  <label className="label-base">Coverage Activation Type *</label>
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F2F3F5] border border-[#E8E9EC]">
                    <button
                      type="button"
                      onClick={() => setCoverageMode('WARRANTY')}
                      className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        coverageMode === 'WARRANTY' ? 'bg-[#1E1E1E] text-white' : 'text-[#71717A] hover:text-[#18181B]'
                      }`}
                    >
                      2-Year OEM Warranty
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoverageMode('AMC')}
                      className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        coverageMode === 'AMC' ? 'bg-[#1E1E1E] text-white' : 'text-[#71717A] hover:text-[#18181B]'
                      }`}
                    >
                      1-Year AMC Contract
                    </button>
                  </div>
                </div>
                {generators.length > 0 && (
                  <div>
                    <label className="label-base">Generator Unit (Optional — Auto-matched if blank)</label>
                    <select
                      value={selectedGenId}
                      onChange={(e) => setSelectedGenId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-black focus:outline-none focus:border-black"
                    >
                      <option value="">Auto-match / Allocate from Order</option>
                      {generators.map((g) => (
                        <option key={g._id} value={g._id}>
                          {g.serialNumber} — {g.model}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {coverageMode === 'AMC' && (
                  <div>
                    <label className="label-base">Annual AMC Contract Value (INR) *</label>
                    <input
                      type="number"
                      min="0"
                      value={amcValue}
                      onChange={(e) => setAmcValue(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-black focus:outline-none focus:border-black"
                    />
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="label-base">Admin Comment / Remarks for Next Step *</label>
              <textarea
                rows={3}
                value={stepComment}
                onChange={(e) => setStepComment(e.target.value)}
                placeholder="Enter proper comment (e.g. PO verified & stock reserved / Dispatched via lorry / Approved for billing)..."
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-black placeholder-zinc-400 focus:outline-none focus:border-black resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => {
                  const targetPath = STEPS[moveTarget.currentStepIdx + 1]?.path || '/generator-sales';
                  setMoveTarget(null);
                  navigate(targetPath);
                }}
                className="text-xs font-bold text-zinc-500 hover:text-black underline cursor-pointer"
              >
                Open Full Module Page
              </button>
              <div className="flex items-center gap-2">
                <Button type="button" variant="secondary" onClick={() => setMoveTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" loading={movingStep}>
                  Confirm & Move Next
                </Button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default OrderTrackerModule;
