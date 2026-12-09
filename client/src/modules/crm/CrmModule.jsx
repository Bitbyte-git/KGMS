import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  Plus,
  Users,
  Building2,
  Filter,
  Eye,
  FileText,
  Search,
  Sparkles,
  Zap,
  TrendingUp,
  Clock,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  MapPin,
  ExternalLink,
  DollarSign,
  ArrowRight,
  Phone,
  Mail,
  Sliders,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Kanban,
  Table,
  Columns,
  Flame,
  Sun,
  AlertTriangle,
} from 'lucide-react';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
const InteractivePipeline3D = lazy(() => import('../../components/visuals/InteractivePipeline3D'));
const Customer360Modal = lazy(() => import('./components/Customer360Modal'));
const LeadDetailModal = lazy(() => import('./components/LeadDetailModal'));
const NewEnquiryModal = lazy(() => import('./components/NewEnquiryModal'));
const CrmSplitWorkspace = lazy(() => import('./components/CrmSplitWorkspace'));
import crmService from '../../services/crm.service';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EDITION_LABELS, EDITION_COLORS } from '../../utils/constants';


export const CrmModule = () => {
  const navigate = useNavigate();
  const activeEdition = useSelector(selectActiveEdition);

  // View mode: 'simple' | 'pipeline' | 'customers'
  const [viewMode, setViewMode] = useState('simple');
  const [stageFilter, setStageFilter] = useState('ALL');
  const [showStats, setShowStats] = useState(true);

  // Data states
  const [customers, setCustomers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedEditionFilter, setSelectedEditionFilter] = useState('ALL');

  // Modals
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [leadDetailModalOpen, setLeadDetailModalOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [decisionTarget, setDecisionTarget] = useState(null);
  const [decisionMode, setDecisionMode] = useState('APPROVED');
  const [decisionComments, setDecisionComments] = useState('');
  const [decisionSubmitting, setDecisionSubmitting] = useState(false);

  // Fetch live from MongoDB Atlas
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      crmService.getCustomers({ limit: 50 }),
      crmService.getEnquiries({ limit: 50 }),
    ])
      .then(([custRes, enqRes]) => {
        if (!isMounted) return;
        setCustomers(custRes?.data || []);
        setEnquiries(enqRes?.data || []);
        setLoadError('');
      })
      .catch((err) => {
        if (!isMounted) return;
        setCustomers([]);
        setEnquiries([]);
        setLoadError(err.response?.data?.message || 'Could not load CRM records. Nothing on this screen is sample data.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter Logic
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchGlobalEdition = !activeEdition || item.businessEdition === activeEdition;
      const matchLocalEdition =
        selectedEditionFilter === 'ALL' || item.businessEdition === selectedEditionFilter;
      const term = search.toLowerCase();
      const custName =
        item.customer?.companyName ||
        `${item.customer?.firstName || ''} ${item.customer?.lastName || ''}`;
      const matchSearch =
        !search ||
        item.enquiryId?.toLowerCase().includes(term) ||
        custName.toLowerCase().includes(term) ||
        item.requirementDescription?.toLowerCase().includes(term);

      return matchGlobalEdition && matchLocalEdition && matchSearch;
    });
  }, [enquiries, activeEdition, selectedEditionFilter, search]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((cust) => {
      const matchGlobalEdition =
        !activeEdition || cust.businessEditions?.includes(activeEdition);
      const matchLocalEdition =
        selectedEditionFilter === 'ALL' || cust.businessEditions?.includes(selectedEditionFilter);
      const term = search.toLowerCase();
      const matchSearch =
        !search ||
        cust.companyName?.toLowerCase().includes(term) ||
        cust.firstName?.toLowerCase().includes(term) ||
        cust.lastName?.toLowerCase().includes(term) ||
        cust.customerId?.toLowerCase().includes(term) ||
        cust.mobile?.includes(term);

      return matchGlobalEdition && matchLocalEdition && matchSearch;
    });
  }, [customers, activeEdition, selectedEditionFilter, search]);

  // High-Density Metrics Calculation
  const metrics = useMemo(() => {
    const totalPipeline = filteredEnquiries
      .filter((e) => e.status !== 'WON' && e.status !== 'LOST')
      .reduce((sum, e) => sum + (e.estimatedValue || 0), 0);

    const wonCount = filteredEnquiries.filter((e) => e.status === 'WON').length;
    const wonValue = filteredEnquiries
      .filter((e) => e.status === 'WON')
      .reduce((sum, e) => sum + (e.estimatedValue || 0), 0);

    const highPriorityCount = filteredEnquiries.filter(
      (e) => e.priority === 'HIGH' && e.status !== 'WON'
    ).length;

    return {
      totalPipeline,
      wonCount,
      wonValue,
      highPriorityCount,
      totalCount: filteredEnquiries.length,
      customerCount: filteredCustomers.length,
    };
  }, [filteredEnquiries, filteredCustomers]);

  // Stage Handlers
  const handleAdvanceDeal = (dealId, nextStage) => {
    setEnquiries((prev) =>
      prev.map((e) => (e._id === dealId ? { ...e, status: nextStage } : e))
    );
    if (selectedDeal && selectedDeal._id === dealId) {
      setSelectedDeal((prev) => ({ ...prev, status: nextStage }));
    }
    crmService.updateEnquiryStatus(dealId, nextStage).catch(() => { });
  };

  const handleRevertDeal = (dealId, prevStage) => {
    setEnquiries((prev) =>
      prev.map((e) => (e._id === dealId ? { ...e, status: prevStage } : e))
    );
    if (selectedDeal && selectedDeal._id === dealId) {
      setSelectedDeal((prev) => ({ ...prev, status: prevStage }));
    }
    crmService.updateEnquiryStatus(dealId, prevStage).catch(() => { });
  };

  const handleInspectDeal = (deal) => {
    setSelectedDeal(deal);
    setLeadDetailModalOpen(true);
  };

  const handleOpenCustomer360 = (customer) => {
    setSelectedCustomer(customer);
    setCustomerModalOpen(true);
  };

  const handleEnquiryCreated = (newEnquiry, newCustomer) => {
    if (newCustomer && !customers.some((c) => c._id === newCustomer._id)) {
      setCustomers([newCustomer, ...customers]);
    }
    setEnquiries([newEnquiry, ...enquiries]);
  };

  // Table Columns (Pure Black & Pure White Luxury Style)
  const enquiryColumns = [
    {
      key: 'enquiryId',
      label: 'Enquiry Ref',
      sortable: true,
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-black block">{val}</span>
          <span className="text-2xs text-zinc-400 font-medium">{formatDate(row.createdAt)}</span>
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Enterprise Client & Contact',
      render: (val) => {
        const name = val?.companyName || `${val?.firstName || ''} ${val?.lastName || ''}` || 'Enterprise Client';
        return (
          <div
            onClick={() => handleOpenCustomer360(val)}
            className="group cursor-pointer max-w-xs"
          >
            <p className="font-bold text-black group-hover:underline leading-snug">
              {name}
            </p>
            <p className="text-2xs text-zinc-500 mt-0.5">
              {val?.firstName} {val?.lastName} · {val?.mobile}
            </p>
          </div>
        );
      },
    },
    {
      key: 'businessEdition',
      label: 'Division',
      render: (val) => (
        <span
          className={`px-2.5 py-0.5 rounded text-2xs font-extrabold uppercase tracking-wider border ${val === 'HONDA'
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
      key: 'requirementDescription',
      label: 'Equipment Specification',
      render: (val) => (
        <span className="text-xs text-zinc-700 leading-relaxed font-medium block max-w-md">
          {val}
        </span>
      ),
    },
    {
      key: 'estimatedValue',
      label: 'Deal Value',
      sortable: true,
      render: (val) => (
        <span className="font-display font-black text-sm text-black tabular-nums">
          {formatCurrency(val || 0)}
        </span>
      ),
    },
    {
      key: 'priority',
      label: 'Urgency',
      render: (val) => (
        <span
          className={`px-2 py-0.5 rounded text-2xs font-bold uppercase tracking-wider ${val === 'HIGH'
              ? 'bg-rose-50 text-rose-800 border border-rose-200'
              : val === 'MEDIUM'
                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                : 'bg-zinc-100 text-zinc-600'
            }`}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Stage & Approval',
      render: (val, row) => {
        return (
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded text-2xs font-bold uppercase tracking-wider bg-zinc-100 text-black border border-zinc-200 inline-flex items-center gap-1">
              {val === 'WON' && <CheckCircle2 size={11} className="text-emerald-600" />}
              {val === 'LOST' && <XCircle size={11} className="text-rose-600" />}
              {val?.replace('_', ' ')}
            </span>
            {row.approvalStatus && row.approvalStatus !== 'PENDING' && (
              <span
                className={`block text-[10px] font-mono font-bold ${row.approvalStatus === 'APPROVED' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                title={row.approvalComments || ''}
              >
                {row.approvalStatus}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      label: 'Action',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handleInspectDeal(row)}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors cursor-pointer"
            title="Inspect Lead"
          >
            <Eye size={14} />
          </button>
          {row.status !== 'WON' && row.status !== 'LOST' && row.approvalStatus !== 'APPROVED' && (
            <>
              <button
                onClick={() => {
                  setDecisionTarget(row);
                  setDecisionMode('APPROVED');
                  setDecisionComments('');
                }}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-black text-white hover:bg-zinc-800 cursor-pointer"
                title="Approve Lead with Comments"
              >
                Approve
              </button>
              <button
                onClick={() => {
                  setDecisionTarget(row);
                  setDecisionMode('REJECTED');
                  setDecisionComments('');
                }}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer"
                title="Reject Lead with Reason"
              >
                Reject
              </button>
            </>
          )}
          <button
            onClick={() => navigate('/quotations')}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors"
            title="Create Quotation"
          >
            <FileText size={14} />
          </button>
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
              COMMERCIAL PIPELINE
            </span>
            <span className="text-xs text-[#71717A] font-medium">
              Pipeline: <strong className="text-[#18181B] font-bold">{formatCurrency(metrics.totalPipeline)}</strong> · Won: <strong className="text-[#22C55E] font-bold">{formatCurrency(metrics.wonValue)}</strong>
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight leading-tight">
            Customer Leads & Sales Pipeline
          </h1>

          <p className="text-xs text-[#71717A] mt-1 max-w-2xl leading-relaxed">
            Track deals from initial phone inquiry, site load survey, and price quote to closed won orders.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setShowStats(!showStats)}
            className="px-4 py-2 rounded-full text-[#18181B] bg-[#F2F3F5] hover:bg-[#E8E9EC] border border-[#E8E9EC] transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Sliders size={13} />
            <span>{showStats ? 'Hide Numbers' : 'Show Numbers'}</span>
          </button>

          <button
            onClick={() => setEnquiryModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus size={15} />
            <span>Register New Lead</span>
          </button>
        </div>
      </div>

      {loadError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {loadError}
        </div>
      )}
      {!loading && !loadError && enquiries.length === 0 && (
        <div className="rounded-2xl border border-[#E8E9EC] bg-white px-4 py-6 text-center text-sm text-[#71717A]">
          No enquiries in this edition yet. Register a lead to start the pipeline.
        </div>
      )}

      {/* 2. 4 EXECUTIVE METRIC CARDS */}
      {showStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl p-5 bg-gradient-to-br from-[#F25C38] to-[#FA8566] text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/90 block">
              Active Deal Pipeline
            </span>
            <span className="font-display text-3xl font-extrabold tracking-tight tabular-nums block mt-2 mb-1.5">
              {formatCurrency(metrics.totalPipeline)}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 text-white">
              <TrendingUp size={11} /> {metrics.totalCount} Active Deals
            </span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
              Urgent Sizing Leads
            </span>
            <span className="font-display text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums block mt-2 mb-1.5">
              {metrics.highPriorityCount} Leads
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EF4444]/10 text-[#EF4444]">
              <Clock size={11} /> 24h Turnaround SLA
            </span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
              Closed Orders (Won)
            </span>
            <span className="font-display text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums block mt-2 mb-1.5">
              {formatCurrency(metrics.wonValue)}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#22C55E]/10 text-[#15803D]">
              <CheckCircle2 size={11} /> {metrics.wonCount} Converted Deals
            </span>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
              Verified Accounts
            </span>
            <span className="font-display text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums block mt-2 mb-1.5">
              {metrics.customerCount} Clients
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F2F3F5] text-[#18181B]">
              <Building2 size={11} /> South India Territory
            </span>
          </div>
        </div>
      )}

      {/* 3. SIMPLE HOW-IT-WORKS GUIDE */}
      <div className="bg-white rounded-2xl border border-[#E8E9EC] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#71717A]">
        <div className="flex flex-wrap items-center gap-2 font-medium">
          <span className="px-2.5 py-0.5 rounded-full bg-[#1E1E1E] text-white font-bold text-[10px]">FLOW</span>
          <span>1. Add Customer Inquiry</span>
          <span className="text-[#E8E9EC]">→</span>
          <span>2. Approve or Reject with Comments</span>
          <span className="text-[#E8E9EC]">→</span>
          <span>3. Send Price Quote</span>
        </div>
        <span className="text-[11px] text-[#71717A]">Click any phone number to call directly</span>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 p-3.5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: 3 Clear, Non-Clipping View Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
          <button
            onClick={() => setViewMode('simple')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${viewMode === 'simple'
                ? 'bg-black text-white shadow-xs font-black'
                : 'text-zinc-700 hover:text-black'
              }`}
          >
            <Table size={14} />
            <span>Customer Leads ({filteredEnquiries.length})</span>
          </button>

          <button
            onClick={() => setViewMode('pipeline')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${viewMode === 'pipeline'
                ? 'bg-black text-white shadow-xs font-black'
                : 'text-zinc-700 hover:text-black'
              }`}
          >
            <Kanban size={14} />
            <span>Stage Board</span>
          </button>

          <button
            onClick={() => setViewMode('customers')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${viewMode === 'customers'
                ? 'bg-black text-white shadow-xs font-black'
                : 'text-zinc-700 hover:text-black'
              }`}
          >
            <Building2 size={14} />
            <span>Customer Directory ({filteredCustomers.length})</span>
          </button>
        </div>

        {/* Right: Division Filter & Search */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-xl border border-zinc-200 text-xs">
            {['ALL', 'CUMMINS', 'HONDA', 'SOLAR'].map((ed) => (
              <button
                key={ed}
                onClick={() => setSelectedEditionFilter(ed)}
                className={`px-2.5 py-1.5 rounded-lg text-2xs font-bold transition-all cursor-pointer ${selectedEditionFilter === ed
                    ? 'bg-black text-white shadow-2xs font-extrabold'
                    : 'text-zinc-600 hover:text-black'
                  }`}
              >
                {ed === 'ALL' ? 'All Products' : ed}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, city, phone..."
              className="pl-9 pr-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-xs text-black placeholder-zinc-400 focus:outline-none focus:border-black w-52 sm:w-64"
            />
          </div>
        </div>
      </div>

      {/* VIEWPORT 0 (DEFAULT): Simple Plain-English Customer Leads List */}
      {viewMode === 'simple' && (() => {
        const STAGE_TEXT = {
          NEW: '1. New Inquiry',
          ASSIGNED: '2. Contacted',
          QUALIFIED: '3. Site Check Done',
          QUOTED: '4. Quote Sent',
          NEGOTIATION: '4. Negotiating Price',
          WON: '5. Won Order',
          LOST: 'Closed / Rejected',
        };
        const NEXT_STAGE_MAP = {
          NEW: 'ASSIGNED',
          ASSIGNED: 'QUALIFIED',
          QUALIFIED: 'QUOTED',
          QUOTED: 'WON',
          NEGOTIATION: 'WON',
        };
        const visibleLeads = filteredEnquiries.filter((e) => {
          if (stageFilter === 'PENDING') return e.status !== 'WON' && e.status !== 'LOST' && e.approvalStatus !== 'APPROVED';
          if (stageFilter === 'APPROVED') return e.approvalStatus === 'APPROVED';
          if (stageFilter === 'WON') return e.status === 'WON';
          if (stageFilter === 'REJECTED') return e.status === 'LOST' || e.approvalStatus === 'REJECTED';
          return true;
        });

        return (
          <div className="space-y-4">
            {/* Quick 1-Click Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'ALL', label: 'All Inquiries' },
                { key: 'PENDING', label: 'Needs Approval' },
                { key: 'APPROVED', label: 'Approved' },
                { key: 'WON', label: 'Won Orders' },
                { key: 'REJECTED', label: 'Rejected / Closed' },
              ].map((pill) => (
                <button
                  key={pill.key}
                  onClick={() => setStageFilter(pill.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${stageFilter === pill.key
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-black'
                    }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {visibleLeads.length === 0 ? (
              <div className="bg-white rounded-2xl border border-zinc-200 p-10 text-center">
                <p className="font-display font-bold text-base text-black">No customer leads match this filter</p>
                <p className="text-xs text-zinc-500 mt-1">Try clicking "All Inquiries" or register a new customer lead.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5">
                {visibleLeads.map((lead) => {
                  const custName = lead.customer?.companyName || lead.customerName || 'Customer';
                  const contactPerson = lead.customer
                    ? `${lead.customer.firstName || ''} ${lead.customer.lastName || ''}`.trim()
                    : '';
                  const phone = lead.customer?.mobile || '';
                  const nextStage = NEXT_STAGE_MAP[lead.status];
                  const canDecide = lead.status !== 'WON' && lead.status !== 'LOST' && lead.approvalStatus !== 'APPROVED';

                  return (
                    <div
                      key={lead._id}
                      className="bg-white rounded-2xl border border-zinc-200 hover:border-black p-5 shadow-xs transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-zinc-500">{lead.enquiryId}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zinc-100 text-black border border-zinc-200">
                            {EDITION_LABELS[lead.businessEdition] || lead.businessEdition}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                            {STAGE_TEXT[lead.status] || lead.status}
                          </span>
                          {lead.approvalStatus === 'APPROVED' && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                              <CheckCircle2 size={12} /> Approved
                            </span>
                          )}
                          {(lead.approvalStatus === 'REJECTED' || lead.status === 'LOST') && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200 inline-flex items-center gap-1">
                              <XCircle size={12} /> Rejected
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="font-display text-base font-black text-black">{custName}</h3>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 mt-0.5">
                            {contactPerson && <span>Contact: <strong className="text-black">{contactPerson}</strong></span>}
                            {phone && (
                              <a href={`tel:${phone}`} className="inline-flex items-center gap-1 font-bold text-black hover:underline">
                                <Phone size={12} /> {phone}
                              </a>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-zinc-700 leading-relaxed">
                          {lead.requirementDescription || 'Equipment inquiry registered'}
                        </p>

                        {(lead.approvalComments || lead.lostReason) && (
                          <div className="text-xs bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-zinc-700">
                            <strong className="text-black">Decision Note:</strong> {lead.approvalComments || lead.lostReason}
                          </div>
                        )}
                      </div>

                      {/* Right: Deal Value + Plain-English Action Buttons */}
                      <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-zinc-100">
                        <div className="text-left lg:text-right">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                            Estimated Value
                          </span>
                          <span className="font-display text-xl font-black text-black tabular-nums">
                            {formatCurrency(lead.estimatedValue || 0)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {canDecide && (
                            <>
                              <button
                                onClick={() => {
                                  setDecisionTarget(lead);
                                  setDecisionMode('APPROVED');
                                  setDecisionComments('');
                                }}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-black text-white hover:bg-zinc-800 transition-all cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <CheckCircle2 size={13} /> Approve
                              </button>
                              <button
                                onClick={() => {
                                  setDecisionTarget(lead);
                                  setDecisionMode('REJECTED');
                                  setDecisionComments('');
                                }}
                                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-all cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <XCircle size={13} /> Reject
                              </button>
                            </>
                          )}
                          {nextStage && (
                            <button
                              onClick={() => handleAdvanceDeal(lead._id, nextStage)}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-black transition-all cursor-pointer inline-flex items-center gap-1"
                            >
                              <span>Next Step</span>
                              <ArrowRight size={13} />
                            </button>
                          )}
                          <button
                            onClick={() => navigate('/quotations')}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-zinc-200 hover:border-black text-black transition-all cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <FileText size={13} /> Quote
                          </button>
                          <button
                            onClick={() => handleInspectDeal(lead)}
                            className="px-3 py-2 rounded-xl text-xs font-bold bg-white border border-zinc-200 hover:border-black text-zinc-700 hover:text-black transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <Eye size={13} /> Details
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* VIEWPORT 1: Pipeline Board */}
      {viewMode === 'pipeline' && (
        <Suspense fallback={<div className="h-64 rounded-3xl bg-white border border-[#E8E9EC]" />}>
          <InteractivePipeline3D
            deals={filteredEnquiries}
            onAdvanceDeal={handleAdvanceDeal}
            onRevertDeal={handleRevertDeal}
            onInspectDeal={handleInspectDeal}
            onViewCustomer={handleOpenCustomer360}
            activeEdition={activeEdition}
          />
        </Suspense>
      )}

      {/* VIEWPORT 2: Master-Detail Split Workspace */}
      {viewMode === 'split' && (
        <Suspense fallback={<div className="h-64 rounded-3xl bg-white border border-[#E8E9EC]" />}>
          <CrmSplitWorkspace
            deals={filteredEnquiries}
            onUpdateStatus={handleAdvanceDeal}
            onOpenCustomer360={handleOpenCustomer360}
            onNewEnquiry={() => setEnquiryModalOpen(true)}
          />
        </Suspense>
      )}

      {/* VIEWPORT 3: Full Lead Registry Table */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-4">
          <DataTable
            columns={enquiryColumns}
            data={filteredEnquiries}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Filter leads by reference, client firm, or equipment specification..."
            emptyTitle="No matching enquiries found"
            emptyDescription="Try clearing your search query or adjusting your division filters."
          />
        </div>
      )}

      {/* VIEWPORT 4: Accounts 360 Customer Directory */}
      {viewMode === 'customers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map((cust) => (
            <div
              key={cust._id}
              onClick={() => handleOpenCustomer360(cust)}
              className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:border-black transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {cust.companyName ? cust.companyName.charAt(0) : cust.firstName?.charAt(0) || 'C'}
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-2xs font-bold text-zinc-400 block">
                      {cust.customerId}
                    </span>
                    <span className="text-2xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      Verified Client
                    </span>
                  </div>
                </div>

                <h4 className="font-display font-extrabold text-sm text-black group-hover:underline leading-snug">
                  {cust.companyName || `${cust.firstName} ${cust.lastName || ''}`}
                </h4>
                <p className="text-2xs text-zinc-500 mt-1">
                  Contact: <strong className="text-zinc-800">{cust.firstName} {cust.lastName}</strong>
                </p>
                <p className="text-2xs text-zinc-500 mt-0.5">
                  Location: {cust.address?.city || 'Chennai, Tamil Nadu'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-2xs">
                <a
                  href={`tel:${cust.mobile}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 font-bold text-black hover:underline"
                >
                  <Phone size={11} /> {cust.mobile}
                </a>
                <span className="font-bold text-zinc-800">
                  {cust.totalGenerators || 1} Generator Units
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODALS */}
      <Suspense fallback={null}>
        {enquiryModalOpen && (
          <NewEnquiryModal
            isOpen={enquiryModalOpen}
            onClose={() => setEnquiryModalOpen(false)}
            customers={customers}
            onEnquiryCreated={handleEnquiryCreated}
          />
        )}

        {leadDetailModalOpen && (
          <LeadDetailModal
            isOpen={leadDetailModalOpen}
            onClose={() => setLeadDetailModalOpen(false)}
            deal={selectedDeal}
            onUpdateStatus={handleAdvanceDeal}
            onOpenCustomer360={handleOpenCustomer360}
          />
        )}

        {customerModalOpen && (
          <Customer360Modal
            isOpen={customerModalOpen}
            onClose={() => setCustomerModalOpen(false)}
            customer={selectedCustomer}
            onNewEnquiry={(cust) => {
              setSelectedCustomer(cust);
              setEnquiryModalOpen(true);
            }}
          />
        )}
      </Suspense>

      {/* Approve / Reject CRM Lead Modal */}
      <Modal
        isOpen={Boolean(decisionTarget)}
        onClose={() => setDecisionTarget(null)}
        title={decisionMode === 'APPROVED' ? 'Approve CRM Lead' : 'Reject CRM Lead'}
        subtitle={decisionTarget?.enquiryId || decisionTarget?.customer?.companyName}
        size="sm"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!decisionTarget?._id) return;
            setDecisionSubmitting(true);
            try {
              await crmService.decideEnquiry(decisionTarget._id, {
                decision: decisionMode,
                comments: decisionComments,
              });
              setEnquiries((prev) =>
                prev.map((item) =>
                  item._id === decisionTarget._id
                    ? {
                      ...item,
                      approvalStatus: decisionMode,
                      approvalComments: decisionComments,
                      status:
                        decisionMode === 'REJECTED'
                          ? 'LOST'
                          : item.status === 'NEW'
                            ? 'QUALIFIED'
                            : item.status,
                    }
                    : item
                )
              );
              toast.success(
                `Lead ${decisionTarget.enquiryId} ${decisionMode === 'APPROVED' ? 'approved' : 'rejected'}`
              );
              setDecisionTarget(null);
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to save lead decision');
            } finally {
              setDecisionSubmitting(false);
            }
          }}
          className="space-y-4"
        >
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
                  ? 'e.g. Site load verified; approved for commercial quotation...'
                  : 'e.g. Budget mismatch / out of service territory...'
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
            <Button type="submit" loading={decisionSubmitting}>
              {decisionMode === 'APPROVED' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CrmModule;
