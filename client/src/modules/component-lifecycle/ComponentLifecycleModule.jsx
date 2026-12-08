import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Cpu, AlertTriangle, CheckCircle2, RefreshCw, Wrench, Repeat, Plus, Eye, ShieldAlert, Phone, MapPin, Mail } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import DataTable from '../../components/tables/DataTable';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import { formatDate } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';
import TactileGauges3D from '../../components/visuals/TactileGauges3D';
import componentService from '../../services/component.service';
import salesOrderService from '../../services/salesOrder.service';
import crmService from '../../services/crm.service';

export const ComponentLifecycleModule = () => {
  const activeEdition = useSelector(selectActiveEdition);
  const [activeTab, setActiveTab] = useState('registry');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [components, setComponents] = useState([]);
  const [dueAlerts, setDueAlerts] = useState([]);
  const [masters, setMasters] = useState([]);
  const [generators, setGenerators] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Register component modal
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [regMasterId, setRegMasterId] = useState('');
  const [regGenId, setRegGenId] = useState('');
  const [regCustId, setRegCustId] = useState('');
  const [regSerial, setRegSerial] = useState('');
  const [regPartNo, setRegPartNo] = useState('');
  const [regBrand, setRegBrand] = useState('');
  const [regInstallDate, setRegInstallDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [regIntervalDays, setRegIntervalDays] = useState('90');
  const [regLifecycleDays, setRegLifecycleDays] = useState('365');
  const [regNotes, setRegNotes] = useState('');

  // Detail modal
  const [detailComp, setDetailComp] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Action modal state ('service' | 'replace' | 'obsolete' | null)
  const [modalMode, setModalMode] = useState(null);
  const [selectedComp, setSelectedComp] = useState(null);
  const [actionDate, setActionDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [workOrReason, setWorkOrReason] = useState('');
  const [newSerial, setNewSerial] = useState('');
  const [obsoleteOutcome, setObsoleteOutcome] = useState('SERVICE_NOT_POSSIBLE');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (activeEdition) params.edition = activeEdition;
      const [compRes, dueRes, masRes, genRes, custRes] = await Promise.all([
        componentService.getInstalledComponents(params),
        componentService.getDueAlerts(params).catch(() => ({ data: [] })),
        componentService.getMasters().catch(() => ({ data: [] })),
        salesOrderService.getGenerators({ limit: 50 }).catch(() => ({ data: [] })),
        crmService.getCustomers({ limit: 50 }).catch(() => ({ data: [] })),
      ]);
      setComponents(compRes.data || []);
      setDueAlerts(dueRes.data || []);
      const masList = masRes.data || [];
      const genList = genRes.data || [];
      const custList = custRes.data || [];
      setMasters(masList);
      setGenerators(genList);
      setCustomers(custList);
      if (masList.length > 0 && !regMasterId) setRegMasterId(masList[0]._id);
      if (genList.length > 0 && !regGenId) setRegGenId(genList[0]._id);
      if (custList.length > 0 && !regCustId) setRegCustId(custList[0]._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load component lifecycles');
    } finally {
      setLoading(false);
    }
  }, [activeEdition]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const renderCustomerInfoCard = (comp) => {
    const cust = comp?.customer;
    const custName =
      cust?.companyName ||
      `${cust?.firstName || ''} ${cust?.lastName || ''}`.trim() ||
      comp?.customerName ||
      'Client Account';
    const contactPerson = cust?.companyName
      ? `${cust?.firstName || ''} ${cust?.lastName || ''}`.trim()
      : '';
    const addrParts = [
      cust?.address?.line1,
      cust?.address?.city,
      cust?.address?.state,
      cust?.address?.pincode,
    ].filter(Boolean);

    return (
      <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">
            Customer & Site Visit Details
          </span>
          {cust?.customerId && (
            <span className="font-mono text-[10px] font-bold text-zinc-500">{cust.customerId}</span>
          )}
        </div>
        <p className="font-bold text-black text-sm">
          {custName}
          {contactPerson ? <span className="text-xs font-medium text-zinc-600 ml-1.5">({contactPerson})</span> : null}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-zinc-700">
          {cust?.mobile && (
            <a href={`tel:${cust.mobile}`} className="inline-flex items-center gap-1 font-bold text-black hover:underline">
              <Phone size={11} /> {cust.mobile}
            </a>
          )}
          {cust?.email && (
            <span className="inline-flex items-center gap-1 text-zinc-600">
              <Mail size={11} /> {cust.email}
            </span>
          )}
        </div>
        {addrParts.length > 0 && (
          <p className="inline-flex items-start gap-1 text-zinc-600">
            <MapPin size={11} className="shrink-0 mt-0.5 text-zinc-500" />
            <span>{addrParts.join(', ')}</span>
          </p>
        )}
      </div>
    );
  };

  const openDetailModal = async (row) => {
    setDetailComp(row);
    if (!row?._id) return;
    setLoadingDetail(true);
    try {
      const res = await componentService.getInstalledComponent(row._id);
      if (res?.data) setDetailComp(res.data);
    } catch {
      // keep row fallback
    } finally {
      setLoadingDetail(false);
    }
  };

  const filteredData = components.filter((item) => {
    const name = item.componentMaster?.name || item.componentName || '';
    const serial = item.generator?.serialNumber || item.generatorSerial || '';
    const cust = item.customer?.companyName || item.customerName || '';
    const st = item.status || 'ACTIVE';
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'HEALTHY' && (st === 'ACTIVE' || st === 'HEALTHY')) ||
      (statusFilter === 'DUE' && (st === 'OVERDUE' || st === 'DUE_FOR_SERVICE' || st === 'DUE_FOR_REPLACEMENT')) ||
      (statusFilter === 'OBSOLETE' && (st === 'OBSOLETE' || st === 'REPLACED'));
    const matchesSearch =
      !search ||
      name.toLowerCase().includes(search.toLowerCase()) ||
      serial.toLowerCase().includes(search.toLowerCase()) ||
      cust.toLowerCase().includes(search.toLowerCase()) ||
      (item.serialNumber || '').toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const overdueCount = filteredData.filter((c) => c.status === 'OVERDUE' || c.status === 'DUE_FOR_SERVICE').length;
  const healthyCount = filteredData.filter((c) => c.status === 'ACTIVE' || c.status === 'HEALTHY').length;

  const columns = [
    {
      key: 'componentName',
      label: 'Installed Component',
      render: (val, row) => (
        <div>
          <p className="font-bold text-black">{row.componentMaster?.name || val || 'Component'}</p>
          <span className="font-mono text-2xs text-zinc-500">
            Batch/Serial: {row.serialNumber || row.batchNumber || 'N/A'}
          </span>
        </div>
      ),
    },
    {
      key: 'generator',
      label: 'Host Generator & Client',
      render: (val, row) => {
        const cust = row.customer;
        const custName = cust?.companyName || `${cust?.firstName || ''} ${cust?.lastName || ''}`.trim() || row.customerName || 'Client';
        return (
          <div className="space-y-0.5">
            <p className="font-mono font-bold text-black">{val?.serialNumber || row.generatorSerial || 'N/A'}</p>
            <span className="text-2xs font-medium text-zinc-700 block">{custName}</span>
            {(cust?.mobile || cust?.address?.city) && (
              <div className="flex flex-wrap items-center gap-2 text-[10px] text-zinc-500">
                {cust?.mobile && (
                  <a href={`tel:${cust.mobile}`} className="inline-flex items-center gap-0.5 font-semibold text-black hover:underline">
                    <Phone size={9} /> {cust.mobile}
                  </a>
                )}
                {cust?.address?.city && <span>· {cust.address.city}</span>}
              </div>
            )}
          </div>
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
          {EDITION_LABELS[val] || val || 'CUMMINS'}
        </span>
      ),
    },
    {
      key: 'nextServiceDueDate',
      label: 'Next Due Date / Hours',
      render: (val, row) => (
        <div className="text-xs">
          <span className="font-bold text-black block">{val ? formatDate(val) : 'Calendar N/A'}</span>
          {row.nextServiceDueHours > 0 && (
            <span className="font-mono text-2xs text-zinc-500">Due @ {row.nextServiceDueHours} hrs</span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Lifecycle Status',
      render: (val) => {
        const isOverdue = val === 'OVERDUE' || val === 'DUE_FOR_SERVICE';
        return (
          <span
            className={`px-2 py-0.5 rounded text-2xs font-mono font-bold uppercase border ${
              isOverdue
                ? 'bg-rose-50 text-rose-800 border-rose-300'
                : 'bg-emerald-50 text-emerald-800 border-emerald-300'
            }`}
          >
            {(val || 'ACTIVE').replace(/_/g, ' ')}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => openDetailModal(row)}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-black hover:bg-zinc-100 transition-colors cursor-pointer"
            title="View Lifecycle & History"
          >
            <Eye size={13} />
          </button>
          <button
            onClick={() => {
              setSelectedComp(row);
              setModalMode('service');
              setWorkOrReason('');
              setNotes('');
              setActionDate(new Date().toISOString().split('T')[0]);
            }}
            className="px-2 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 hover:bg-black hover:text-white text-black transition-colors cursor-pointer inline-flex items-center gap-1"
            title="Log Component Service"
          >
            <Wrench size={11} /> Service
          </button>
          <button
            onClick={() => {
              setSelectedComp(row);
              setModalMode('replace');
              setWorkOrReason('');
              setNewSerial('');
              setNotes('');
              setActionDate(new Date().toISOString().split('T')[0]);
            }}
            className="px-2 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 hover:bg-black hover:text-white text-black transition-colors cursor-pointer inline-flex items-center gap-1"
            title="Log Component Replacement"
          >
            <Repeat size={11} /> Replace
          </button>
          <button
            onClick={() => {
              setSelectedComp(row);
              setModalMode('obsolete');
              setObsoleteOutcome('SERVICE_NOT_POSSIBLE');
              setWorkOrReason('');
              setNotes('');
            }}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
            title="Condition / Serviceability Update"
          >
            <ShieldAlert size={13} />
          </button>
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
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            COMPONENT LIFECYCLE TRACKER
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight">
            Parts & Oil Change Tracker
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            See which generator filters, engine oils, belts, and batteries are due for servicing or replacement.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-center">
          <button
            onClick={fetchData}
            className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 cursor-pointer"
            title="Refresh Components"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setIsRegisterOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-black font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <Plus size={14} />
            <span>Register Component</span>
          </button>
        </div>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-zinc-50 rounded-2xl border border-zinc-200 px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-zinc-600 font-medium">
        <span className="px-2 py-0.5 rounded-md bg-black text-white font-bold text-[11px]">HOW IT WORKS</span>
        <span>1. Check parts marked Due / Overdue</span>
        <span className="text-zinc-400">→</span>
        <span>2. Click "Service" after cleaning/checkup</span>
        <span className="text-zinc-400">→</span>
        <span>3. Click "Replace" when fitting a new part</span>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Tracked Components
          </span>
          <span className="font-display text-3xl font-black text-black block mt-2 mb-1">
            {filteredData.length} Parts
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-zinc-100 text-black border border-zinc-200">
            <Cpu size={11} /> Installed Across Fleet
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Healthy Components
          </span>
          <span className="font-display text-3xl font-black text-black block mt-2 mb-1">
            {healthyCount} Healthy
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
            <CheckCircle2 size={11} /> Within Safe Interval
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            Due / Overdue Queue
          </span>
          <span className="font-display text-3xl font-black text-black block mt-2 mb-1">
            {overdueCount} Due
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-rose-50 text-rose-800 border border-rose-300">
            <AlertTriangle size={11} /> Action Required
          </span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs hover:-translate-y-0.5 hover:shadow-card-hover hover:border-[#1E1E1E] transition-all duration-150">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 block">
            7-Day Alert Window
          </span>
          <span className="font-display text-3xl font-black text-black block mt-2 mb-1">
            {dueAlerts.length} Alerts
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-300">
            Proactive PM Trigger
          </span>
        </div>
      </div>

      {/* Expiry / Due Alert Banner */}
      {(dueAlerts.length > 0 || overdueCount > 0) && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-950 font-semibold">
            <AlertTriangle size={16} className="text-amber-700 shrink-0" />
            <span>
              <strong>{dueAlerts.length || overdueCount} component(s)</strong> are due for preventive service or lifecycle replacement.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveTab('registry');
              setStatusFilter('DUE');
            }}
            className="px-3 py-1 rounded-lg bg-black text-white text-[11px] font-bold cursor-pointer hover:bg-zinc-800"
          >
            View Due Queue
          </button>
        </div>
      )}

      {/* Tabs & Status Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="bg-white rounded-2xl border border-zinc-200 p-2 shadow-xs inline-flex items-center gap-1">
          <button
            onClick={() => setActiveTab('registry')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'registry' ? 'bg-black text-white font-black' : 'text-zinc-600 hover:text-black'
            }`}
          >
            Installed Component Registry ({filteredData.length})
          </button>
          <button
            onClick={() => setActiveTab('gauges')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'gauges' ? 'bg-black text-white font-black' : 'text-zinc-600 hover:text-black'
            }`}
          >
            Tactile Hour-Meter & Wear Gauges
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'ALL', label: 'All' },
            { key: 'HEALTHY', label: 'Healthy' },
            { key: 'DUE', label: 'Due / Overdue' },
            { key: 'OBSOLETE', label: 'Obsolete / Replaced' },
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

      {activeTab === 'gauges' && <TactileGauges3D components={filteredData} />}

      {activeTab === 'registry' && (
        <DataTable
          columns={columns}
          data={filteredData}
          loading={loading}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Filter by component, generator serial, or customer..."
          emptyTitle="No installed components tracked"
          emptyDescription="Components are automatically seeded when a generator handover is confirmed."
        />
      )}

      {/* Service / Replace / Condition Modal */}
      <Modal
        isOpen={Boolean(modalMode && selectedComp)}
        onClose={() => setModalMode(null)}
        title={
          modalMode === 'replace'
            ? 'Log Component Replacement'
            : modalMode === 'obsolete'
            ? 'Condition & Serviceability Validation'
            : 'Log Component Service'
        }
        subtitle={`${selectedComp?.componentMaster?.name || selectedComp?.componentName || 'Component'} • ${
          selectedComp?.generator?.serialNumber || selectedComp?.generatorSerial || ''
        }`}
        size="md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!selectedComp?._id) return;
            setIsSubmitting(true);
            try {
              if (modalMode === 'service') {
                await componentService.serviceComponent(selectedComp._id, {
                  serviceDate: actionDate,
                  workDone: workOrReason,
                  notes,
                });
                toast.success('Component service logged successfully');
              } else if (modalMode === 'replace') {
                await componentService.replaceComponent(selectedComp._id, {
                  replacementDate: actionDate,
                  newSerialNumber: newSerial || undefined,
                  reason: workOrReason,
                  notes,
                });
                toast.success('Component replacement logged successfully');
              } else {
                await componentService.markObsolete(selectedComp._id, {
                  outcome: obsoleteOutcome,
                  recommendation: workOrReason,
                  notes,
                });
                toast.success('Component serviceability & condition updated');
              }
              setModalMode(null);
              fetchData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to save component update');
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          {renderCustomerInfoCard(selectedComp)}
          {modalMode === 'obsolete' ? (
            <div>
              <label className="label-base">Serviceability Outcome *</label>
              <Select value={obsoleteOutcome} onChange={(e) => setObsoleteOutcome(e.target.value)} allowOther={false}>
                <option value="SERVICE_POSSIBLE">Service Possible (Repairable)</option>
                <option value="SERVICE_LIMITED">Service Limited (Monitor Closely)</option>
                <option value="SERVICE_NOT_POSSIBLE">Service Not Possible (Obsolete / Replace)</option>
              </Select>
            </div>
          ) : (
            <Input
              label={modalMode === 'replace' ? 'Replacement Date' : 'Service Date'}
              type="date"
              value={actionDate}
              onChange={(e) => setActionDate(e.target.value)}
              required
            />
          )}
          {modalMode === 'replace' && (
            <Input
              label="New Serial / Batch Number"
              value={newSerial}
              onChange={(e) => setNewSerial(e.target.value)}
              placeholder="Optional new serial or batch code"
            />
          )}
          <Input
            label={
              modalMode === 'replace'
                ? 'Replacement Reason'
                : modalMode === 'obsolete'
                ? 'Recommendation'
                : 'Work Performed'
            }
            value={workOrReason}
            onChange={(e) => setWorkOrReason(e.target.value)}
            placeholder={
              modalMode === 'replace'
                ? 'e.g. End of 500-hr service life'
                : modalMode === 'obsolete'
                ? 'e.g. Replace with OEM Fleetguard kit'
                : 'e.g. Cleaned & pressure-tested filter element'
            }
            required={modalMode !== 'obsolete'}
          />
          <Input
            label="Technician Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional inspection notes"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {modalMode === 'replace'
                ? 'Confirm Replacement'
                : modalMode === 'obsolete'
                ? 'Save Condition'
                : 'Save Service Log'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Register / Install Component Modal */}
      <Modal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        title="Register Installed Component"
        subtitle="Map a tracked part or consumable to a generator with service and expiry intervals"
        size="lg"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!regMasterId || !regGenId || !regCustId) {
              toast.error('Please select component type, generator, and customer');
              return;
            }
            if (Number(regIntervalDays) <= 0 || Number(regLifecycleDays) <= 0) {
              toast.error('Service interval and lifecycle days must be positive');
              return;
            }
            const gen = generators.find((g) => g._id === regGenId);
            setIsSubmitting(true);
            try {
              await componentService.installComponent({
                componentMaster: regMasterId,
                generator: regGenId,
                customer: gen?.customer?._id || gen?.customer || regCustId,
                businessEdition: gen?.businessEdition || activeEdition || 'CUMMINS',
                serialNumber: regSerial.trim(),
                partNumber: regPartNo.trim(),
                brand: regBrand.trim(),
                installationDate: regInstallDate,
                serviceIntervalDays: Number(regIntervalDays),
                lifecycleDays: Number(regLifecycleDays),
                notes: regNotes.trim(),
              });
              toast.success('Component registered & lifecycle tracking started');
              setIsRegisterOpen(false);
              setRegSerial('');
              setRegPartNo('');
              setRegBrand('');
              setRegNotes('');
              fetchData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to register component');
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-base">Component Master *</label>
              <Select value={regMasterId} onChange={(e) => setRegMasterId(e.target.value)} allowOther={false} searchable>
                {masters.length === 0 && <option value="">No component masters</option>}
                {masters.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} ({m.category || 'PART'})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="label-base">Host Generator *</label>
              <Select value={regGenId} onChange={(e) => setRegGenId(e.target.value)} allowOther={false} searchable>
                {generators.length === 0 && <option value="">No generators</option>}
                {generators.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.serialNumber} — {g.model}
                  </option>
                ))}
              </Select>
            </div>
            {!generators.find((g) => g._id === regGenId)?.customer && (
              <div>
                <label className="label-base">Customer *</label>
                <Select value={regCustId} onChange={(e) => setRegCustId(e.target.value)} allowOther={false} searchable>
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.companyName || `${c.firstName || ''} ${c.lastName || ''}`.trim()}
                    </option>
                  ))}
                </Select>
              </div>
            )}
            <Input
              label="Serial / Batch Number"
              value={regSerial}
              onChange={(e) => setRegSerial(e.target.value)}
              placeholder="e.g. FLT-2026-091"
            />
            <Input
              label="Part Number"
              value={regPartNo}
              onChange={(e) => setRegPartNo(e.target.value)}
              placeholder="e.g. LF9009"
            />
            <Input
              label="Brand / OEM"
              value={regBrand}
              onChange={(e) => setRegBrand(e.target.value)}
              placeholder="e.g. Fleetguard / Cummins"
            />
            <Input
              label="Installation Date *"
              type="date"
              value={regInstallDate}
              onChange={(e) => setRegInstallDate(e.target.value)}
              required
            />
            <Input
              label="Service Interval (Days) *"
              type="number"
              min="1"
              value={regIntervalDays}
              onChange={(e) => setRegIntervalDays(e.target.value)}
              required
            />
            <Input
              label="Lifecycle Expiry (Days) *"
              type="number"
              min="1"
              value={regLifecycleDays}
              onChange={(e) => setRegLifecycleDays(e.target.value)}
              required
            />
          </div>
          <Input
            label="Registration Notes"
            value={regNotes}
            onChange={(e) => setRegNotes(e.target.value)}
            placeholder="Optional installation or warranty notes"
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
            <Button type="button" variant="secondary" onClick={() => setIsRegisterOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Register Component
            </Button>
          </div>
        </form>
      </Modal>

      {/* Component Lifecycle Detail & History Modal */}
      <Modal
        isOpen={Boolean(detailComp)}
        onClose={() => setDetailComp(null)}
        title={detailComp?.componentMaster?.name || detailComp?.componentName || 'Component Lifecycle'}
        subtitle={`Serial: ${detailComp?.serialNumber || 'N/A'} · Generator: ${detailComp?.generator?.serialNumber || 'N/A'}`}
        size="lg"
      >
        {detailComp && (
          <div className="space-y-4 text-xs">
            {renderCustomerInfoCard(detailComp)}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-zinc-50 border border-zinc-200">
              <div>
                <span className="text-zinc-500 block">Installation Date</span>
                <span className="font-bold text-black">{formatDate(detailComp.installationDate || detailComp.createdAt)}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Status & Edition</span>
                <span className="font-mono font-bold text-black">
                  {(detailComp.status || 'ACTIVE').replace(/_/g, ' ')} · {EDITION_LABELS[detailComp.businessEdition] || detailComp.businessEdition}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Next Service Due</span>
                <span className="font-bold text-black">
                  {detailComp.nextServiceDueDate ? formatDate(detailComp.nextServiceDueDate) : 'N/A'}
                  {detailComp.serviceIntervalDays ? ` (Every ${detailComp.serviceIntervalDays}d)` : ''}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Lifecycle Expiry Date</span>
                <span className="font-bold text-black">
                  {detailComp.expectedExpiryDate ? formatDate(detailComp.expectedExpiryDate) : `${detailComp.lifecycleDays || 365} days`}
                </span>
              </div>
            </div>
            {loadingDetail && <div className="text-[11px] font-mono text-zinc-500">Loading service & replacement history...</div>}
            {Array.isArray(detailComp.serviceLogs) && detailComp.serviceLogs.length > 0 && (
              <div className="p-3.5 rounded-xl bg-white border border-zinc-200 space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-zinc-500 block">Service History</span>
                {detailComp.serviceLogs.map((log, i) => (
                  <div key={log._id || i} className="flex justify-between gap-2 py-1 border-b border-zinc-100 last:border-0">
                    <span className="font-medium text-black">{log.workDone || log.notes || 'Serviced'}</span>
                    <span className="font-mono text-zinc-400">{formatDate(log.serviceDate || log.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
            {Array.isArray(detailComp.replacementLogs) && detailComp.replacementLogs.length > 0 && (
              <div className="p-3.5 rounded-xl bg-white border border-zinc-200 space-y-1.5">
                <span className="text-[11px] font-bold uppercase text-zinc-500 block">Replacement History</span>
                {detailComp.replacementLogs.map((log, i) => (
                  <div key={log._id || i} className="flex justify-between gap-2 py-1 border-b border-zinc-100 last:border-0">
                    <span className="font-medium text-black">{log.reason || 'Replaced'} {log.newSerialNumber ? `(New: ${log.newSerialNumber})` : ''}</span>
                    <span className="font-mono text-zinc-400">{formatDate(log.replacementDate || log.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end pt-2 border-t border-zinc-100">
              <Button type="button" variant="secondary" onClick={() => setDetailComp(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ComponentLifecycleModule;
