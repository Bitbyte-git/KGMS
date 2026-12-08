import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  User,
  Plus,
  ArrowRight,
  Search,
} from 'lucide-react';
import Button from '../../../components/ui/Button';
import { formatCurrency, formatDate } from '../../../utils/formatters';
import { EDITION_LABELS } from '../../../utils/constants';

const STAGES = [
  { id: 'NEW', label: 'New Lead' },
  { id: 'ASSIGNED', label: 'Contacted' },
  { id: 'IN_DISCUSSION', label: 'Technical Survey' },
  { id: 'QUOTATION_SENT', label: 'Proposal Sent' },
  { id: 'WON', label: 'Order Won' },
];

export default function CrmSplitWorkspace({
  deals = [],
  onUpdateStatus,
  onOpenCustomer360,
  onNewEnquiry,
}) {
  const navigate = useNavigate();
  const [selectedDealId, setSelectedDealId] = useState(deals[0]?._id || null);
  const [listSearch, setListSearch] = useState('');

  const selectedDeal = deals.find((d) => d._id === selectedDealId) || deals[0];

  const filteredList = deals.filter((d) => {
    if (!listSearch) return true;
    const term = listSearch.toLowerCase();
    const custName = d.customer?.companyName || `${d.customer?.firstName || ''} ${d.customer?.lastName || ''}`;
    return (
      d.enquiryId?.toLowerCase().includes(term) ||
      custName.toLowerCase().includes(term) ||
      d.requirementDescription?.toLowerCase().includes(term)
    );
  });

  if (deals.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center shadow-xs">
        <Building2 size={36} className="text-zinc-300 mx-auto mb-3" />
        <h3 className="font-display font-black text-base text-black">No leads available</h3>
        <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
          No enquiries match the current filters. Adjust your search or register a new customer lead.
        </p>
      </div>
    );
  }

  const custName =
    selectedDeal?.customer?.companyName ||
    `${selectedDeal?.customer?.firstName || ''} ${selectedDeal?.customer?.lastName || ''}` ||
    'Enterprise Client';
  const contactName = `${selectedDeal?.customer?.firstName || ''} ${selectedDeal?.customer?.lastName || ''}`;
  const phone = selectedDeal?.customer?.mobile || '+91 98401 22334';
  const email = selectedDeal?.customer?.email || 'procurement@client.com';
  const currentStageIdx = STAGES.findIndex((s) => s.id === selectedDeal?.status);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left 5-Col Master List */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-zinc-200 shadow-xs p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
          <div>
            <h3 className="font-display font-black text-sm text-black">
              Commercial Leads Registry
            </h3>
            <p className="text-2xs text-zinc-500 font-medium">{filteredList.length} Opportunities Filtered</p>
          </div>
          <button
            onClick={onNewEnquiry}
            className="text-2xs font-extrabold text-white bg-black hover:bg-zinc-800 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
          >
            <Plus size={11} />
            <span>New Lead</span>
          </button>
        </div>

        {/* Quick Search */}
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={listSearch}
            onChange={(e) => setListSearch(e.target.value)}
            placeholder="Quick search leads..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50/50 text-xs text-black placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black font-medium"
          />
        </div>

        {/* Scrollable Deals List */}
        <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
          {filteredList.map((d) => {
            const isSelected = d._id === selectedDeal?._id;
            const name = d.customer?.companyName || `${d.customer?.firstName || ''} ${d.customer?.lastName || ''}`;

            return (
              <div
                key={d._id}
                onClick={() => setSelectedDealId(d._id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-zinc-50 border-black shadow-xs ring-1 ring-black'
                    : 'bg-white hover:bg-zinc-50/70 border-zinc-200 shadow-2xs'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${
                      d.businessEdition === 'HONDA'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : d.businessEdition === 'CUMMINS'
                        ? 'bg-blue-50 text-blue-800 border-blue-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {d.businessEdition}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-zinc-400">
                    {d.enquiryId}
                  </span>
                </div>

                <h4 className="font-display font-black text-xs text-black truncate leading-snug">
                  {name}
                </h4>

                <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5 font-medium">
                  {d.requirementDescription}
                </p>

                <div className="mt-2.5 pt-2 border-t border-zinc-100 flex items-center justify-between">
                  <span className="font-display font-black text-xs text-black tabular-nums">
                    {formatCurrency(d.estimatedValue || 0)}
                  </span>
                  <span className="text-2xs font-mono font-bold text-black px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200">
                    {d.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right 7-Col Selected Deal Command Center */}
      {selectedDeal && (
        <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 shadow-xs p-6 space-y-6">
          {/* Top Dossier Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-zinc-100">
            <div>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-black bg-zinc-100 border border-zinc-300 px-2 py-0.5 rounded-md">
                  {selectedDeal.enquiryId}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-2xs font-extrabold uppercase tracking-wider border shadow-2xs ${
                    selectedDeal.businessEdition === 'HONDA'
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : selectedDeal.businessEdition === 'CUMMINS'
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {EDITION_LABELS[selectedDeal.businessEdition] || selectedDeal.businessEdition}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-2xs font-extrabold uppercase tracking-wider ${
                    selectedDeal.priority === 'HIGH'
                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                >
                  {selectedDeal.priority} Priority
                </span>
              </div>

              <h2 className="font-display text-xl font-black text-black leading-snug">
                {custName}
              </h2>
              <p className="text-xs text-zinc-500 font-medium mt-1">
                Primary Contact: <strong className="text-black">{contactName}</strong> · Registered on {formatDate(selectedDeal.createdAt)}
              </p>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 text-right shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                Estimated Commercial Value
              </span>
              <span className="font-display text-2xl font-black text-black tabular-nums block mt-0.5">
                {formatCurrency(selectedDeal.estimatedValue || 0)}
              </span>
              <span className="text-2xs text-emerald-700 font-bold block mt-0.5">
                GST 18% Sizing
              </span>
            </div>
          </div>

          {/* Quick Contact & Action Ribbon */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href={`tel:${phone}`}
              className="flex items-center gap-2.5 p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 hover:text-black transition-colors shadow-2xs"
            >
              <div className="p-2 rounded-lg bg-black text-white"><Phone size={14} /></div>
              <div className="min-w-0">
                <span className="text-[10px] text-zinc-400 font-bold block uppercase">Direct Line</span>
                <span className="text-xs font-bold text-black truncate block">{phone}</span>
              </div>
            </a>

            <a
              href={`mailto:${email}`}
              className="flex items-center gap-2.5 p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 hover:text-black transition-colors shadow-2xs"
            >
              <div className="p-2 rounded-lg bg-black text-white"><Mail size={14} /></div>
              <div className="min-w-0">
                <span className="text-[10px] text-zinc-400 font-bold block uppercase">Email Contact</span>
                <span className="text-xs font-bold text-black truncate block">{email}</span>
              </div>
            </a>

            <button
              onClick={() => onOpenCustomer360 && onOpenCustomer360(selectedDeal.customer)}
              className="flex items-center justify-between p-3 rounded-xl bg-zinc-100 border border-zinc-200 text-black hover:bg-black hover:text-white transition-colors shadow-2xs text-left group cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-black text-white group-hover:bg-white group-hover:text-black transition-colors"><Building2 size={14} /></div>
                <div>
                  <span className="text-[10px] text-zinc-500 group-hover:text-zinc-300 font-bold block uppercase">Key Account</span>
                  <span className="text-xs font-black block">Customer 360</span>
                </div>
              </div>
              <ChevronRight size={16} className="text-zinc-400 group-hover:text-white" />
            </button>
          </div>

          {/* Interactive Stage Stepper */}
          <div className="p-4 rounded-xl bg-zinc-50/70 border border-zinc-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-black uppercase tracking-wider flex items-center gap-2">
                <TrendingUp size={14} className="text-black" />
                Pipeline Funnel Stepper (Click to Move Stage)
              </span>
              <span className="text-2xs font-mono font-bold px-2 py-0.5 rounded bg-black text-white">
                Stage {currentStageIdx + 1} of 5
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {STAGES.map((s, idx) => {
                const isActive = s.id === selectedDeal.status;
                const isPassed = currentStageIdx >= idx;

                return (
                  <button
                    key={s.id}
                    onClick={() => onUpdateStatus && onUpdateStatus(selectedDeal._id, s.id)}
                    className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      isActive
                        ? 'bg-black text-white border-black shadow-sm font-black'
                        : isPassed
                        ? 'bg-zinc-200 text-black border-zinc-300 hover:bg-zinc-300 font-bold'
                        : 'bg-white text-zinc-400 border-zinc-200 hover:bg-zinc-100 hover:text-black'
                    }`}
                  >
                    <span className="block text-[10px] font-mono leading-none mb-1">
                      {isPassed && !isActive ? '✓' : `0${idx + 1}`}
                    </span>
                    <span className="block text-2xs truncate font-bold">
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Technical Equipment Requirement Specifications */}
          <div className="p-4 rounded-xl bg-white border border-zinc-200 shadow-2xs space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
              <Zap size={14} className="text-amber-500" />
              Equipment Sizing & Engineering Scope
            </h4>
            <p className="text-xs text-zinc-800 leading-relaxed bg-zinc-50 p-3.5 rounded-xl border border-zinc-200 font-medium">
              {selectedDeal.requirementDescription}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-2xs text-zinc-600">
              <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
                <span className="text-zinc-400 block font-semibold">Division</span>
                <span className="font-black text-black mt-0.5 block">{selectedDeal.businessEdition}</span>
              </div>
              <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
                <span className="text-zinc-400 block font-semibold">Requirement</span>
                <span className="font-black text-black mt-0.5 block">{selectedDeal.enquiryType}</span>
              </div>
              <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
                <span className="text-zinc-400 block font-semibold">Lead Origin</span>
                <span className="font-black text-black mt-0.5 block">{selectedDeal.source}</span>
              </div>
              <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
                <span className="text-zinc-400 block font-semibold">Assigned Rep</span>
                <span className="font-black text-black mt-0.5 block">Priya Sundaram</span>
              </div>
            </div>
          </div>

          {/* Quick Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
            <button
              onClick={() => onOpenCustomer360 && onOpenCustomer360(selectedDeal.customer)}
              className="text-xs font-black text-zinc-700 hover:text-black flex items-center gap-1.5 cursor-pointer hover:underline"
            >
              <span>View Full Account History</span>
              <ArrowRight size={13} />
            </button>

            <button
              onClick={() => navigate('/quotations')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-black hover:bg-zinc-800 text-white font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <FileText size={15} />
              <span>Launch Quotation Engine</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
