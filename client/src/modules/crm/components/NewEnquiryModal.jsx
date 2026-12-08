import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Plus,
  Users,
  Building2,
  DollarSign,
  Calendar,
  Zap,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sun,
  Gauge,
  Clock,
  Phone,
  Mail,
  MapPin,
  Check,
  FileText,
  AlertCircle,
} from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import crmService from '../../../services/crm.service';
import { formatCurrency } from '../../../utils/formatters';

const DIVISION_CONFIG = {
  CUMMINS: {
    label: 'Cummins Industrial',
    subtitle: 'Heavy DG Sets 15 - 3000 kVA',
    tag: 'CPCB IV+ Heavy Prime',
    color: 'blue',
    bgActive: 'bg-black text-white border-black ring-2 ring-blue-500/30',
    iconBg: 'bg-white text-black',
    badge: 'border-zinc-300 bg-zinc-100 text-black',
    icon: Gauge,
    defaultPresets: [
      'Turnkey supply of 2x Cummins C250D5 silent acoustic diesel generators with motorized ATS panel and remote monitoring.',
      'Supply and commissioning of 1x Cummins C500D5 heavy duty prime generator for factory plant backup power.',
      'Annual Maintenance Contract (AMC) renewal with 250-hour B-checks and Fleetguard filter replacements.',
    ],
  },
  HONDA: {
    label: 'Honda Power Products',
    subtitle: 'Silent Inverters 1 - 7 kVA',
    tag: 'Pure Sine Wave Portable',
    color: 'rose',
    bgActive: 'bg-black text-white border-black ring-2 ring-rose-500/30',
    iconBg: 'bg-white text-black',
    badge: 'border-zinc-300 bg-zinc-100 text-black',
    icon: Zap,
    defaultPresets: [
      'Supply of 2x Honda EU70is silent fuel-injected portable inverter generators for mobile diagnostic camp vans.',
      'Supply of 3x Honda EU30is portable inverter generators for retail store lighting and POS billing continuity.',
      'Periodic service and genuine Honda engine oil and spark plug replacement for hospitality fleet.',
    ],
  },
  SOLAR: {
    label: 'Solar Hybrid & Rooftop',
    subtitle: 'Commercial PV & Microgrid',
    tag: 'Zero-Carbon Hybrid Array',
    color: 'amber',
    bgActive: 'bg-black text-white border-black ring-2 ring-amber-500/30',
    iconBg: 'bg-white text-black',
    badge: 'border-zinc-300 bg-zinc-100 text-black',
    icon: Sun,
    defaultPresets: [
      'Design, EPC supply and installation of 100kW bifacial rooftop solar PV plant with Sungrow string inverters.',
      'SolarGrid-Pro 50kW smart hybrid array with battery energy storage system (BESS) for cold storage facility.',
      'Net-metering liaisoning, bi-directional meter synchronization, and solar plant commissioning.',
    ],
  },
};

const REQUIREMENT_TYPES = [
  { id: 'GENERATOR', label: 'New Generator Set', icon: Zap },
  { id: 'SOLAR', label: 'Solar PV Plant', icon: Sun },
  { id: 'SPARE_PARTS', label: 'Spare Parts / Spares', icon: ShieldCheck },
  { id: 'SERVICE', label: 'AMC & Engineering Service', icon: Clock },
];

const PRIORITIES = [
  {
    id: 'HIGH',
    label: 'High / Urgent',
    sub: 'Immediate 24h SLA',
    color: 'border-zinc-200 bg-white text-zinc-700 hover:border-black',
    activeColor: 'border-black bg-black text-white ring-2 ring-rose-500/40 shadow-xs',
    dot: 'bg-rose-500',
  },
  {
    id: 'MEDIUM',
    label: 'Standard Medium',
    sub: '15-Day Commercial Cycle',
    color: 'border-zinc-200 bg-white text-zinc-700 hover:border-black',
    activeColor: 'border-black bg-black text-white ring-2 ring-amber-500/40 shadow-xs',
    dot: 'bg-amber-500',
  },
  {
    id: 'LOW',
    label: 'Low / Exploratory',
    sub: 'Budgetary Planning',
    color: 'border-zinc-200 bg-white text-zinc-700 hover:border-black',
    activeColor: 'border-black bg-black text-white shadow-xs',
    dot: 'bg-zinc-400',
  },
];

const PRESET_VALUES = [
  { label: '₹2.5 Lakhs', val: 245000 },
  { label: '₹9.9 Lakhs', val: 995000 },
  { label: '₹16.8 Lakhs', val: 1680000 },
  { label: '₹34.5 Lakhs', val: 3450000 },
  { label: '₹75.0 Lakhs', val: 7500000 },
];

