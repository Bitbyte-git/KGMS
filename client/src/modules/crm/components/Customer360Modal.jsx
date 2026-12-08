import { useState } from 'react';
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  FileText,
  Zap,
  ShieldCheck,
  Clock,
  Send,
  Plus,
  CheckCircle2,
  X,
  ExternalLink,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { formatCurrency, formatDate } from '../../../utils/formatters';
import { EDITION_LABELS, EDITION_COLORS } from '../../../utils/constants';

export default function Customer360Modal({ isOpen, onClose, customer, onNewEnquiry }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [newNote, setNewNote] = useState('');
  const [interactionType, setInteractionType] = useState('PHONE_CALL');
  const [interactions, setInteractions] = useState([
    {
      id: 'int-1',
      type: 'SITE_VISIT',
      subject: 'Hospital Substation & Load Bank Sizing Inspection',
      notes: 'Inspected Main LT Panel at Basement 2. Peak load requirement calculated at 210 kW. Cummins C250D5 recommended with 400A motorized ATS.',
      recordedBy: 'Karthik Ramanathan (Senior Service Engineer)',
      date: '2026-11-16T11:30:00.000Z',
    },
    {
      id: 'int-2',
      type: 'PHONE_CALL',
      subject: 'Discussion with Head of Biomedical Engineering',
      notes: 'Reviewed AMF changeover latency requirements. Zero power interruption required for surgical ICU and cath lab circuits.',
      recordedBy: 'Priya Sundaram (Sales Lead)',
      date: '2026-11-14T15:20:00.000Z',
    },
    {
      id: 'int-3',
      type: 'EMAIL',
      subject: 'Technical Specification Sheet & Acoustic Canopy Layout Sent',
      notes: 'Dispatched standard GA drawings, foundation recommendations, and CPCB IV+ emission compliance certificates.',
      recordedBy: 'Priya Sundaram (Sales Lead)',
      date: '2026-11-12T09:45:00.000Z',
    },
  ]);

  if (!customer) return null;

  const handleAddInteraction = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    const newEntry = {
      id: `int-${Date.now()}`,
      type: interactionType,
      subject: interactionType === 'PHONE_CALL' ? 'Telephone Commercial Follow-up' : interactionType === 'SITE_VISIT' ? 'On-site Technical Review' : 'Email Communication',
      notes: newNote.trim(),
      recordedBy: 'Super Admin (Current User)',
      date: new Date().toISOString(),
    };

    setInteractions([newEntry, ...interactions]);
    setNewNote('');
  };

  const getEditionBadges = () => {
    const eds = customer.businessEditions || ['CUMMINS'];
    return eds.map((ed) => (
      <span
        key={ed}
        className={`px-2.5 py-0.5 rounded-full text-2xs font-extrabold uppercase tracking-wider border shadow-2xs ${
          ed === 'HONDA'
            ? 'bg-rose-50 text-rose-800 border-rose-200'
            : ed === 'CUMMINS'
            ? 'bg-blue-50 text-blue-800 border-blue-200'
            : 'bg-amber-50 text-amber-800 border-amber-200'
        }`}
      >
        {EDITION_LABELS[ed] || ed}
      </span>
    ));
  };

  const address = customer.address || {};
  const formattedAddress = [address.line1, address.line2, address.city, address.state, address.pincode]
    .filter(Boolean)
    .join(', ') || 'Tamil Nadu, India';

  const modalFooter = (
    <>
      <div className="text-2xs text-zinc-500 font-semibold">
        Account ID: <strong className="font-mono text-black">{customer.customerId || 'CUST-00001'}</strong>
      </div>
      <Button variant="secondary" onClick={onClose}>
        Close Dossier
      </Button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={`Enterprise Account: ${customer.companyName || customer.firstName}`}
      subtitle="Complete account profile, installed equipment assets, and logged interactions."
      footer={modalFooter}
      bodyClassName="p-5 sm:p-7 space-y-6"
    >
      <div className="space-y-6">
        {/* Header Profile Dossier Banner */}
        <div className="bg-zinc-50 rounded-2xl p-5 border border-zinc-200 shadow-2xs relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-black text-white flex items-center justify-center font-display font-black text-xl shadow-md shrink-0">
                {customer.companyName ? customer.companyName.charAt(0) : customer.firstName?.charAt(0) || 'C'}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-black bg-white border border-zinc-300 px-2 py-0.5 rounded-md">
                    {customer.customerId || 'CUST-00001'}
                  </span>
                  {getEditionBadges()}
                  {customer.gstin && (
                    <span className="text-[10px] font-mono font-medium text-zinc-600 bg-white border border-zinc-200 px-2 py-0.5 rounded">
                      GSTIN: {customer.gstin}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-xl font-black text-black tracking-tight mt-1">
                  {customer.companyName || `${customer.firstName} ${customer.lastName || ''}`}
                </h2>
                <p className="text-xs text-zinc-500 font-medium flex items-center gap-1.5 mt-0.5">
                  <span className="font-bold text-black">{customer.firstName} {customer.lastName}</span>
                  {customer.designation && <span>· {customer.designation}</span>}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  onClose();
                  if (onNewEnquiry) onNewEnquiry(customer);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Plus size={14} />
                <span>New Enquiry</span>
              </button>
            </div>
          </div>

          {/* Contact & Location Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-zinc-200 text-xs">
            <a
              href={`tel:${customer.mobile}`}
              className="flex items-center gap-2 text-zinc-700 hover:text-black transition-colors p-2 rounded-xl bg-white border border-zinc-200"
            >
              <div className="p-1 rounded-lg bg-black text-white"><Phone size={13} /></div>
              <span className="font-bold truncate">{customer.mobile}</span>
            </a>
            <a
              href={`mailto:${customer.email}`}
              className="flex items-center gap-2 text-zinc-700 hover:text-black transition-colors p-2 rounded-xl bg-white border border-zinc-200"
            >
              <div className="p-1 rounded-lg bg-black text-white"><Mail size={13} /></div>
              <span className="truncate">{customer.email || 'No email registered'}</span>
            </a>
            <div className="flex items-center gap-2 text-zinc-600 p-2 rounded-xl bg-white border border-zinc-200">
              <div className="p-1 rounded-lg bg-zinc-100 text-black"><MapPin size={13} /></div>
              <span className="truncate" title={formattedAddress}>{formattedAddress}</span>
            </div>
          </div>
        </div>

        {/* 4 Metric Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
              Lifetime Value
            </span>
            <span className="font-display text-base font-black text-black block mt-0.5">
              {formatCurrency(customer.lifetimeValue || 3850000)}
            </span>
            <span className="text-2xs text-emerald-700 font-bold flex items-center gap-1 mt-0.5">
              <TrendingUp size={11} /> 100% Invoiced
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
              Active Equipment
            </span>
            <span className="font-display text-base font-black text-black block mt-0.5">
              {customer.totalGenerators || 2} Connected
            </span>
            <span className="text-2xs text-blue-700 font-bold flex items-center gap-1 mt-0.5">
              <Zap size={11} /> Live Telemetry
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
              Active AMC SLA
            </span>
            <span className="font-display text-base font-black text-black block mt-0.5">
              OEM Gold Care
            </span>
            <span className="text-2xs text-black font-bold flex items-center gap-1 mt-0.5">
              <ShieldCheck size={11} /> Valid to Jun 2027
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
              Open Enquiries
            </span>
            <span className="font-display text-base font-black text-black block mt-0.5">
              1 Active
            </span>
            <span className="text-2xs text-amber-700 font-bold flex items-center gap-1 mt-0.5">
              <Clock size={11} /> In Discussion
            </span>
          </div>
        </div>

        {/* 360 Tabs Navigation */}
        <div className="flex items-center gap-1.5 p-1 bg-zinc-100 rounded-xl border border-zinc-200">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-black text-white shadow-xs font-black'
                : 'text-zinc-600 hover:text-black'
            }`}
          >
            Equipment Fleet & Assets
          </button>
          <button
            onClick={() => setActiveTab('interactions')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'interactions'
                ? 'bg-black text-white shadow-xs font-black'
                : 'text-zinc-600 hover:text-black'
            }`}
          >
            Engineering Timeline ({interactions.length})
          </button>
        </div>

        {/* Tab 1: Equipment Fleet */}
        {activeTab === 'overview' && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-white border border-zinc-200 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
                  <Zap size={14} className="text-amber-500" />
                  Commissioned Assets at this Facility
                </h4>
                <span className="text-2xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-300">
                  All Systems Operational
                </span>
              </div>

              <div className="divide-y divide-zinc-100 text-xs">
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-mono font-bold text-black">GEN-CUM-2026-00001</span>
                    <p className="text-zinc-800 font-bold">Cummins C250D5 (250 kVA) Silent Acoustic Canopy</p>
                    <p className="text-2xs text-zinc-500">Engine: 6CTA8.3-G2 · Alternator: Stamford UCDI274K</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="px-2 py-0.5 rounded text-2xs font-mono font-bold bg-zinc-100 text-black border border-zinc-200">
                      AMC Active
                    </span>
                    <span className="block text-2xs text-zinc-400 mt-0.5">Comm: Jun 2026</span>
                  </div>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-mono font-bold text-black">GEN-CUM-2026-00002</span>
                    <p className="text-zinc-800 font-bold">Cummins C250D5 (250 kVA) Silent Acoustic Canopy</p>
                    <p className="text-2xs text-zinc-500">Engine: 6CTA8.3-G2 · Alternator: Stamford UCDI274K</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="px-2 py-0.5 rounded text-2xs font-mono font-bold bg-zinc-100 text-black border border-zinc-200">
                      AMC Active
                    </span>
                    <span className="block text-2xs text-zinc-400 mt-0.5">Comm: Jun 2026</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Engineering Timeline & Interaction Logger */}
        {activeTab === 'interactions' && (
          <div className="space-y-4">
            {/* New Interaction Form */}
            <form onSubmit={handleAddInteraction} className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-black">Log Interaction or Technical Survey</span>
                <div className="flex items-center gap-1">
                  {['PHONE_CALL', 'SITE_VISIT', 'EMAIL'].map((type) => (
                    <button
                      type="button"
                      key={type}
                      onClick={() => setInteractionType(type)}
                      className={`px-2.5 py-1 rounded-lg text-2xs font-bold transition-all cursor-pointer ${
                        interactionType === type
                          ? 'bg-black text-white shadow-2xs font-black'
                          : 'bg-white text-zinc-700 border border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      {type === 'PHONE_CALL' ? 'Phone Call' : type === 'SITE_VISIT' ? 'Site Visit' : 'Email'}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                rows={2}
                placeholder="Log notes regarding load calculation, AMF synchronization, client feedback, or proposal discussions..."
                className="w-full p-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-black focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black font-medium"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 text-white font-extrabold text-xs transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  <Send size={12} />
                  <span>Save Interaction</span>
                </button>
              </div>
            </form>

            {/* Timeline Stream */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {interactions.map((item) => (
                <div key={item.id} className="p-3.5 rounded-xl bg-white border border-zinc-200 shadow-2xs space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-black flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-black" />
                      {item.subject}
                    </span>
                    <span className="text-2xs text-zinc-400 font-mono">
                      {formatDate(item.date)}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-700 leading-relaxed font-medium">
                    {item.notes}
                  </p>
                  <div className="text-2xs text-zinc-400 font-medium pt-1 border-t border-zinc-100 flex items-center justify-between">
                    <span>Logged by: <strong className="text-black">{item.recordedBy}</strong></span>
                    <span className="font-mono font-bold text-black uppercase">{item.type.replace('_', ' ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
