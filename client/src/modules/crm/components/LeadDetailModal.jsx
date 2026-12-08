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
  ArrowRight,
  TrendingUp,
  Sliders,
  ChevronRight,
  User,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import Button from '../../../components/ui/Button';
import { formatCurrency, formatDate } from '../../../utils/formatters';
import { EDITION_LABELS } from '../../../utils/constants';

const STAGES = [
  { id: 'NEW', label: 'New Lead', num: '1' },
  { id: 'ASSIGNED', label: 'Contacted', num: '2' },
  { id: 'IN_DISCUSSION', label: 'Technical Survey', num: '3' },
  { id: 'QUOTATION_SENT', label: 'Proposal Delivered', num: '4' },
  { id: 'WON', label: 'Order Won', num: '5' },
];

export default function LeadDetailModal({
  isOpen,
  onClose,
  deal,
  onUpdateStatus,
  onOpenCustomer360,
}) {
  const navigate = useNavigate();
  if (!deal) return null;

  const custName =
    deal.customer?.companyName ||
    `${deal.customer?.firstName || ''} ${deal.customer?.lastName || ''}` ||
    'Enterprise Client';
  const contactName = `${deal.customer?.firstName || ''} ${deal.customer?.lastName || ''}`;
  const phone = deal.customer?.mobile || '+91 98401 22334';
  const email = deal.customer?.email || 'procurement@client.com';
  const address = deal.customer?.address || {};
  const city = address.city || 'Chennai, Tamil Nadu';

  const currentStageIdx = STAGES.findIndex((s) => s.id === deal.status);

  const modalFooter = (
    <>
      <Button variant="secondary" onClick={onClose}>
        Close Dossier
      </Button>

      <div className="flex items-center gap-2.5">
        <button
          onClick={() => {
            onClose();
            navigate('/quotations');
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-black hover:bg-zinc-800 text-white font-extrabold text-xs transition-all shadow-md active:scale-95 cursor-pointer"
        >
          <FileText size={14} />
          <span>Generate Commercial Quotation</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={`Lead Dossier: ${deal.enquiryId}`}
      subtitle="Enterprise sales progression, engineering load requirements, and stage conversion."
      footer={modalFooter}
      bodyClassName="p-5 sm:p-7 space-y-6"
    >
      <div className="space-y-6">
        {/* Top Header Card */}
        <div className="bg-zinc-50 rounded-2xl p-5 border border-zinc-200 shadow-2xs relative">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="font-mono text-xs font-bold text-black bg-white border border-zinc-300 px-2 py-0.5 rounded-md">
                  {deal.enquiryId}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-2xs font-extrabold uppercase tracking-wider border shadow-2xs ${
                    deal.businessEdition === 'HONDA'
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : deal.businessEdition === 'CUMMINS'
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {EDITION_LABELS[deal.businessEdition] || deal.businessEdition}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-2xs font-extrabold uppercase tracking-wider ${
                    deal.priority === 'HIGH'
                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                      : deal.priority === 'MEDIUM'
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
                  }`}
                >
                  {deal.priority} Priority
                </span>
              </div>

              <h3 className="font-display text-xl font-black text-black tracking-tight leading-snug">
                {custName}
              </h3>
              <p className="text-xs text-zinc-500 flex items-center gap-2 mt-1 font-medium">
                <span>{contactName}</span>
                <span>•</span>
                <span>{city}</span>
              </p>
            </div>

            <div className="text-left sm:text-right shrink-0 bg-white sm:bg-transparent p-3 sm:p-0 rounded-xl border sm:border-0 border-zinc-200">
              <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">
                Deal Valuation
              </span>
              <span className="font-display text-2xl font-black text-black tabular-nums">
                {formatCurrency(deal.estimatedValue || 0)}
              </span>
            </div>
          </div>

          {/* Quick Contact & Action Chips */}
          <div className="flex flex-wrap items-center gap-2.5 mt-4 pt-4 border-t border-zinc-200 text-xs">
            <a
              href={`tel:${phone}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black hover:bg-zinc-100 border border-zinc-200 font-bold transition-colors shadow-2xs"
            >
              <Phone size={13} className="text-black" />
              <span>{phone}</span>
            </a>

            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black hover:bg-zinc-100 border border-zinc-200 font-bold transition-colors shadow-2xs"
            >
              <Mail size={13} className="text-black" />
              <span>{email}</span>
            </a>

            {deal.customer && onOpenCustomer360 && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCustomer360(deal.customer);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black text-white hover:bg-zinc-800 font-bold transition-colors ml-auto shadow-2xs cursor-pointer"
              >
                <Building2 size={13} />
                <span>Open Accounts 360</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive 5-Stage Stepper */}
        <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-black">
              Deal Progression Stage
            </span>
            <span className="text-2xs font-mono font-bold text-black px-2 py-0.5 rounded bg-zinc-200">
              Stage {currentStageIdx + 1} of 5 ({STAGES[currentStageIdx]?.label})
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {STAGES.map((s, idx) => {
              const isPassed = idx <= currentStageIdx;
              const isActive = s.id === deal.status;

              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onUpdateStatus && onUpdateStatus(deal._id, s.id)}
                  className={`p-2 sm:p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    isActive
                      ? 'bg-black text-white border-black shadow-xs font-black'
                      : isPassed
                      ? 'bg-zinc-200 text-black border-zinc-300 hover:bg-zinc-300 font-bold'
                      : 'bg-white text-zinc-400 border-zinc-200 hover:bg-zinc-100 hover:text-black'
                  }`}
                >
                  <span className="block text-[10px] font-mono font-bold leading-none mb-1">
                    {isPassed && !isActive ? '✓' : s.num}
                  </span>
                  <span className="block text-2xs font-bold truncate leading-tight">
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Technical Requirement Sizing Dossier */}
        <div className="p-4 rounded-2xl bg-white border border-zinc-200 shadow-2xs space-y-2">
          <h4 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
            <Zap size={14} className="text-amber-500" />
            Equipment & Engineering Specifications
          </h4>
          <p className="text-xs text-zinc-800 leading-relaxed bg-zinc-50 p-3 rounded-xl border border-zinc-200 font-medium">
            {deal.requirementDescription}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-2xs text-zinc-600">
            <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
              <span className="text-zinc-400 block font-semibold">Requirement</span>
              <span className="font-black text-black mt-0.5 block">{deal.enquiryType || 'GENERATOR'}</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
              <span className="text-zinc-400 block font-semibold">Lead Source</span>
              <span className="font-black text-black mt-0.5 block">{deal.source || 'REFERENCE'}</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
              <span className="text-zinc-400 block font-semibold">Registered On</span>
              <span className="font-black text-black mt-0.5 block">{formatDate(deal.createdAt)}</span>
            </div>
            <div className="p-2 rounded-lg bg-zinc-50 border border-zinc-200">
              <span className="text-zinc-400 block font-semibold">Sizing SLA</span>
              <span className="font-black text-emerald-700 mt-0.5 block">Standard 24h</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
