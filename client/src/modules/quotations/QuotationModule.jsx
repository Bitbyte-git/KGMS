import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Plus,
  CheckCircle2,
  Clock,
  FileDown,
  TrendingUp,
  RefreshCw,
  GitBranch,
  History,
  Users,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import DataTable from '../../components/tables/DataTable';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';
import InteractiveQuotationStudio3D from '../../components/visuals/InteractiveQuotationStudio3D';
import { downloadQuotationPdf } from '../../utils/quotationPdf';
import quotationService from '../../services/quotation.service';
import crmService from '../../services/crm.service';
import salesOrderService from '../../services/salesOrder.service';

export const QuotationModule = () => {
  const activeEdition = useSelector(selectActiveEdition);
  const [activeTab, setActiveTab] = useState('profiles');
  const [profileFilter, setProfileFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [quotations, setQuotations] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Create form state
  const [selectedEnquiryId, setSelectedEnquiryId] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [businessEdition, setBusinessEdition] = useState(activeEdition || 'CUMMINS');
  const [itemDesc, setItemDesc] = useState('Cummins C250D5 Silent Diesel Generator Set');
  const [hsnCode, setHsnCode] = useState('8502');
  const [taxRate, setTaxRate] = useState(18);
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(2850000);
  const [discountPercent, setDiscountPercent] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (activeEdition) params.edition = activeEdition;
      const [qRes, eRes, cRes] = await Promise.all([
        quotationService.getQuotations(params),
        crmService.getEnquiries({ limit: 50 }).catch(() => ({ data: [] })),
        crmService.getCustomers({ limit: 50 }).catch(() => ({ data: [] })),
      ]);
      setQuotations(qRes.data || []);
      const enqList = eRes.data || [];
      const custList = cRes.data || [];
      setEnquiries(enqList);
      setCustomers(custList);
      if (enqList.length > 0 && !selectedEnquiryId) {
        setSelectedEnquiryId(enqList[0]._id);
        setSelectedCustomerId(enqList[0].customer?._id || enqList[0].customer || custList[0]?._id || '');
      } else if (custList.length > 0 && !selectedCustomerId) {
        setSelectedCustomerId(custList[0]._id);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load quotations');
    } finally {
      setLoading(false);
    }
  }, [activeEdition]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredData = quotations.filter((item) => {
    const custName = item.customer?.companyName || item.customer?.firstName || item.customerName || '';
    const matchesSearch =
      !search ||
      custName.toLowerCase().includes(search.toLowerCase()) ||
      (item.quotationNumber || '').toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const totalValue = filteredData.reduce((sum, item) => sum + (item.grandTotal || 0), 0);
  const approvedCount = filteredData.filter((i) => i.status === 'APPROVED' || i.status === 'ACCEPTED').length;
  const pendingCount = filteredData.filter((i) => i.status === 'UNDER_APPROVAL' || i.status === 'DRAFT').length;

  const handleDownloadRowPdf = async (row) => {
    try {
      let fullQuote = row;
      if (!row.items || row.items.length === 0) {
        const res = await quotationService.getQuotation(row._id);
        fullQuote = res.data || row;
      }
      const custName =
        fullQuote.customer?.companyName ||
        `${fullQuote.customer?.firstName || ''} ${fullQuote.customer?.lastName || ''}`.trim() ||
        'Valued Customer';

      downloadQuotationPdf({
        quotationNumber: fullQuote.quotationNumber,
        date: fullQuote.createdAt,
        validUntil: fullQuote.validUntil,
        customerName: custName,
        businessEdition: fullQuote.businessEdition,
        items: (fullQuote.items || []).map((it, idx) => ({
          id: it._id || idx + 1,
          desc: it.description || it.desc,
          hsn: it.hsnCode || '8502',
          qty: it.quantity || 1,
          unitPrice: it.unitPrice || 0,
          gstRate: it.taxRate || 18,
        })),
        discountPct: fullQuote.items?.[0]?.discountPercent || 0,
        isApproved: fullQuote.status === 'APPROVED' || fullQuote.status === 'ACCEPTED',
      });
    } catch (err) {
      toast.error('Unable to generate PDF for this quotation');
    }
  };

  const [decisionTarget, setDecisionTarget] = useState(null);
  const [decisionMode, setDecisionMode] = useState('APPROVED');
  const [decisionComments, setDecisionComments] = useState('');

  // Revise Quotation & History modal state
  const [reviseTarget, setReviseTarget] = useState(null);
  const [reviseItems, setReviseItems] = useState([]);
  const [reviseReason, setReviseReason] = useState('');
  const [reviseConfigSummary, setReviseConfigSummary] = useState('');
  const [reviseOtherChanges, setReviseOtherChanges] = useState('');
  const [historyTarget, setHistoryTarget] = useState(null);
  const [historyData, setHistoryData] = useState(null);

  const openReviseModal = async (row) => {
    setReviseTarget(row);
    setReviseReason('');
    setReviseConfigSummary('');
    setReviseOtherChanges('');
    try {
      const res = await quotationService.getQuotation(row._id);
      const full = res.data || row;
      const loadedItems = (full.items || []).map((it) => ({
        itemType: it.itemType || 'GENERATOR',
        product: it.product?._id || it.product || null,
        description: it.description,
        hsnCode: it.hsnCode || '8502',
        unit: it.unit || 'NOS',
        quantity: it.quantity || 1,
        unitPrice: it.unitPrice || 0,
        discountPercent: it.discountPercent || 0,
        taxRate: it.taxRate ?? 18,
      }));
      setReviseItems(
        loadedItems.length > 0
          ? loadedItems
          : [
            {
              itemType: 'GENERATOR',
              product: null,
              description: row.quotationNumber,
              hsnCode: '8502',
              unit: 'NOS',
              quantity: 1,
              unitPrice: row.subtotal || row.grandTotal || 0,
              discountPercent: 0,
              taxRate: 18,
            },
          ]
      );
    } catch {
      setReviseItems([]);
    }
  };

  const handleReviseSubmit = async (e) => {
    e.preventDefault();
    if (!reviseTarget?._id) return;
    setSubmitting(true);
    try {
      const res = await quotationService.reviseQuotation(reviseTarget._id, {
        revisionReason: reviseReason,
        configSummary: reviseConfigSummary,
        otherChanges: reviseOtherChanges,
        items: reviseItems,
      });
      const updated = res.data;
      toast.success(`Revised quote generated: ${updated?.quotationNumber || 'New Revision'}`);
      setReviseTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Revision failed');
    } finally {
      setSubmitting(false);
    }
  };

  const openHistoryModal = async (row) => {
    setHistoryTarget(row);
    setHistoryData(null);
    try {
      const res = await quotationService.getQuotation(row._id);
      setHistoryData(res.data || row);
    } catch {
      setHistoryData(row);
    }
  };

  const handleDecisionSubmit = async (e) => {
    e.preventDefault();
    if (!decisionTarget?._id) return;
    setSubmitting(true);
    try {
      await quotationService.approveQuotation(decisionTarget._id, {
        decision: decisionMode,
        comments: decisionComments,
      });
      toast.success(
        `Quotation ${decisionTarget.quotationNumber} ${decisionMode === 'APPROVED' ? 'approved' : 'rejected'}`
      );
      setDecisionTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Decision failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConvertOrder = async (row) => {
    try {
      await salesOrderService.convertFromQuotation({ quotationId: row._id });
      toast.success(`Converted ${row.quotationNumber} to Sales Order`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Conversion failed');
    }
  };

  const handleCreateQuotation = async (e) => {
    e.preventDefault();
    if (!selectedEnquiryId || !selectedCustomerId) {
      toast.error('Please select a linked Customer Enquiry first');
      return;
    }
    setSubmitting(true);
    try {
      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + 30);

      await quotationService.createQuotation({
        enquiry: selectedEnquiryId,
        customer: selectedCustomerId,
        businessEdition,
        validUntil: validUntil.toISOString(),
        paymentTerms: '30% Advance, 70% Before Dispatch',
        deliveryTerms: 'Ex-Works Chennai',
        items: [
          {
            itemType: businessEdition === 'SOLAR' ? 'PRODUCT' : 'GENERATOR',
            description: itemDesc,
            hsnCode,
            unit: 'NOS',
            quantity: Number(quantity) || 1,
            unitPrice: Number(unitPrice) || 0,
            discountPercent: Number(discountPercent) || 0,
            taxRate: Number(taxRate) || 18,
          },
        ],
      });
      toast.success('Quotation created and saved to MongoDB');
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create quotation');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'quotationNumber',
      label: 'Quotation #',
      sortable: true,
      render: (val, row) => (
        <div className="whitespace-nowrap">
          <span className="font-mono font-bold text-[#18181B] block">{val}</span>
          {(row.version > 1 || row.baseQuotationNumber) && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#F2F3F5] text-[#18181B] border border-[#E8E9EC] mt-1 whitespace-nowrap">
              v{row.version || 1} {row.latestRevisionSummary?.priceDelta < 0 ? `· Saved ${formatCurrency(Math.abs(row.latestRevisionSummary.priceDelta))}` : ''}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Customer / Organization',
      render: (val, row) => (
        <span className="font-semibold text-[#18181B] line-clamp-2 max-w-[210px]">
          {val?.companyName || `${val?.firstName || ''} ${val?.lastName || ''}`.trim() || row.customerName || 'Client'}
        </span>
      ),
    },
    {
      key: 'businessEdition',
      label: 'Division',
      render: (val) => (
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border whitespace-nowrap ${val === 'HONDA'
            ? 'bg-rose-50 text-rose-800 border-rose-200'
            : val === 'CUMMINS'
              ? 'bg-blue-50 text-blue-800 border-blue-200'
              : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
        >
          {EDITION_LABELS[val] || val}
        </span>
      ),
    },
    {
      key: 'grandTotal',
      label: 'Grand Total (Inc. GST)',
      align: 'right',
      render: (val) => <span className="font-mono font-bold text-[#18181B] tabular-nums whitespace-nowrap">{formatCurrency(val || 0)}</span>,
    },
    {
      key: 'validUntil',
      label: 'Valid Until',
      render: (val) => <span className="text-xs text-[#71717A] font-medium whitespace-nowrap">{formatDate(val)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => {
        const isApproved = val === 'APPROVED' || val === 'ACCEPTED' || val === 'CONVERTED';
        const isPending = val === 'UNDER_APPROVAL' || val === 'SUBMITTED' || val === 'DRAFT';
        return (
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border whitespace-nowrap ${isApproved
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : isPending
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-[#F2F3F5] text-[#18181B] border-[#E8E9EC]'
              }`}
          >
            {(val || 'DRAFT').replace(/_/g, ' ')}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      render: (_, row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5 min-w-[200px]">
          <button
            onClick={() => handleDownloadRowPdf(row)}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F3F5] text-[#18181B] hover:bg-[#1E1E1E] hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            title="Download Official PDF"
          >
            <FileDown size={11} /> PDF
          </button>
          {(row.status === 'DRAFT' || row.status === 'UNDER_APPROVAL' || row.status === 'SUBMITTED') && (
            <>
              <button
                onClick={() => {
                  setDecisionTarget(row);
                  setDecisionMode('APPROVED');
                  setDecisionComments('');
                }}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#1E1E1E] text-white hover:bg-[#F25C38] transition-colors cursor-pointer whitespace-nowrap"
                title="Approve Quotation with Comments"
              >
                Approve
              </button>
              <button
                onClick={() => {
                  setDecisionTarget(row);
                  setDecisionMode('REJECTED');
                  setDecisionComments('');
                }}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                title="Reject Quotation with Reason"
              >
                Reject
              </button>
            </>
          )}
          <button
            onClick={() => openReviseModal(row)}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F2F3F5] text-[#18181B] hover:bg-[#1E1E1E] hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            title="Revise Price or Configuration"
          >
            <GitBranch size={11} /> Revise
          </button>
          <button
            onClick={() => openHistoryModal(row)}
            className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white border border-[#E8E9EC] text-[#71717A] hover:border-[#1E1E1E] hover:text-[#18181B] transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
            title="View Revision History"
          >
            <History size={11} /> History
          </button>
          {(row.status === 'APPROVED' || row.status === 'ACCEPTED') && (
            <button
              onClick={() => handleConvertOrder(row)}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#22C55E]/10 text-[#15803D] border border-[#22C55E]/30 hover:bg-[#22C55E] hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
              title="Convert to Sales Order"
            >
              <CheckCircle2 size={11} /> Create Order
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* 1. EDITORIAL HEADER */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E9EC] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#1E1E1E] text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              QUOTATION ENGINE
            </span>
            <span className="text-xs text-[#71717A] font-medium">
              Pipeline Value: <strong className="text-[#18181B] font-bold">{formatCurrency(totalValue)}</strong>
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight leading-tight">
            Price Quotes & Customer Proposals
          </h1>

          <p className="text-xs text-[#71717A] mt-1 max-w-2xl leading-relaxed">
            Create price quotes with automatic GST, approve or reject with comments, and turn approved quotes into orders.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={fetchData}
            className="p-2.5 rounded-full bg-[#F2F3F5] hover:bg-[#E8E9EC] text-[#18181B] border border-[#E8E9EC] cursor-pointer transition-colors"
            title="Refresh Quotations"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus size={15} />
            <span>Create New Quotation</span>
          </button>
        </div>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-white rounded-2xl border border-[#E8E9EC] px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-[#71717A] font-medium">
        <span className="px-2.5 py-0.5 rounded-full bg-[#1E1E1E] text-white font-bold text-[10px]">FLOW</span>
        <span>1. Create Price Quote</span>
        <span className="text-[#E8E9EC]">→</span>
        <span>2. Approve or Reject with Comments</span>
        <span className="text-[#E8E9EC]">→</span>
        <span>3. Click "Create Order" or Download PDF</span>
      </div>

      {/* 2. 4 EXECUTIVE METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl p-5 bg-gradient-to-br from-[#F25C38] to-[#FA8566] text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <span className="text-[11px] font-bold uppercase tracking-wider text-white/90 block">
            Active Proposals
          </span>
          <span className="font-display text-3xl font-extrabold tracking-tight tabular-nums block mt-2 mb-1.5">
            {formatCurrency(totalValue)}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 text-white">
            <TrendingUp size={11} /> {filteredData.length} Live Quotes
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
            Pending Approvals
          </span>
          <span className="font-display text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums block mt-2 mb-1.5">
            {pendingCount} Pending
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F59E0B]/15 text-[#B45309]">
            <Clock size={11} /> Admin Review Queue
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
            Approved & Ready
          </span>
          <span className="font-display text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums block mt-2 mb-1.5">
            {approvedCount} Orders
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#22C55E]/10 text-[#15803D]">
            <CheckCircle2 size={11} /> Ready for Conversion
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
            Standard Tax Compliance
          </span>
          <span className="font-display text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums block mt-2 mb-1.5">
            18% GST
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F2F3F5] text-[#18181B]">
            Server-Calculated HSN
          </span>
        </div>
      </div>

      {/* 3. TAB SWITCHER */}
      <div className="bg-white rounded-full border border-[#E8E9EC] p-1.5 shadow-xs inline-flex flex-wrap items-center gap-1">
        <button
          onClick={() => setActiveTab('profiles')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${activeTab === 'profiles'
            ? 'bg-[#1E1E1E] text-white shadow-xs'
            : 'text-[#71717A] hover:text-[#18181B]'
            }`}
        >
          <Users size={13} /> Client Quote Profiles
        </button>
        <button
          onClick={() => setActiveTab('ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'ledger'
            ? 'bg-black text-white shadow-xs font-black'
            : 'text-zinc-600 hover:text-black'
            }`}
        >
          All Quotations ({filteredData.length})
        </button>
        <button
          onClick={() => setActiveTab('studio')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'studio'
            ? 'bg-black text-white shadow-xs font-black'
            : 'text-zinc-600 hover:text-black'
            }`}
        >
          Easy Quote Builder
        </button>
      </div>

      {activeTab === 'profiles' && (() => {
        const grouped = new Map();
        filteredData.forEach((q) => {
          const cid = q.customer?._id || q.customer || 'unknown';
          const cname = q.customer?.companyName || `${q.customer?.firstName || ''} ${q.customer?.lastName || ''}`.trim() || 'Client';
          if (!grouped.has(cid)) {
            grouped.set(cid, {
              customerId: cid,
              customerName: cname,
              mobile: q.customer?.mobile || '',
              quotes: [],
            });
          }
          grouped.get(cid).quotes.push(q);
        });
        const allProfiles = Array.from(grouped.values())
          .map((p) => ({
            ...p,
            quotes: [...p.quotes].sort(
              (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
            ),
          }))
          .sort(
            (a, b) =>
              new Date(b.quotes[0]?.updatedAt || b.quotes[0]?.createdAt) -
              new Date(a.quotes[0]?.updatedAt || a.quotes[0]?.createdAt)
          );

        const revisedCount = allProfiles.filter((p) => p.quotes.some((q) => (q.version || 1) > 1)).length;
        const profiles = allProfiles.filter((p) => {
          const term = search.trim().toLowerCase();
          const matchesSearch =
            !term ||
            p.customerName.toLowerCase().includes(term) ||
            p.quotes.some((q) => (q.quotationNumber || '').toLowerCase().includes(term));
          const matchesFilter =
            profileFilter === 'REVISED'
              ? p.quotes.some((q) => (q.version || 1) > 1)
              : profileFilter === 'PENDING'
                ? p.quotes.some((q) => ['DRAFT', 'SUBMITTED', 'UNDER_APPROVAL'].includes(q.status))
                : true;
          return matchesSearch && matchesFilter;
        });

        return (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-zinc-200 p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: 'ALL', label: `All Clients (${allProfiles.length})` },
                  { key: 'REVISED', label: `Revised Quotes (${revisedCount})` },
                  { key: 'PENDING', label: 'Pending Approval' },
                ].map((pill) => (
                  <button
                    key={pill.key}
                    onClick={() => setProfileFilter(pill.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${profileFilter === pill.key
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:border-black'
                      }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer or quote #..."
                className="px-3.5 py-1.5 rounded-xl border border-zinc-200 bg-zinc-50 text-xs text-black placeholder-zinc-400 focus:outline-none focus:border-black w-full sm:w-64"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profiles.length === 0 ? (
                <div className="md:col-span-2 bg-white rounded-2xl border border-zinc-200 p-10 text-center text-xs text-zinc-500">
                  No matching customer quotation profiles found.
                </div>
              ) : (
                profiles.map((prof) => {
                  const latest = prof.quotes[0];
                  const rev = latest?.latestRevisionSummary;
                  return (
                    <div
                      key={prof.customerId}
                      className="bg-white rounded-2xl border border-zinc-200 hover:border-black p-5 shadow-xs transition-all space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-base font-black text-black">{prof.customerName}</h3>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            {prof.mobile ? `Phone: ${prof.mobile} · ` : ''}
                            {prof.quotes.length} Quotation{prof.quotes.length > 1 ? 's' : ''}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-black text-white">
                          Latest: {latest?.quotationNumber}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {prof.quotes.slice(0, 3).map((q) => (
                          <div
                            key={q._id}
                            className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-mono text-xs font-black text-black">{q.quotationNumber}</span>
                                {q.baseQuotationNumber && q.baseQuotationNumber !== q.quotationNumber && (
                                  <span className="text-[10px] font-mono text-zinc-500">
                                    (Original: {q.baseQuotationNumber})
                                  </span>
                                )}
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white border border-zinc-200 text-black">
                                  v{q.version || 1}
                                </span>
                              </div>
                              {q.latestRevisionSummary && (
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                  {q.latestRevisionSummary.priceDelta < 0 && (
                                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                                      Price Reduced: -{formatCurrency(Math.abs(q.latestRevisionSummary.priceDelta))}
                                    </span>
                                  )}
                                  {q.latestRevisionSummary.configSummary && (
                                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-bold">
                                      Config: {q.latestRevisionSummary.configSummary}
                                    </span>
                                  )}
                                  {q.latestRevisionSummary.otherChanges && (
                                    <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                                      Other: {q.latestRevisionSummary.otherChanges}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="font-mono text-xs font-black text-black mr-1">
                                {formatCurrency(q.grandTotal || 0)}
                              </span>
                              <button
                                onClick={() => openReviseModal(q)}
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-black text-white hover:bg-zinc-800 cursor-pointer inline-flex items-center gap-1"
                              >
                                <GitBranch size={11} /> Revise
                              </button>
                              <button
                                onClick={() => openHistoryModal(q)}
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white border border-zinc-200 hover:border-black text-black cursor-pointer inline-flex items-center gap-1"
                              >
                                <History size={11} /> History
                              </button>
                              <button
                                onClick={() => handleDownloadRowPdf(q)}
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white border border-zinc-200 hover:border-black text-black cursor-pointer inline-flex items-center gap-1"
                                title="Download Official Quote PDF"
                              >
                                <FileDown size={11} /> PDF
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {rev?.revisionReason && (
                        <p className="text-[11px] text-zinc-600">
                          <strong className="text-black">Last Revision Note:</strong> {rev.revisionReason}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })()}

      {activeTab === 'studio' && <InteractiveQuotationStudio3D />}

      {activeTab === 'ledger' && (
        <DataTable
          columns={columns}
          data={filteredData}
          loading={loading}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Filter quotations by customer or quote #..."
          emptyTitle="No quotations recorded"
          emptyDescription="Create a quotation directly or initiate it from a qualified CRM enquiry."
        />
      )}

      {/* Create Quotation Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Branded Enterprise Quotation"
        subtitle="Prepare equipment Bill of Materials with unit rates, discounts, and server-side GST."
        size="lg"
      >
        <form onSubmit={handleCreateQuotation} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-base">Linked Customer Enquiry *</label>
              <Select
                value={selectedEnquiryId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedEnquiryId(id);
                  const enq = enquiries.find((x) => x._id === id);
                  if (enq?.customer) {
                    setSelectedCustomerId(enq.customer._id || enq.customer);
                  }
                  if (enq?.businessEdition) {
                    setBusinessEdition(enq.businessEdition);
                  }
                }}
                required
              >
                {enquiries.length === 0 && <option value="">No enquiries available</option>}
                {enquiries.map((enq) => (
                  <option key={enq._id} value={enq._id}>
                    {enq.enquiryId} – {enq.customer?.companyName || enq.customer?.firstName || 'Client'}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="label-base">Business Edition *</label>
              <Select value={businessEdition} onChange={(e) => setBusinessEdition(e.target.value)}>
                <option value="HONDA">Honda Generator</option>
                <option value="CUMMINS">Cummins Generator</option>
                <option value="SOLAR">Solar System</option>
              </Select>
            </div>
          </div>

          <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 space-y-3">
            <div className="text-xs font-black text-black uppercase tracking-wider">
              Line Items & Configuration
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <div className="sm:col-span-2">
                <label className="label-base">Product / Generator Model</label>
                <Input
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  placeholder="Honda EU30is / Cummins 250 kVA"
                  required
                />
              </div>
              <div>
                <label className="label-base">HSN Code</label>
                <Input value={hsnCode} onChange={(e) => setHsnCode(e.target.value)} required />
              </div>
              <div>
                <label className="label-base">GST Rate</label>
                <Select value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))}>
                  <option value={18}>18% (Standard)</option>
                  <option value={5}>5% (Solar / Clean Energy)</option>
                  <option value={12}>12%</option>
                  <option value={28}>28%</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="label-base">Quantity</label>
                <Input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} min="1" required />
              </div>
              <div>
                <label className="label-base">Unit Price (₹)</label>
                <Input type="number" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} required />
              </div>
              <div>
                <label className="label-base">Discount (%)</label>
                <Input type="number" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} min="0" max="100" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-200">
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-black hover:bg-zinc-800 text-white font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Create & Save Quotation'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Approve / Reject Quotation Modal */}
      <Modal
        isOpen={Boolean(decisionTarget)}
        onClose={() => setDecisionTarget(null)}
        title={decisionMode === 'APPROVED' ? 'Approve Quotation' : 'Reject Quotation'}
        subtitle={decisionTarget?.quotationNumber}
        size="sm"
      >
        <form onSubmit={handleDecisionSubmit} className="space-y-4">
          <div>
            <label className="label-base">
              {decisionMode === 'APPROVED' ? 'Approval Comments (Required)' : 'Rejection Reason (Required)'}
            </label>
            <textarea
              rows={3}
              value={decisionComments}
              onChange={(e) => setDecisionComments(e.target.value)}
              placeholder={
                decisionMode === 'APPROVED'
                  ? 'e.g. Margin verified; approved for customer release...'
                  : 'e.g. Discount exceeds margin threshold; revise pricing...'
              }
              className="input-base"
              required
              minLength={2}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setDecisionTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {decisionMode === 'APPROVED' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Revise Quotation Modal (Generates Unique -R1 / -R2 Code & Tracks Price/Config Changes) */}
      <Modal
        isOpen={Boolean(reviseTarget)}
        onClose={() => setReviseTarget(null)}
        title={`Revise Quotation · ${reviseTarget?.quotationNumber || ''}`}
        subtitle={`Will generate new code: ${(reviseTarget?.baseQuotationNumber || reviseTarget?.quotationNumber || '').replace(/-R\d+$/, '')}-R${reviseTarget?.version || 1}`}
        size="lg"
      >
        <form onSubmit={handleReviseSubmit} className="space-y-4">
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {reviseItems.map((it, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2.5">
                <div>
                  <label className="label-base">Item / Product Configuration #{idx + 1}</label>
                  <Input
                    value={it.description}
                    onChange={(e) => {
                      const next = [...reviseItems];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setReviseItems(next);
                    }}
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="label-base">Qty</label>
                    <Input
                      type="number"
                      min="1"
                      value={it.quantity}
                      onChange={(e) => {
                        const next = [...reviseItems];
                        next[idx] = { ...next[idx], quantity: Number(e.target.value) || 1 };
                        setReviseItems(next);
                      }}
                      required
                    />
                  </div>
                  <div>
                    <label className="label-base">Unit Price (₹)</label>
                    <Input
                      type="number"
                      min="0"
                      value={it.unitPrice}
                      onChange={(e) => {
                        const next = [...reviseItems];
                        next[idx] = { ...next[idx], unitPrice: Number(e.target.value) || 0 };
                        setReviseItems(next);
                      }}
                      required
                    />
                  </div>
                  <div>
                    <label className="label-base">Discount (%)</label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={it.discountPercent}
                      onChange={(e) => {
                        const next = [...reviseItems];
                        next[idx] = { ...next[idx], discountPercent: Number(e.target.value) || 0 };
                        setReviseItems(next);
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-base">Product Configuration Changes (If any)</label>
              <Input
                value={reviseConfigSummary}
                onChange={(e) => setReviseConfigSummary(e.target.value)}
                placeholder="e.g. Changed AMF panel from 400A to 630A"
              />
            </div>
            <div>
              <label className="label-base">Other Changes (Delivery / Warranty / Terms)</label>
              <Input
                value={reviseOtherChanges}
                onChange={(e) => setReviseOtherChanges(e.target.value)}
                placeholder="e.g. Added 1-year free oil filter service"
              />
            </div>
          </div>

          <div>
            <label className="label-base">Revision Reason *</label>
            <Input
              value={reviseReason}
              onChange={(e) => setReviseReason(e.target.value)}
              placeholder="e.g. Customer requested 5% price reduction & upgraded AMF panel"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200">
            <Button type="button" variant="secondary" onClick={() => setReviseTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Generate Revised Quote
            </Button>
          </div>
        </form>
      </Modal>

      {/* Revision History Timeline Modal */}
      <Modal
        isOpen={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title={`Quotation Revision Timeline · ${historyTarget?.quotationNumber || ''}`}
        subtitle={`Original Code: ${historyTarget?.baseQuotationNumber || historyTarget?.quotationNumber || ''}`}
        size="lg"
      >
        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-xl bg-black text-white flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-zinc-400 uppercase block">Current Active Version</span>
              <span className="font-mono text-base font-black">{historyData?.quotationNumber || historyTarget?.quotationNumber}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-lg font-black">
                {formatCurrency((historyData?.grandTotal ?? historyTarget?.grandTotal) || 0)}
              </span>
              <button
                type="button"
                onClick={() => handleDownloadRowPdf(historyData || historyTarget)}
                className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white text-black hover:bg-zinc-200 cursor-pointer inline-flex items-center gap-1.5"
              >
                <FileDown size={12} /> Download PDF
              </button>
            </div>
          </div>

          {(historyData?.revisions || []).length === 0 ? (
            <div className="p-6 text-center text-zinc-500 bg-zinc-50 rounded-xl border border-zinc-200">
              No past revisions yet. This is the original quotation (v1).
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {historyData.revisions.map((rev) => (
                <div key={rev._id} className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-black">
                      v{rev.version} ({rev.quotationNumber || 'Original'}) → {rev.newQuotationNumber || `v${rev.version + 1}`}
                    </span>
                    <span className="text-[11px] text-zinc-500">{formatDate(rev.createdAt)}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {rev.priceDelta < 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                        Price Reduction: -{formatCurrency(Math.abs(rev.priceDelta))}
                      </span>
                    )}
                    {rev.priceDelta > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                        Price Increase: +{formatCurrency(rev.priceDelta)}
                      </span>
                    )}
                    {rev.configSummary && (
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-bold">
                        Config: {rev.configSummary}
                      </span>
                    )}
                    {rev.otherChanges && (
                      <span className="px-2 py-0.5 rounded bg-zinc-200 text-black font-bold">
                        Other: {rev.otherChanges}
                      </span>
                    )}
                  </div>
                  {rev.revisionReason && (
                    <p className="text-zinc-600">
                      <strong className="text-black">Reason:</strong> {rev.revisionReason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default QuotationModule;
