import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Plus,
  UserCheck,
  CheckCircle2,
  Clock,
  Eye,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectActiveEdition } from '../../store/slices/editionSlice';
import DataTable from '../../components/tables/DataTable';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { formatDate } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';
import serviceApi from '../../services/service.service';
import crmService from '../../services/crm.service';
import salesOrderService from '../../services/salesOrder.service';
import { adminService } from '../../services/admin.service';

export const ServiceModule = () => {
  const activeEdition = useSelector(selectActiveEdition);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [generators, setGenerators] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignedTechId, setAssignedTechId] = useState('');
  const [assignDate, setAssignDate] = useState('2026-12-05');
  const [assignNotes, setAssignNotes] = useState('');
  const [statusTarget, setStatusTarget] = useState(null);
  const [nextStatus, setNextStatus] = useState('IN_PROGRESS');
  const [statusNotes, setStatusNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [workPerformed, setWorkPerformed] = useState('');
  const [runningHours, setRunningHours] = useState('');
  const [labourCharges, setLabourCharges] = useState('0');
  const [fieldMode, setFieldMode] = useState(false);

  // Create Ticket Form State
  const [isNewClient, setIsNewClient] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newAddressLine, setNewAddressLine] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('Tamil Nadu');
  const [newPincode, setNewPincode] = useState('');

  const [generatorId, setGeneratorId] = useState('');
  const [businessEdition, setBusinessEdition] = useState(activeEdition || 'CUMMINS');
  const [serviceType, setServiceType] = useState('PREVENTIVE');
  const [priority, setPriority] = useState('HIGH');
  const [scheduledDate, setScheduledDate] = useState('2026-12-05');
  const [reportedIssue, setReportedIssue] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 50 };
      if (activeEdition) params.edition = activeEdition;
      const [svcRes, custRes, genRes, techRes] = await Promise.all([
        serviceApi.getRequests(params),
        crmService.getCustomers({ limit: 50 }).catch(() => ({ data: [] })),
        salesOrderService.getGenerators({ limit: 50 }).catch(() => ({ data: [] })),
        adminService.getUsers({ limit: 50 }).catch(() => ({ data: [] })),
      ]);
      setTickets(svcRes.data || []);
      const custs = custRes.data || [];
      const gens = genRes.data || [];
      const techs = techRes.data || [];
      setCustomers(custs);
      setGenerators(gens);
      setTechnicians(techs);
      if (custs.length > 0 && !customerId) setCustomerId(custs[0]._id);
      if (gens.length > 0 && !generatorId) setGeneratorId(gens[0]._id);
      if (techs.length > 0 && !assignedTechId) setAssignedTechId(techs[0]._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load service tickets');
    } finally {
      setLoading(false);
    }
  }, [activeEdition]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredData = tickets.filter((item) => {
    const custName = item.customer?.companyName || item.customer?.firstName || item.customerName || '';
    const serial = item.generator?.serialNumber || item.equipmentSerial || '';
    const ticketNo = item.serviceNumber || item.ticketNumber || '';
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const matchesSearch =
      !search ||
      custName.toLowerCase().includes(search.toLowerCase()) ||
      serial.toLowerCase().includes(search.toLowerCase()) ||
      ticketNo.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const openTicketDetail = async (row) => {
    setSelectedTicket(row);
    setDiagnosis('');
    setWorkPerformed('');
    setRunningHours('');
    setLabourCharges('0');
    if (!row?._id) return;
    setLoadingDetail(true);
    try {
      const res = await serviceApi.getRequest(row._id);
      if (res?.data) setSelectedTicket(res.data);
    } catch {
      // keep row fallback
    } finally {
      setLoadingDetail(false);
    }
  };

  const activeWorkorders = filteredData.filter((t) => t.status !== 'CLOSED' && t.status !== 'CANCELLED').length;
  const inProgressCount = filteredData.filter((s) => s.status === 'IN_PROGRESS').length;

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!generatorId) {
      toast.error('Please select a Generator / Equipment unit');
      return;
    }
    setSubmitting(true);
    try {
      let resolvedCustomerId = customerId;
      let visitAddressNote = '';

      if (isNewClient) {
        if (!newCompany.trim() || !newMobile.trim() || !newAddressLine.trim() || !newCity.trim()) {
          toast.error('Please fill in Client Name, Mobile, Street Address, and City');
          setSubmitting(false);
          return;
        }
        const parts = (newContact.trim() || newCompany.trim()).split(' ');
        const custRes = await crmService.createCustomer({
          firstName: parts[0] || 'Client',
          lastName: parts.slice(1).join(' ') || 'Contact',
          companyName: newCompany.trim(),
          mobile: newMobile.trim(),
          customerType: 'COMMERCIAL',
          businessEditions: [businessEdition],
          address: {
            line1: newAddressLine.trim(),
            city: newCity.trim(),
            state: newState.trim() || 'Tamil Nadu',
            pincode: newPincode.trim(),
          },
        });
        resolvedCustomerId = custRes.data?._id;
        visitAddressNote = ` | Visit Address: ${newAddressLine.trim()}, ${newCity.trim()} ${newPincode.trim()}`;
      }

      if (!resolvedCustomerId) {
        toast.error('Customer is required');
        setSubmitting(false);
        return;
      }

      await serviceApi.createRequest({
        customer: resolvedCustomerId,
        generator: generatorId,
        businessEdition,
        serviceType,
        priority,
        scheduledDate: scheduledDate ? new Date(scheduledDate).toISOString() : undefined,
        reportedIssue: (reportedIssue.trim() || 'Scheduled preventive maintenance inspection.') + visitAddressNote,
      });
      toast.success('Service ticket created with client visit address');
      setModalOpen(false);
      setIsNewClient(false);
      setNewCompany('');
      setNewContact('');
      setNewMobile('');
      setNewAddressLine('');
      setNewCity('');
      setNewPincode('');
      setReportedIssue('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create service ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'serviceNumber',
      label: 'Ticket #',
      sortable: true,
      render: (val, row) => (
        <div>
          <span className="font-mono font-bold text-black block">{val || row.ticketNumber || 'SVC'}</span>
          <span className="text-2xs text-zinc-400 font-medium">{formatDate(row.scheduledDate || row.createdAt)}</span>
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Customer & Serial',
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
      key: 'serviceType',
      label: 'Service Category',
      render: (val) => (
        <span className="text-xs text-black font-semibold">
          {(val || 'SERVICE').replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'coverageStatus',
      label: 'Coverage Verification',
      render: (val, row) => {
        const cov = val || row.coverage || 'NOT_COVERED';
        const isCovered = cov.includes('COVERED') && !cov.includes('NOT');
        return (
          <span
            className={`px-2 py-0.5 rounded text-2xs font-mono font-bold uppercase border ${
              isCovered
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-amber-50 text-amber-800 border-amber-300'
            }`}
          >
            {cov.replace(/_/g, ' ')}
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
      key: 'status',
      label: 'Status',
      render: (val) => {
        const isLive = val === 'IN_PROGRESS';
        return (
          <span
            className={`px-2 py-0.5 rounded text-2xs font-mono font-bold uppercase border ${
              isLive
                ? 'bg-blue-50 text-blue-800 border-blue-300 animate-pulse'
                : 'bg-zinc-100 text-black border-zinc-200'
            }`}
          >
            {(val || 'NEW').replace(/_/g, ' ')}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Action',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setStatusTarget(row);
              setNextStatus(row.status || 'IN_PROGRESS');
              setStatusNotes('');
            }}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-black text-white hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
            title="Update Service Status"
          >
            Update Status
          </button>
          <button
            onClick={() => {
              setAssignTarget(row);
              setAssignedTechId(row.assignedTechnician?._id || row.assignedTechnician || technicians[0]?._id || '');
              setAssignDate(row.scheduledDate ? String(row.scheduledDate).slice(0, 10) : '2026-12-05');
              setAssignNotes('');
            }}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 text-black hover:bg-zinc-200 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
            title="Assign Technician"
          >
            <UserCheck size={11} /> Assign
          </button>
          <button
            onClick={() => openTicketDetail(row)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-100 text-black hover:bg-zinc-200 transition-colors cursor-pointer inline-flex items-center gap-1"
            title="View & Update Service Ticket"
          >
            <Eye size={12} /> View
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
              SERVICE DISPATCH
            </span>
            <span className="text-xs text-[#71717A] font-medium">
              Field Workorders: <strong className="text-[#18181B] font-bold">{filteredData.length} Logged</strong>
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight leading-tight">
            Repair & Service Visits
          </h1>

          <p className="text-xs text-[#71717A] mt-1 max-w-2xl leading-relaxed">
            Book technician visits, check if a generator is covered under free AMC or Warranty, and track repair completion.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setFieldMode((open) => !open)}
            className={`px-4 py-2.5 rounded-full border text-xs font-semibold cursor-pointer ${
              fieldMode
                ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                : 'bg-[#F2F3F5] text-[#18181B] border-[#E8E9EC]'
            }`}
          >
            {fieldMode ? 'Desk view' : 'Field board'}
          </button>
          <button
            onClick={fetchData}
            className="p-2.5 rounded-full bg-[#F2F3F5] hover:bg-[#E8E9EC] text-[#18181B] border border-[#E8E9EC] cursor-pointer transition-colors"
            title="Refresh Service Tickets"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus size={15} />
            <span>Book a Repair / Service</span>
          </button>
        </div>
      </div>

      {/* Simple How It Works Bar */}
      <div className="bg-white rounded-2xl border border-[#E8E9EC] px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-[#71717A] font-medium">
        <span className="px-2.5 py-0.5 rounded-full bg-[#1E1E1E] text-white font-bold text-[10px]">FLOW</span>
        <span>1. Click "Book a Repair / Service"</span>
        <span className="text-[#E8E9EC]">→</span>
        <span>2. System auto-checks Free Warranty / AMC</span>
        <span className="text-[#E8E9EC]">→</span>
        <span>3. Assign Technician & Complete Visit</span>
      </div>

      {fieldMode && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredData.filter((job) => !['COMPLETED', 'CANCELLED', 'CLOSED'].includes(job.status)).length === 0 && (
            <div className="md:col-span-2 rounded-2xl border border-[#E8E9EC] bg-white px-4 py-8 text-center text-sm text-[#71717A]">
              No open visits. New bookings appear here for the technician.
            </div>
          )}
          {filteredData
            .filter((job) => !['COMPLETED', 'CANCELLED', 'CLOSED'].includes(job.status))
            .map((job) => (
              <button
                key={job._id}
                type="button"
                onClick={() => openTicketDetail(job)}
                className="text-left rounded-2xl border border-[#E8E9EC] bg-white p-4 hover:border-[#1E1E1E] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold">{job.serviceNumber}</span>
                  <span className="text-[11px] font-bold uppercase">{(job.status || 'NEW').replace(/_/g, ' ')}</span>
                </div>
                <p className="mt-2 font-semibold text-[#18181B]">
                  {job.customer?.companyName || job.customer?.firstName || 'Customer'}
                </p>
                <p className="text-xs text-[#71717A] mt-1">
                  {job.generator?.serialNumber || job.generator?.model || 'Equipment'} · {job.serviceType?.replace(/_/g, ' ')}
                </p>
                <p className="text-xs text-[#18181B] mt-3 font-semibold">Open visit and record the hour meter</p>
              </button>
            ))}
        </div>
      )}

      {/* 2. 4 EXECUTIVE METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl p-5 bg-gradient-to-br from-[#F25C38] to-[#FA8566] text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <span className="text-[11px] font-bold uppercase tracking-wider text-white/90 block">
            Active Workorders
          </span>
          <span className="font-display text-3xl font-extrabold tracking-tight tabular-nums block mt-2 mb-1.5">
            {activeWorkorders} Open
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 text-white">
            <Clock size={11} /> Live SLA Tracking
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
            Coverage Verification
          </span>
          <span className="font-display text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums block mt-2 mb-1.5">
            Auto-Checked
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#22C55E]/10 text-[#15803D]">
            <ShieldCheck size={11} /> AMC & Warranty Guard
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
            In Progress On-Site
          </span>
          <span className="font-display text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums block mt-2 mb-1.5">
            {inProgressCount} Dispatched
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F2F3F5] text-[#18181B]">
            <UserCheck size={11} /> South India Field Ops
          </span>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs hover:border-[#1E1E1E] hover:-translate-y-0.5 transition-all">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] block">
            Total Service Records
          </span>
          <span className="font-display text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums block mt-2 mb-1.5">
            {filteredData.length} Tickets
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#22C55E]/10 text-[#15803D]">
            <CheckCircle2 size={11} /> MongoDB Persisted
          </span>
        </div>
      </div>

      {/* 3. STATUS FILTER PILLS & TABLE REGISTRY */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'ALL', label: 'All Tickets' },
          { key: 'NEW', label: 'New' },
          { key: 'ASSIGNED', label: 'Assigned' },
          { key: 'SCHEDULED', label: 'Scheduled' },
          { key: 'IN_PROGRESS', label: 'In Progress' },
          { key: 'WAITING_FOR_PARTS', label: 'Waiting for Parts' },
          { key: 'COMPLETED', label: 'Completed' },
        ].map((pill) => {
          const count = pill.key === 'ALL' ? tickets.length : tickets.filter((t) => t.status === pill.key).length;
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
        searchPlaceholder="Filter service tickets by serial #, ticket #, or customer..."
        emptyTitle="No active service tickets"
        emptyDescription="Register a service request to dispatch a technician."
      />

      {/* Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Register Field Service Ticket"
        subtitle="Dispatch an authorized field engineer for preventative B-checks or emergency breakdown repairs."
        size="lg"
      >
        <form onSubmit={handleCreateTicket} className="space-y-4">
          {/* Client Mode Toggle */}
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50 border border-zinc-200">
            <span className="text-xs font-bold text-black">Client Details & Visit Address</span>
            <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-zinc-200">
              <button
                type="button"
                onClick={() => setIsNewClient(false)}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-all ${
                  !isNewClient ? 'bg-black text-white' : 'text-zinc-600'
                }`}
              >
                Existing Client
              </button>
              <button
                type="button"
                onClick={() => setIsNewClient(true)}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-all ${
                  isNewClient ? 'bg-black text-white' : 'text-zinc-600'
                }`}
              >
                + New Client & Address
              </button>
            </div>
          </div>

          {!isNewClient ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label-base">Customer *</label>
                <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)} allowOther={false} searchable>
                  {customers.length === 0 && <option value="">No customers found</option>}
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.companyName || `${c.firstName} ${c.lastName || ''}`} ({c.address?.city || 'TN'})
                    </option>
                  ))}
                </Select>
                {(() => {
                  const sel = customers.find((c) => c._id === customerId);
                  if (!sel) return null;
                  return (
                    <p className="text-[11px] text-zinc-600 mt-1.5 bg-zinc-50 px-2.5 py-1.5 rounded-lg border border-zinc-200">
                      <strong className="text-black">Visit Address:</strong>{' '}
                      {[sel.address?.line1, sel.address?.city, sel.address?.state, sel.address?.pincode]
                        .filter(Boolean)
                        .join(', ') || 'Address not on file'}{' '}
                      · <strong className="text-black">{sel.mobile}</strong>
                    </p>
                  );
                })()}
              </div>
              <div>
                <label className="label-base">Equipment Unit / Serial # *</label>
                <Select value={generatorId} onChange={(e) => setGeneratorId(e.target.value)} allowOther={false} searchable>
                  {generators.length === 0 && <option value="">No generators found</option>}
                  {generators.map((g) => (
                    <option key={g._id} value={g._id}>
                      {g.serialNumber} – {g.model}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="label-base">Company / Client Name *</label>
                  <Input
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. Sri Balaji Spinning Mills"
                    required
                  />
                </div>
                <div>
                  <label className="label-base">Contact Person</label>
                  <Input
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                  />
                </div>
                <div>
                  <label className="label-base">Mobile Phone *</label>
                  <Input
                    value={newMobile}
                    onChange={(e) => setNewMobile(e.target.value)}
                    placeholder="+91 98401 12345"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label className="label-base">Site / Visit Address *</label>
                  <Input
                    value={newAddressLine}
                    onChange={(e) => setNewAddressLine(e.target.value)}
                    placeholder="Plot 42, SIDCO Industrial Estate"
                    required
                  />
                </div>
                <div>
                  <label className="label-base">City *</label>
                  <Input
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="Coimbatore"
                    required
                  />
                </div>
                <div>
                  <label className="label-base">Pincode</label>
                  <Input
                    value={newPincode}
                    onChange={(e) => setNewPincode(e.target.value)}
                    placeholder="641021"
                  />
                </div>
              </div>
              <div>
                <label className="label-base">Equipment Unit / Serial # *</label>
                <Select value={generatorId} onChange={(e) => setGeneratorId(e.target.value)} allowOther={false} searchable>
                  {generators.length === 0 && <option value="">No generators found</option>}
                  {generators.map((g) => (
                    <option key={g._id} value={g._id}>
                      {g.serialNumber} – {g.model}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label-base">Business Edition</label>
              <Select value={businessEdition} onChange={(e) => setBusinessEdition(e.target.value)} allowOther={false}>
                <option value="CUMMINS">Cummins</option>
                <option value="HONDA">Honda</option>
                <option value="SOLAR">Solar</option>
              </Select>
            </div>
            <div>
              <label className="label-base">Service Classification</label>
              <Select value={serviceType} onChange={(e) => setServiceType(e.target.value)} allowOther={false}>
                <option value="PREVENTIVE">Preventive Maintenance (PM)</option>
                <option value="BREAKDOWN">Breakdown Ticket</option>
                <option value="AMC_VISIT">Scheduled AMC Visit</option>
                <option value="WARRANTY_CLAIM">Warranty Claim Visit</option>
                <option value="PAID">Paid Maintenance</option>
              </Select>
            </div>
            <div>
              <label className="label-base">Scheduled Visit Date</label>
              <Input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} required />
            </div>
          </div>

          <div>
            <label className="label-base">Reported Complaint / Scope of Work *</label>
            <textarea
              rows={3}
              value={reportedIssue}
              onChange={(e) => setReportedIssue(e.target.value)}
              className="w-full p-3 rounded-xl border border-zinc-200 bg-white text-xs text-black leading-relaxed font-medium focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black"
              placeholder="e.g. Scheduled 250-hour B-Check servicing, replace lube oil, change lube and fuel filters..."
              required
            />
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
              {submitting ? 'Creating...' : 'Create Service Ticket'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Service Ticket Detail & Complete Visit Modal */}
      <Modal
        isOpen={Boolean(selectedTicket)}
        onClose={() => setSelectedTicket(null)}
        title={`Service Ticket · ${selectedTicket?.serviceNumber || selectedTicket?.ticketNumber || ''}`}
        subtitle={
          selectedTicket?.customer?.companyName ||
          `${selectedTicket?.customer?.firstName || ''} ${selectedTicket?.customer?.lastName || ''}`.trim() ||
          'Customer Visit'
        }
        size="lg"
      >
        {selectedTicket && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-zinc-50 border border-zinc-200">
              <div>
                <span className="text-zinc-500 block">Equipment / Serial #</span>
                <span className="font-mono font-bold text-black">
                  {selectedTicket.generator?.serialNumber || 'N/A'} {selectedTicket.generator?.model ? `· ${selectedTicket.generator.model}` : ''}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Status & Coverage</span>
                <span className="font-mono font-bold text-black">
                  {(selectedTicket.status || 'NEW').replace(/_/g, ' ')} · {(selectedTicket.coverageStatus || 'PENDING').replace(/_/g, ' ')}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Customer Phone</span>
                <span className="font-bold text-black">{selectedTicket.customer?.mobile || 'N/A'}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Scheduled Date</span>
                <span className="font-bold text-black">{formatDate(selectedTicket.scheduledDate || selectedTicket.createdAt)}</span>
              </div>
              <div>
                <span className="text-zinc-500 block">Assigned Technician</span>
                <span className="font-bold text-black">
                  {selectedTicket.assignedTechnician?.firstName
                    ? `${selectedTicket.assignedTechnician.firstName} ${selectedTicket.assignedTechnician.lastName || ''}`.trim()
                    : selectedTicket.assignedTechnician?.email || 'Unassigned'}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block">Completed At</span>
                <span className="font-bold text-black">
                  {selectedTicket.completedAt ? formatDate(selectedTicket.completedAt) : 'Pending'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-zinc-200">
              <span className="text-[11px] font-bold uppercase text-zinc-500 block mb-1">Reported Issue & Visit Address</span>
              <p className="text-zinc-800 leading-relaxed">{selectedTicket.reportedIssue || 'No issue notes logged.'}</p>
            </div>

            {loadingDetail && (
              <div className="text-[11px] font-mono text-zinc-500">Loading visit history & service report...</div>
            )}

            {(selectedTicket.report || selectedTicket.serviceReport) && (() => {
              const rep = selectedTicket.report || selectedTicket.serviceReport;
              return (
                <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-900 block">
                    Resolution & Technician Visit Report
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-zinc-500 block">Diagnosis</span>
                      <span className="font-semibold text-black">{rep.diagnosis || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Work Performed</span>
                      <span className="font-semibold text-black">{rep.workPerformed || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Running Hours</span>
                      <span className="font-mono font-bold text-black">{rep.runningHoursAtService ?? rep.runningHours ?? 0} hrs</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Labour Charges</span>
                      <span className="font-mono font-bold text-black">₹{Number(rep.labourCharges || 0).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {Array.isArray(selectedTicket.statusHistory) && selectedTicket.statusHistory.length > 0 && (
              <div className="p-3.5 rounded-xl bg-white border border-zinc-200 space-y-2">
                <span className="text-[11px] font-bold uppercase text-zinc-500 block">Service Status History</span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {selectedTicket.statusHistory.map((h, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 text-[11px] py-1 border-b border-zinc-100 last:border-0">
                      <div>
                        <span className="font-mono font-bold text-black">{(h.status || '').replace(/_/g, ' ')}</span>
                        {h.notes ? <span className="text-zinc-600 ml-2">— {h.notes}</span> : null}
                      </div>
                      <span className="text-zinc-400 font-mono shrink-0">{h.changedAt ? formatDate(h.changedAt) : ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedTicket.status !== 'COMPLETED' && selectedTicket.status !== 'CLOSED' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSubmitting(true);
                  try {
                    await serviceApi.completeService(selectedTicket._id, {
                      diagnosis: diagnosis.trim(),
                      workPerformed: workPerformed.trim(),
                      runningHours: Number(runningHours) || 0,
                      labourCharges: Number(labourCharges) || 0,
                    });
                    toast.success(`Ticket ${selectedTicket.serviceNumber || ''} marked COMPLETED`);
                    setSelectedTicket(null);
                    fetchData();
                  } catch (err) {
                    toast.error(err.response?.data?.message || 'Failed to complete service ticket');
                  } finally {
                    setSubmitting(false);
                  }
                }}
                className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3"
              >
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-black block">
                  Complete Service Visit
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="label-base">Diagnosis / Problem Found *</label>
                    <Input
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      placeholder="e.g. Clogged fuel filter & low battery voltage"
                      required
                    />
                  </div>
                  <div>
                    <label className="label-base">Work Performed *</label>
                    <Input
                      value={workPerformed}
                      onChange={(e) => setWorkPerformed(e.target.value)}
                      placeholder="e.g. Replaced fuel filter and topped up electrolyte"
                      required
                    />
                  </div>
                  <div>
                    <label className="label-base">Generator Running Hours</label>
                    <p className="text-[10px] text-zinc-500 mb-1">Hour meter on the set. This sets the next service reminder.</p>
                    <Input
                      type="number"
                      min="0"
                      value={runningHours}
                      onChange={(e) => setRunningHours(e.target.value)}
                      placeholder="e.g. 1250"
                    />
                  </div>
                  <div>
                    <label className="label-base">Labour Charges (₹)</label>
                    <Input
                      type="number"
                      min="0"
                      value={labourCharges}
                      onChange={(e) => setLabourCharges(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <Button type="button" variant="secondary" onClick={() => setSelectedTicket(null)}>
                    Close
                  </Button>
                  <Button type="submit" loading={submitting}>
                    Mark Service Completed
                  </Button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>

      {/* Assign Technician Modal */}
      <Modal
        isOpen={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title={`Assign Technician · ${assignTarget?.serviceNumber || ''}`}
        subtitle={
          assignTarget?.customer?.companyName ||
          `${assignTarget?.customer?.firstName || ''} ${assignTarget?.customer?.lastName || ''}`.trim() ||
          'Dispatch Field Engineer'
        }
        size="md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!assignTarget?._id || !assignedTechId) {
              toast.error('Please select a technician');
              return;
            }
            setSubmitting(true);
            try {
              await serviceApi.assignTechnician(assignTarget._id, {
                assignedTechnician: assignedTechId,
                scheduledDate: assignDate,
                notes: assignNotes,
              });
              toast.success(`Technician assigned to ${assignTarget.serviceNumber || 'ticket'}`);
              setAssignTarget(null);
              fetchData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to assign technician');
            } finally {
              setSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="label-base">Select Technician *</label>
            <Select value={assignedTechId} onChange={(e) => setAssignedTechId(e.target.value)} allowOther={false} searchable>
              {technicians.length === 0 && <option value="">No technicians available</option>}
              {technicians.map((u) => (
                <option key={u._id} value={u._id}>
                  {`${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email} ({u.role?.name || u.role || 'Staff'})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="label-base">Scheduled Visit Date *</label>
            <Input type="date" value={assignDate} onChange={(e) => setAssignDate(e.target.value)} required />
          </div>
          <div>
            <label className="label-base">Dispatch Notes (Optional)</label>
            <Input
              value={assignNotes}
              onChange={(e) => setAssignNotes(e.target.value)}
              placeholder="e.g. Carry 250-hr filter kit and multimeter"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
            <Button type="button" variant="secondary" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Assign Technician
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Update Service Status Modal */}
      <Modal
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        title={`Update Service Status · ${statusTarget?.serviceNumber || ''}`}
        subtitle={
          statusTarget?.customer?.companyName ||
          `${statusTarget?.customer?.firstName || ''} ${statusTarget?.customer?.lastName || ''}`.trim() ||
          'Service Ticket'
        }
        size="md"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!statusTarget?._id) return;
            setSubmitting(true);
            try {
              await serviceApi.updateStatus(statusTarget._id, {
                status: nextStatus,
                notes: statusNotes,
              });
              toast.success(`Status updated to ${nextStatus.replace(/_/g, ' ')}`);
              setStatusTarget(null);
              fetchData();
            } catch (err) {
              toast.error(err.response?.data?.message || 'Failed to update status');
            } finally {
              setSubmitting(false);
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="label-base mb-2 block">Choose New Status *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { value: 'NEW', label: 'New' },
                { value: 'UNDER_REVIEW', label: 'Under Review' },
                { value: 'ASSIGNED', label: 'Assigned' },
                { value: 'SCHEDULED', label: 'Scheduled' },
                { value: 'IN_PROGRESS', label: 'In Progress' },
                { value: 'WAITING_FOR_PARTS', label: 'Waiting for Parts' },
                { value: 'ON_HOLD', label: 'On Hold' },
                { value: 'COMPLETED', label: 'Completed' },
                { value: 'CANCELLED', label: 'Cancelled' },
              ].map((st) => (
                <button
                  key={st.value}
                  type="button"
                  onClick={() => setNextStatus(st.value)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-center transition-all cursor-pointer ${
                    nextStatus === st.value
                      ? 'bg-black text-white border-black shadow-xs'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-black hover:text-black'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label-base">Update Notes (Optional)</label>
            <Input
              value={statusNotes}
              onChange={(e) => setStatusNotes(e.target.value)}
              placeholder="e.g. Technician dispatched / Waiting for filter..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
            <Button type="button" variant="secondary" onClick={() => setStatusTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Save Status
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ServiceModule;
