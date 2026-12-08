import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { ShieldCheck, ShieldAlert, RefreshCw, Plus, RotateCw, Calendar, Eye, AlertTriangle } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';
import amcWarrantyService from '../../services/amcWarranty.service';
import salesOrderService from '../../services/salesOrder.service';
import crmService from '../../services/crm.service';

const getDaysRemaining = (dateStr) => {
  if (!dateStr) return null;
  const diffMs = new Date(dateStr).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0);
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

export const AmcWarrantyModule = () => {
  const activeEdition = useSelector(selectActiveEdition);
  const [activeTab, setActiveTab] = useState('amc');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [contracts, setContracts] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [generators, setGenerators] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);

  // View detail modal
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Create AMC modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedGeneratorId, setSelectedGeneratorId] = useState('');
  const [contractType, setContractType] = useState('COMPREHENSIVE');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split('T')[0];
  });
  const [visitsPerYear, setVisitsPerYear] = useState('4');
  const [contractValue, setContractValue] = useState('45000');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Register Warranty modal
  const [isWarrantyOpen, setIsWarrantyOpen] = useState(false);
  const [wtyGenId, setWtyGenId] = useState('');
  const [wtyCustomerId, setWtyCustomerId] = useState('');
  const [wtyStartDate, setWtyStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [wtyEndDate, setWtyEndDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split('T')[0];
  });
  const [wtyScope, setWtyScope] = useState('Standard OEM Engine & Alternator Coverage');
  const [wtyExclusions, setWtyExclusions] = useState('Consumables, filters, fuel contamination & physical damage');

  // Renew AMC modal
  const [renewTarget, setRenewTarget] = useState(null);
  const [renewValue, setRenewValue] = useState('');
  const [renewNotes, setRenewNotes] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (activeEdition) params.edition = activeEdition;
      const [amcRes, wtyRes, genRes, custRes] = await Promise.all([
        amcWarrantyService.getContracts(params),
        amcWarrantyService.getWarranties(params),
        salesOrderService.getGenerators({ limit: 50 }).catch(() => ({ data: [] })),
        crmService.getCustomers({ limit: 50 }).catch(() => ({ data: [] })),
      ]);
      setContracts(amcRes.data || []);
      setWarranties(wtyRes.data || []);
      setGenerators(genRes.data || []);
      const custs = custRes.data || [];
      setCustomers(custs);
      if (custs.length > 0 && !wtyCustomerId) setWtyCustomerId(custs[0]._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load AMC & Warranty records');
    } finally {
      setLoading(false);
    }
  }, [activeEdition]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const currentRecords = activeTab === 'amc' ? contracts : activeTab === 'warranty' ? warranties : [...contracts, ...warranties];

  const isExpiringOrExpired = (item) => {
    const days = getDaysRemaining(item.endDate);
    return {
      isExpired: item.status === 'EXPIRED' || (days !== null && days < 0),
      isExpiringSoon:
        item.renewalStatus === 'RENEWAL_DUE' ||
        item.status === 'EXPIRING_SOON' ||
        (days !== null && days >= 0 && days <= 90),
    };
  };

  const filteredData = currentRecords.filter((item) => {
    const custName = item.customer?.companyName || item.customer?.firstName || item.customerName || '';
    const num = item.contractNumber || item.warrantyNumber || '';
    const serial = item.generator?.serialNumber || item.equipmentSerial || '';
    const { isExpired, isExpiringSoon } = isExpiringOrExpired(item);
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && item.status === 'ACTIVE' && !isExpired) ||
      (statusFilter === 'EXPIRING_SOON' && isExpiringSoon && !isExpired) ||
      (statusFilter === 'EXPIRED' && isExpired);
    const matchesSearch =
      !search ||
      custName.toLowerCase().includes(search.toLowerCase()) ||
      num.toLowerCase().includes(search.toLowerCase()) ||
      serial.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalAmcValue = contracts.reduce((sum, c) => sum + (c.contractValue || 0), 0);
  const expiringAlerts = [...contracts, ...warranties].filter((item) => {
    const { isExpired, isExpiringSoon } = isExpiringOrExpired(item);
    return isExpired || isExpiringSoon;
  });
  const expiringCount = contracts.filter((c) => isExpiringOrExpired(c).isExpiringSoon || isExpiringOrExpired(c).isExpired).length;

  const columns = [
    {
      key: 'contractNumber',
      label: 'Contract / Warranty #',
      sortable: true,
      render: (val, row) => (
        <span className="font-mono font-bold text-black whitespace-nowrap">{val || row.warrantyNumber || 'REC'}</span>
      ),
    },
    {
      key: 'customer',
      label: 'Customer / Equipment Serial',
      render: (val, row) => (
        <div>
          <p className="font-bold text-black">
            {val?.companyName || `${val?.firstName || ''} ${val?.lastName || ''}`.trim() || row.customerName || 'Client'}
          </p>
          <span className="font-mono text-2xs text-zinc-500">
            Serial: {row.generator?.serialNumber || row.equipmentSerial || 'N/A'}
          </span>
        </div>
      ),
    },
    {
      key: 'contractType',
      label: 'Coverage Type',
      render: (val, row) => {
        const text = (val || row.warrantyType || 'STANDARD').replace(/_/g, ' ');
        return (
          <span
            title={text}
            className="inline-block max-w-[170px] truncate px-2 py-0.5 rounded text-2xs font-mono font-bold bg-zinc-100 text-black border border-zinc-200 uppercase whitespace-nowrap align-middle"
          >
            {text}
          </span>
        );
      },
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
          {EDITION_LABELS[val] || val}
        </span>
      ),
    },
    {
      key: 'endDate',
      label: 'Validity Period',
      render: (val, row) => {
        const days = getDaysRemaining(val);
        return (
          <div className="space-y-1 whitespace-nowrap">
            <span className="text-xs text-zinc-600 font-medium block">
              {formatDate(row.startDate)} → {formatDate(val)}
            </span>
            {days !== null && days < 0 && (
              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
                Expired {Math.abs(days)}d ago
              </span>
            )}
            {days !== null && days >= 0 && days <= 90 && (
              <span
                className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border whitespace-nowrap ${
                  days <= 30
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {days}d remaining
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'contractValue',
      label: 'Contract Value',
      align: 'right',
      render: (val) => <span className="font-mono font-bold text-black whitespace-nowrap">{formatCurrency(val || 0)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      render: (val) => (
        <span
          className={`inline-block px-2 py-0.5 rounded text-2xs font-mono font-bold uppercase border whitespace-nowrap ${
            val === 'ACTIVE'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-amber-50 text-amber-800 border-amber-300'
          }`}
        >
          {(val || 'ACTIVE').replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Action',
      align: 'right',
      render: (_, row) => (
        <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
          <button
            onClick={() => setSelectedRecord(row)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 hover:bg-zinc-200 text-black transition-colors cursor-pointer inline-flex items-center gap-1"
            title="View Coverage Details"
          >
            <Eye size={11} /> View
          </button>
          {row.contractNumber && (
            <button
              onClick={() => {
                setRenewTarget(row);
                setRenewValue(String(row.contractValue || 0));
                setRenewNotes('');
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-black hover:bg-zinc-800 text-white transition-colors cursor-pointer inline-flex items-center gap-1"
              title="Renew AMC Contract"
            >
              <RotateCw size={11} /> Renew
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* Header */}
      <div className="bg-black text-white rounded-2xl p-6 sm:p-7 border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            AMC & WARRANTY ENGINE ACTIVE
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
            Yearly Service Contracts (AMC) & Warranty
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            See which customers have active factory warranty or yearly service contracts, and renew expiring contracts in 1 click.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-center">
          <button
            onClick={fetchData}
            className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 cursor-pointer"
            title="Refresh Contracts"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setIsWarrantyOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 font-bold text-xs transition-all cursor-pointer"
          >
            <ShieldCheck size={14} />
            <span>Register Warranty</span>
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-black font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Plus size={14} />
            <span>New AMC Contract</span>
          </button>
        </div>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-zinc-50 rounded-2xl border border-zinc-200 px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-zinc-600 font-medium">
        <span className="px-2 py-0.5 rounded-md bg-black text-white font-bold text-[11px]">HOW IT WORKS</span>
        <span>1. Click "New AMC Contract" for a sold generator</span>
        <span className="text-zinc-400">→</span>
        <span>2. Track expiry dates</span>
        <span className="text-zinc-400">→</span>
        <span>3. Click "Renew" to extend by 1 year</span>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            AMC Contracts
          </span>
          <span className="font-display text-3xl font-black text-black block mt-2 mb-1">
            {contracts.length} Active
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
            <ShieldCheck size={11} /> Recurring Portfolio
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            AMC Portfolio Value
          </span>
          <span className="font-display text-3xl font-black text-black block mt-2 mb-1">
            {formatCurrency(totalAmcValue)}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-zinc-100 text-black border border-zinc-200">
            Annual Contract Revenue
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            OEM Warranties
          </span>
          <span className="font-display text-3xl font-black text-black block mt-2 mb-1">
            {warranties.length} Units
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-blue-50 text-blue-800 border border-blue-300">
            <Calendar size={11} /> Factory Coverage
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Renewals Due
          </span>
          <span className="font-display text-3xl font-black text-black block mt-2 mb-1">
            {expiringCount} Due
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-rose-50 text-rose-800 border border-rose-300">
            <ShieldAlert size={11} /> 90/30-Day Alert Window
          </span>
        </div>
      </div>

      {/* Expiry Alert Banner */}
      {expiringAlerts.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-950 font-semibold">
            <AlertTriangle size={16} className="text-amber-700 shrink-0" />
            <span>
              <strong>{expiringAlerts.length} AMC / Warranty record{expiringAlerts.length > 1 ? 's' : ''}</strong>{' '}
              expired or due within the 90-day renewal window. Review and schedule renewals promptly.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter('EXPIRING_SOON')}
            className="px-3 py-1 rounded-lg bg-black text-white text-[11px] font-bold cursor-pointer hover:bg-zinc-800"
          >
            Filter Expiring Soon
          </button>
        </div>
      )}

      {/* Tabs & Status Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="bg-white rounded-2xl border border-zinc-200 p-2 shadow-xs inline-flex items-center gap-1">
          <button
            onClick={() => setActiveTab('amc')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'amc' ? 'bg-black text-white font-black' : 'text-zinc-600 hover:text-black'
            }`}
          >
            AMC Contracts ({contracts.length})
          </button>
          <button
            onClick={() => setActiveTab('warranty')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'warranty' ? 'bg-black text-white font-black' : 'text-zinc-600 hover:text-black'
            }`}
          >
            OEM Warranties ({warranties.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'ALL', label: 'All Statuses' },
            { key: 'ACTIVE', label: 'Active' },
            { key: 'EXPIRING_SOON', label: 'Expiring ≤90d' },
            { key: 'EXPIRED', label: 'Expired' },
          ].map((pill) => (
            <button
              key={pill.key}
              type="button"
              onClick={() => setStatusFilter(pill.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                statusFilter === pill.key
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-zinc-700 border-zinc-200 hover:border-black hover:text-black'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredData}
        loading={loading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Filter by contract #, customer, or generator serial..."
        emptyTitle="No AMC or warranty records found"
        emptyDescription="Create an AMC contract or complete a generator handover to activate warranty."
      />

      {/* Create AMC Contract Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create AMC Contract"
        subtitle="Bind annual maintenance coverage to a commissioned generator"
        size="md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const gen = generators.find((g) => g._id === selectedGeneratorId);
            if (!gen) {
              toast.error('Please select a commissioned generator');
              return;
            }
            if (new Date(endDate) <= new Date(startDate)) {
              toast.error('End date must be strictly after start date');
              return;
            }
            setIsSubmitting(true);
            try {
              await amcWarrantyService.createContract({
                generator: gen._id,
                customer: gen.customer?._id || gen.customer,
                businessEdition: gen.businessEdition || activeEdition || 'CUMMINS',
                contractType,
                startDate,
                endDate,
                visitsPerYear: Number(visitsPerYear) || 4,
                partsIncluded: contractType === 'COMPREHENSIVE',
                labourIncluded: true,
                contractValue: Number(contractValue) || 0,
              });
              toast.success('AMC Contract created');
              setIsCreateOpen(false);
              fetchData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to create AMC contract');
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="label-base">Commissioned Generator</label>
            <Select
              value={selectedGeneratorId}
              onChange={(e) => setSelectedGeneratorId(e.target.value)}
              allowOther={false}
            >
              <option value="">Select generator...</option>
              {generators.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.serialNumber} — {g.modelName || g.kvaRating} ({g.customer?.companyName || 'Client'})
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-base">Contract Type</label>
              <Select value={contractType} onChange={(e) => setContractType(e.target.value)}>
                <option value="COMPREHENSIVE">Comprehensive (Parts + Labour)</option>
                <option value="NON_COMPREHENSIVE">Non-Comprehensive (Labour Only)</option>
              </Select>
            </div>
            <Input
              label="Visits / Year"
              type="number"
              min="1"
              max="12"
              value={visitsPerYear}
              onChange={(e) => setVisitsPerYear(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
          <Input
            label="Contract Value (INR)"
            type="number"
            min="0"
            value={contractValue}
            onChange={(e) => setContractValue(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Create AMC
            </Button>
          </div>
        </form>
      </Modal>

      {/* Register OEM Warranty Modal */}
      <Modal
        isOpen={isWarrantyOpen}
        onClose={() => setIsWarrantyOpen(false)}
        title="Register OEM Warranty"
        subtitle="Activate factory warranty tracking and coverage period for a generator unit"
        size="md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const gen = generators.find((g) => g._id === wtyGenId);
            if (!gen) {
              toast.error('Please select a generator');
              return;
            }
            const resolvedCustomerId = gen.customer?._id || gen.customer || wtyCustomerId;
            if (!resolvedCustomerId) {
              toast.error('Please select a customer');
              return;
            }
            if (new Date(wtyEndDate) <= new Date(wtyStartDate)) {
              toast.error('Warranty end date must be after start date');
              return;
            }
            setIsSubmitting(true);
            try {
              await amcWarrantyService.registerWarranty({
                generator: gen._id,
                customer: resolvedCustomerId,
                businessEdition: gen.businessEdition || activeEdition || 'CUMMINS',
                startDate: wtyStartDate,
                endDate: wtyEndDate,
                coverageScope: wtyScope.trim(),
                exclusions: wtyExclusions.trim(),
              });
              toast.success('OEM Warranty registered');
              setIsWarrantyOpen(false);
              setActiveTab('warranty');
              fetchData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to register warranty');
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="label-base">Generator Unit *</label>
            <Select value={wtyGenId} onChange={(e) => setWtyGenId(e.target.value)} allowOther={false} searchable>
              <option value="">Select generator...</option>
              {generators.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.serialNumber} — {g.model} ({g.customer?.companyName || 'Unassigned'})
                </option>
              ))}
            </Select>
          </div>
          {!generators.find((g) => g._id === wtyGenId)?.customer && (
            <div>
              <label className="label-base">Customer *</label>
              <Select value={wtyCustomerId} onChange={(e) => setWtyCustomerId(e.target.value)} allowOther={false} searchable>
                <option value="">Select customer...</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.companyName || `${c.firstName} ${c.lastName || ''}`.trim()}
                  </option>
                ))}
              </Select>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Start Date *" type="date" value={wtyStartDate} onChange={(e) => setWtyStartDate(e.target.value)} required />
            <Input label="End Date *" type="date" value={wtyEndDate} onChange={(e) => setWtyEndDate(e.target.value)} required />
          </div>
          <Input
            label="Coverage Scope"
            value={wtyScope}
            onChange={(e) => setWtyScope(e.target.value)}
            placeholder="e.g. Engine block, alternator & controller"
          />
          <Input
            label="Exclusions"
            value={wtyExclusions}
            onChange={(e) => setWtyExclusions(e.target.value)}
            placeholder="e.g. Consumables & unauthorized repairs"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsWarrantyOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Register Warranty
            </Button>
          </div>
        </form>
      </Modal>

      {/* View AMC / Warranty Detail Modal */}
      <Modal
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        title={selectedRecord?.contractNumber ? `AMC Contract · ${selectedRecord.contractNumber}` : `Warranty · ${selectedRecord?.warrantyNumber || ''}`}
        subtitle={
          selectedRecord?.customer?.companyName ||
          `${selectedRecord?.customer?.firstName || ''} ${selectedRecord?.customer?.lastName || ''}`.trim() ||
          'Coverage Record'
        }
        size="md"
      >
        {selectedRecord && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-zinc-50 border border-zinc-200">
              <div>
                <span className="text-zinc-500 block">Generator Serial & Model</span>
                <span className="font-mono font-bold text-black">
                  {selectedRecord.generator?.serialNumber || 'N/A'} {selectedRecord.generator?.model ? `· ${selectedRecord.generator.model}` : ''}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Status & Edition</span>
                <span className="font-mono font-bold text-black">
                  {(selectedRecord.status || 'ACTIVE').replace(/_/g, ' ')} · {EDITION_LABELS[selectedRecord.businessEdition] || selectedRecord.businessEdition}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Coverage Period</span>
                <span className="font-bold text-black">
                  {formatDate(selectedRecord.startDate)} → {formatDate(selectedRecord.endDate)}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">
                  {selectedRecord.contractNumber ? 'Contract Value & Visits/Yr' : 'Warranty Type'}
                </span>
                <span className="font-mono font-bold text-black">
                  {selectedRecord.contractNumber
                    ? `${formatCurrency(selectedRecord.contractValue || 0)} · ${selectedRecord.visitsPerYear || 4} visits/yr`
                    : (selectedRecord.warrantyType || 'OEM_STANDARD').replace(/_/g, ' ')}
                </span>
              </div>
            </div>
            {(selectedRecord.coverageDetails || selectedRecord.coverageScope) && (
              <div className="p-3.5 rounded-xl bg-white border border-zinc-200">
                <span className="text-[11px] font-bold uppercase text-zinc-500 block mb-1">Coverage Scope</span>
                <p className="text-zinc-800">{selectedRecord.coverageDetails || selectedRecord.coverageScope}</p>
              </div>
            )}
            {selectedRecord.exclusions && (
              <div className="p-3.5 rounded-xl bg-white border border-zinc-200">
                <span className="text-[11px] font-bold uppercase text-zinc-500 block mb-1">Exclusions</span>
                <p className="text-zinc-800">{selectedRecord.exclusions}</p>
              </div>
            )}
            <div className="flex justify-end pt-2 border-t border-zinc-100">
              <Button type="button" variant="secondary" onClick={() => setSelectedRecord(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Renew AMC Contract Modal */}
      <Modal
        isOpen={Boolean(renewTarget)}
        onClose={() => setRenewTarget(null)}
        title="Renew AMC Contract"
        subtitle={renewTarget?.contractNumber}
        size="sm"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!renewTarget?._id) return;
            const newStart = new Date(renewTarget.endDate || Date.now());
            const newEnd = new Date(newStart);
            newEnd.setFullYear(newEnd.getFullYear() + 1);
            setIsSubmitting(true);
            try {
              await amcWarrantyService.renewContract(renewTarget._id, {
                newStartDate: newStart.toISOString(),
                newEndDate: newEnd.toISOString(),
                newContractValue: Number(renewValue) || 0,
                notes: renewNotes,
              });
              toast.success('AMC Contract renewed for 1 year');
              setRenewTarget(null);
              fetchData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Renewal failed');
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <Input
            label="Renewal Value (INR)"
            type="number"
            min="0"
            value={renewValue}
            onChange={(e) => setRenewValue(e.target.value)}
            required
          />
          <Input
            label="Renewal Notes"
            value={renewNotes}
            onChange={(e) => setRenewNotes(e.target.value)}
            placeholder="Optional terms or discount notes"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setRenewTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Confirm 1-Year Renewal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AmcWarrantyModule;