export default function NewEnquiryModal({
  isOpen,
  onClose,
  customers = [],
  onEnquiryCreated,
  initialDivision = 'CUMMINS',
  preselectedCustomer = null,
}) {
  const [businessEdition, setBusinessEdition] = useState(initialDivision);
  const [isCreatingNewCustomer, setIsCreatingNewCustomer] = useState(!preselectedCustomer && customers.length === 0);
  const [selectedCustomerId, setSelectedCustomerId] = useState(preselectedCustomer?._id || customers[0]?._id || '');
  const [customerSearch, setCustomerSearch] = useState('');

  // New Customer Fields
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Chennai');

  // Enquiry Fields
  const [enquiryType, setEnquiryType] = useState('GENERATOR');
  const [priority, setPriority] = useState('HIGH');
  const [estimatedValue, setEstimatedValue] = useState(1680000);
  const [source, setSource] = useState('REFERENCE');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('2026-11-23');
  const [requirementDescription, setRequirementDescription] = useState(
    'Supply and commissioning of 2x Cummins C250D5 silent acoustic diesel generators with motorized ATS panel for critical hospital backup.'
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelectDivision = (editionKey) => {
    setBusinessEdition(editionKey);
    const presets = DIVISION_CONFIG[editionKey]?.defaultPresets;
    if (presets && presets.length > 0) {
      setRequirementDescription(presets[0]);
    }
  };

  const filteredCustomers = customers.filter((c) => {
    if (!customerSearch) return true;
    const term = customerSearch.toLowerCase();
    const name = c.companyName || `${c.firstName || ''} ${c.lastName || ''}`;
    const cityVal = c.address?.city || '';
    const id = c.customerId || '';
    const mob = c.mobile || '';
    return (
      name.toLowerCase().includes(term) ||
      cityVal.toLowerCase().includes(term) ||
      id.toLowerCase().includes(term) ||
      mob.toLowerCase().includes(term)
    );
  });

  const effectiveSelectedId =
    filteredCustomers.some((c) => c._id === selectedCustomerId)
      ? selectedCustomerId
      : filteredCustomers[0]?._id || selectedCustomerId;

  const selectedCustomerObj =
    customers.find((c) => c._id === effectiveSelectedId) || preselectedCustomer;

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);

    try {
      let targetCustomer = preselectedCustomer;
      let targetCustId = selectedCustomerId;

      if (isCreatingNewCustomer) {
        const custPayload = {
          firstName: contactName.trim() || 'Chief Engineer',
          companyName: companyName.trim() || 'New Enterprise Client',
          mobile: mobile.trim() || '+91 98401 22334',
          email: email.trim() || undefined,
          businessEditions: [businessEdition],
          source,
          address: { line1: 'Industrial Zone', city, state: 'Tamil Nadu', country: 'India' },
        };
        const custRes = await crmService.createCustomer(custPayload);
        targetCustomer = custRes.data;
        targetCustId = targetCustomer._id;
      } else if (!targetCustomer && selectedCustomerId) {
        targetCustomer = customers.find((c) => c._id === selectedCustomerId);
        targetCustId = targetCustomer?._id;
      }

      const enquiryPayload = {
        customer: targetCustId,
        businessEdition,
        enquiryType,
        priority,
        source,
        estimatedValue: Number(estimatedValue) || 0,
        requirementDescription:
          requirementDescription.trim() ||
          'Custom power generation and backup equipment requirement sizing.',
        nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate).toISOString() : undefined,
      };

      const enqRes = await crmService.createEnquiry(enquiryPayload);
      const createdEnquiry = enqRes.data;

      toast.success(`Lead ${createdEnquiry.enquiryId || ''} saved to database`);
      if (onEnquiryCreated) {
        await onEnquiryCreated(createdEnquiry, targetCustomer);
      }
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to register lead';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Sticky Modal Footer (Stark Pure Black & Pure White Luxury Style)
  const modalFooter = (
    <>
      <div className="flex items-center gap-2">
        <span className="px-2.5 py-1 rounded text-2xs font-mono font-bold uppercase tracking-wider bg-zinc-100 text-black border border-zinc-200">
          {businessEdition}
        </span>
        <span className="text-xs text-zinc-500 font-semibold hidden sm:inline">
          Value: <strong className="text-black font-black tabular-nums">{formatCurrency(estimatedValue)}</strong>
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-black hover:bg-zinc-800 text-white font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
        >
          {isSubmitting ? (
            <span>Registering Lead...</span>
          ) : (
            <>
              <span>Register Lead & Launch Pipeline</span>
              <ArrowRight size={14} />
            </>
          )}
        </button>
      </div>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Register New Customer Lead"
      subtitle="Save incoming customer inquiry details, commercial budget, and power requirement."
      size="xl"
      footer={modalFooter}
      bodyClassName="p-5 sm:p-7 space-y-6"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: BUSINESS DIVISION */}
        <div>
          <label className="text-xs font-black uppercase tracking-wider text-zinc-500 mb-2.5 flex items-center gap-2">
            <span className="w-5 h-5 rounded-md bg-black text-white flex items-center justify-center text-[10px] font-bold">1</span>
            Commercial Business Division
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {Object.entries(DIVISION_CONFIG).map(([key, cfg]) => {
              const isSelected = businessEdition === key;
              const IconComp = cfg.icon;
              return (
                <div
                  key={key}
                  onClick={() => handleSelectDivision(key)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                    isSelected
                      ? cfg.bgActive
                      : 'bg-white border-zinc-200 hover:border-black hover:bg-zinc-50/70 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
                          isSelected ? cfg.iconBg : 'bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        <IconComp size={18} />
                      </div>
                      <div>
                        <h4 className="font-display font-black text-xs leading-snug">
                          {cfg.label}
                        </h4>
                        <span className={`text-2xs font-medium block ${isSelected ? 'text-zinc-300' : 'text-zinc-500'}`}>
                          {cfg.subtitle}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-white text-black flex items-center justify-center text-xs shadow-2xs">
                        <Check size={12} className="stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="mt-3 pt-2 border-t border-zinc-200/40 flex items-center justify-between">
                    <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isSelected ? 'text-zinc-300' : 'text-zinc-400'}`}>
                      {cfg.tag}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 2: CUSTOMER SELECTION */}
        <div className="p-4 rounded-2xl bg-zinc-50/70 border border-zinc-200 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-black text-white flex items-center justify-center text-[10px] font-bold">2</span>
              Client Account & Contact
            </label>
            <div className="flex items-center gap-1 bg-white p-0.5 rounded-xl border border-zinc-200 shadow-2xs">
              <button
                type="button"
                onClick={() => setIsCreatingNewCustomer(false)}
                className={`px-3 py-1 rounded-lg text-2xs font-bold transition-all cursor-pointer ${
                  !isCreatingNewCustomer
                    ? 'bg-black text-white shadow-2xs font-black'
                    : 'text-zinc-600 hover:text-black'
                }`}
              >
                Existing Account ({customers.length})
              </button>
              <button
                type="button"
                onClick={() => setIsCreatingNewCustomer(true)}
                className={`px-3 py-1 rounded-lg text-2xs font-bold transition-all cursor-pointer ${
                  isCreatingNewCustomer
                    ? 'bg-black text-white shadow-2xs font-black'
                    : 'text-zinc-600 hover:text-black'
                }`}
              >
                + New Client Account
              </button>
            </div>
          </div>

          {!isCreatingNewCustomer ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Search / Filter input */}
                <div>
                  <label className="text-2xs font-bold text-zinc-500 mb-1 block">
                    Filter by Company or City:
                  </label>
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search Apollo, Titan, Zoho, L&T..."
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs text-black placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black"
                  />
                </div>

                {/* Account Dropdown */}
                <div>
                  <label className="text-2xs font-bold text-zinc-500 mb-1 block">
                    Select Account:
                  </label>
                  <Select
                    value={effectiveSelectedId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    allowOther={false}
                    searchable
                  >
                    {filteredCustomers.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.companyName || `${c.firstName} ${c.lastName || ''}`} ({c.address?.city || 'TN'}) - {c.mobile}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Selected Customer Dossier Preview Card */}
              {selectedCustomerObj && (
                <div className="p-3.5 rounded-xl bg-white border border-zinc-200 shadow-2xs flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-black text-white font-black flex items-center justify-center shrink-0">
                      {selectedCustomerObj.companyName?.charAt(0) || 'C'}
                    </div>
                    <div>
                      <h5 className="font-extrabold text-black leading-snug">
                        {selectedCustomerObj.companyName}
                      </h5>
                      <p className="text-2xs text-zinc-500 flex items-center gap-2 mt-0.5">
                        <span>Contact: <strong className="text-black">{selectedCustomerObj.firstName} {selectedCustomerObj.lastName}</strong></span>
                        <span>•</span>
                        <span>{selectedCustomerObj.mobile}</span>
                        <span>•</span>
                        <span>{selectedCustomerObj.address?.city || 'Chennai'}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 hidden sm:block">
                    <span className="font-mono text-2xs font-bold text-zinc-400 block">
                      {selectedCustomerObj.customerId}
                    </span>
                    <span className="text-2xs text-emerald-700 font-bold">
                      Verified Client
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-2xs font-bold text-zinc-700 mb-1 block">
                  Company / Organization Name *
                </label>
                <Input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Apollo Super Specialty Hospital"
                  required
                />
              </div>
              <div>
                <label className="text-2xs font-bold text-zinc-700 mb-1 block">
                  Contact Person & Title *
                </label>
                <Input
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="e.g. Dr. Hariprasad (Head of Procurement)"
                  required
                />
              </div>
              <div>
                <label className="text-2xs font-bold text-zinc-700 mb-1 block">
                  Direct Mobile Number *
                </label>
                <Input
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98401 82736"
                  required
                />
              </div>
              <div>
                <label className="text-2xs font-bold text-zinc-700 mb-1 block">
                  Facility City & Location
                </label>
                <Input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Guindy, Chennai"
                />
              </div>
            </div>
          )}
        </div>

        {/* SECTION 3: REQUIREMENT CATEGORY & PRIORITY */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Requirement Type */}
          <div>
            <label className="text-xs font-black uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-black text-white flex items-center justify-center text-[10px] font-bold">3</span>
              Equipment Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {REQUIREMENT_TYPES.map((type) => {
                const isSelected = enquiryType === type.id;
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setEnquiryType(type.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'border-black bg-black text-white font-black shadow-2xs'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-black hover:bg-zinc-50'
                    }`}
                  >
                    <Icon size={14} className={isSelected ? 'text-white' : 'text-zinc-400'} />
                    <span className="text-xs">{type.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority Urgency */}
          <div>
            <label className="text-xs font-black uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-black text-white flex items-center justify-center text-[10px] font-bold">4</span>
              Turnaround Priority
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((p) => {
                const isSelected = priority === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                      isSelected ? p.activeColor : p.color
                    }`}
                  >
                    <span className="text-xs font-black block">{p.label}</span>
                    <span className="text-[10px] opacity-75 block mt-0.5">{p.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SECTION 4: COMMERCIAL ESTIMATION & PRESETS */}
        <div className="p-4 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-black text-white flex items-center justify-center text-[10px] font-bold">5</span>
              Estimated Commercial Value (INR ₹)
            </label>
            <span className="font-display text-sm font-black text-black tabular-nums">
              {formatCurrency(estimatedValue)}
            </span>
          </div>

          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-display font-black text-zinc-400 text-sm">
              ₹
            </span>
            <input
              type="number"
              value={estimatedValue}
              onChange={(e) => setEstimatedValue(Number(e.target.value))}
              placeholder="e.g. 1680000"
              className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm font-black text-black focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black"
              required
              min={0}
            />
          </div>

          {/* Quick Presets */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-2xs font-bold text-zinc-400 uppercase tracking-wider">
              Quick Budget Presets:
            </span>
            {PRESET_VALUES.map((p) => {
              const isMatch = Number(estimatedValue) === p.val;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setEstimatedValue(p.val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    isMatch
                      ? 'bg-black text-white border-black shadow-2xs font-black'
                      : 'bg-zinc-100 text-zinc-700 border-zinc-200 hover:bg-zinc-200 hover:text-black'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 5: TECHNICAL SPECIFICATIONS & 1-CLICK TEMPLATES */}
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-black text-white flex items-center justify-center text-[10px] font-bold">6</span>
              Power Requirement & Specifications
            </label>
            <span className="text-2xs text-zinc-400 font-medium">Click template to auto-populate</span>
          </div>

          {/* Sizing Templates */}
          <div className="flex items-center gap-2 flex-wrap">
            {DIVISION_CONFIG[businessEdition]?.defaultPresets.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setRequirementDescription(preset)}
                className="text-2xs font-bold px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-black hover:text-white text-zinc-700 border border-zinc-200 transition-colors text-left truncate max-w-xs cursor-pointer"
                title={preset}
              >
                + Template {idx + 1}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            value={requirementDescription}
            onChange={(e) => setRequirementDescription(e.target.value)}
            placeholder="e.g. Supply and commissioning of 2x Cummins C250D5 silent acoustic diesel generators with motorized ATS panel..."
            className="w-full p-3 rounded-xl border border-zinc-200 bg-white text-xs text-black leading-relaxed font-medium focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black"
            required
          />
        </div>

        {/* SECTION 6: LEAD ORIGIN & SCHEDULED FOLLOW-UP */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="text-2xs font-bold text-zinc-600 mb-1 block">
              Lead Origin Channel
            </label>
            <Select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placement="top"
            >
              <option value="REFERENCE">Client Reference / Word of Mouth</option>
              <option value="CAMPAIGN">Direct Industrial Campaign</option>
              <option value="ONLINE">Online Portal / Website Inbound</option>
              <option value="WALK_IN">Branch Office Walk-in</option>
              <option value="COLD_CALL">Outbound Sales Prospecting</option>
              <option value="OTHER">Other Channel</option>
            </Select>
          </div>

          <div>
            <label className="text-2xs font-bold text-zinc-600 mb-1 block">
              Target Follow-Up Date
            </label>
            <Input
              type="date"
              value={nextFollowUpDate}
              onChange={(e) => setNextFollowUpDate(e.target.value)}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
