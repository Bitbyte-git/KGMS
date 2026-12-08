import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  PhoneCall,
  Calendar,
  ChevronRight,
  ChevronLeft,
  Building2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Plus,
  Zap,
  Phone,
  Eye,
  Sliders,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const PIPELINE_STAGES = [
  {
    id: 'NEW',
    title: 'New Leads',
    badge: 'Stage 1',
    dot: 'bg-black',
    tag: 'Incoming Phone/Online Calls',
  },
  {
    id: 'ASSIGNED',
    title: 'Contacted',
    badge: 'Stage 2',
    dot: 'bg-blue-600',
    tag: 'Assigned / In Touch',
  },
  {
    id: 'IN_DISCUSSION',
    title: 'Technical Survey',
    badge: 'Stage 3',
    dot: 'bg-amber-500',
    tag: 'Load Sizing & Layout',
  },
  {
    id: 'QUOTATION_SENT',
    title: 'Proposal Delivered',
    badge: 'Stage 4',
    dot: 'bg-purple-600',
    tag: 'Price Quotation Sent',
  },
  {
    id: 'WON',
    title: 'Order Closed (Won)',
    badge: 'Stage 5',
    dot: 'bg-emerald-600',
    tag: 'Sales Order Converted',
  },
];

export const InteractivePipeline3D = ({
  deals = [],
  onAdvanceDeal,
  onRevertDeal,
  onInspectDeal,
  onViewCustomer,
  activeEdition = null,
}) => {
  const navigate = useNavigate();

  const handleAdvance = (dealId, currentStatus, e) => {
    e?.stopPropagation();
    const currentIdx = PIPELINE_STAGES.findIndex((s) => s.id === currentStatus);
    if (currentIdx < PIPELINE_STAGES.length - 1) {
      const nextStage = PIPELINE_STAGES[currentIdx + 1].id;
      if (onAdvanceDeal) {
        onAdvanceDeal(dealId, nextStage);
      }
    }
  };

  const handleRevert = (dealId, currentStatus, e) => {
    e?.stopPropagation();
    const currentIdx = PIPELINE_STAGES.findIndex((s) => s.id === currentStatus);
    if (currentIdx > 0) {
      const prevStage = PIPELINE_STAGES[currentIdx - 1].id;
      if (onRevertDeal) {
        onRevertDeal(dealId, prevStage);
      }
    }
  };

  return (
    <div className="w-full max-w-full overflow-hidden">
      {/* Horizontal Spacious Kanban Runway (Pure Black & Pure White Luxury Style) */}
      <div className="flex gap-4 overflow-x-auto pb-6 pt-1 items-start min-h-[620px] select-none scrollbar-thin scrollbar-thumb-zinc-300">
        {PIPELINE_STAGES.map((stage, stageIdx) => {
          const stageDeals = deals.filter((d) => d.status === stage.id);
          const stageValue = stageDeals.reduce((sum, d) => sum + (d.estimatedValue || 0), 0);

          return (
            <div
              key={stage.id}
              className="w-[320px] min-w-[320px] shrink-0 rounded-2xl bg-zinc-100/80 border border-zinc-200 flex flex-col max-h-[820px] transition-all shadow-2xs"
            >
              {/* Column Header */}
              <div className="p-4 border-b border-zinc-200 bg-white rounded-t-2xl">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-black text-black flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
                    {stage.title}
                  </span>
                  <span className="text-xs font-mono font-bold text-white px-2 py-0.5 rounded bg-black">
                    {stageDeals.length}
                  </span>
                </div>

                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-sm font-black text-black tabular-nums">
                    {formatCurrency(stageValue)}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                    {stage.tag}
                  </span>
                </div>

                {/* Progress bar line */}
                <div className="w-full bg-zinc-100 h-1 rounded-full mt-2.5 overflow-hidden">
                  <div
                    className={`h-full ${stage.dot}`}
                    style={{ width: `${Math.min(100, (stageIdx + 1) * 20)}%` }}
                  />
                </div>
              </div>

              {/* Deals Scrollable Container */}
              <div className="p-3 space-y-3 overflow-y-auto flex-1 pr-2 max-h-[700px]">
                {stageDeals.length === 0 ? (
                  <div className="py-14 text-center">
                    <div className="w-9 h-9 rounded-xl bg-white border border-zinc-200 text-zinc-300 flex items-center justify-center mx-auto mb-2">
                      <Clock size={16} />
                    </div>
                    <p className="text-xs font-bold text-zinc-500">No leads at this step</p>
                    <p className="text-2xs text-zinc-400 mt-0.5">Advance deals here</p>
                  </div>
                ) : (
                  stageDeals.map((deal) => {
                    const custName =
                      deal.customer?.companyName ||
                      `${deal.customer?.firstName || ''} ${deal.customer?.lastName || ''}` ||
                      'Enterprise Client';
                    const contactName = `${deal.customer?.firstName || ''} ${deal.customer?.lastName || ''}`;
                    const phone = deal.customer?.mobile || '+91 98401 22334';

                    return (
                      <div
                        key={deal._id}
                        onClick={() => onInspectDeal && onInspectDeal(deal)}
                        className="group bg-white p-4 rounded-xl border border-zinc-200 shadow-xs hover:shadow-card hover:border-black transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between"
                      >
                        {/* Top Metadata Strip */}
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider border ${
                              deal.businessEdition === 'HONDA'
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : deal.businessEdition === 'CUMMINS'
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {deal.businessEdition}
                          </span>

                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                deal.priority === 'HIGH'
                                  ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                  : deal.priority === 'MEDIUM'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-zinc-100 text-zinc-600'
                              }`}
                            >
                              {deal.priority}
                            </span>
                            <span className="font-mono text-[10px] font-bold text-zinc-400">
                              {deal.enquiryId}
                            </span>
                          </div>
                        </div>

                        {/* Full Company Name */}
                        <h4
                          className="font-display font-extrabold text-sm text-black group-hover:underline leading-snug"
                          title={custName}
                        >
                          {custName}
                        </h4>

                        {/* Contact Person & Phone */}
                        <div className="flex items-center justify-between text-xs text-zinc-500 mt-1.5 pt-1.5 border-t border-zinc-100">
                          <span className="font-medium text-zinc-800 truncate">{contactName}</span>
                          <a
                            href={`tel:${phone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-2xs font-bold text-black bg-zinc-100 hover:bg-zinc-200 px-2 py-0.5 rounded transition-colors"
                            title={`Call ${phone}`}
                          >
                            <Phone size={10} />
                            <span>{phone}</span>
                          </a>
                        </div>

                        {/* Technical Requirement Box */}
                        <div className="mt-2.5 p-2 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 leading-relaxed font-medium">
                          {deal.requirementDescription}
                        </div>

                        {/* Commercial Value & Interactive Action Bar */}
                        <div className="mt-3.5 pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[9px] uppercase tracking-wider text-zinc-400 block font-bold">
                              Deal Value
                            </span>
                            <span className="font-display font-black text-sm text-black tabular-nums">
                              {formatCurrency(deal.estimatedValue || 0)}
                            </span>
                          </div>

                          {/* Quick Stage Controls (Pure Black Luxury Buttons) */}
                          <div className="flex items-center gap-1">
                            {/* Revert Button (if not first stage) */}
                            {stageIdx > 0 && (
                              <button
                                onClick={(e) => handleRevert(deal._id, deal.status, e)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-black hover:bg-zinc-100 border border-transparent hover:border-zinc-200 transition-colors cursor-pointer"
                                title="Move back to previous stage"
                              >
                                <ChevronLeft size={14} />
                              </button>
                            )}

                            {/* Quote Trigger */}
                            {stage.id === 'QUOTATION_SENT' ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate('/quotations');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-zinc-900 hover:bg-black text-white shadow-xs transition-colors cursor-pointer"
                                title="Open in Quotation Studio"
                              >
                                <FileText size={12} />
                                <span>Quote</span>
                              </button>
                            ) : null}

                            {/* Advance Button (if not won) */}
                            {stage.id !== 'WON' ? (
                              <button
                                onClick={(e) => handleAdvance(deal._id, deal.status, e)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-black hover:bg-zinc-800 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                                title="Advance to next stage"
                              >
                                <span>Advance</span>
                                <ChevronRight size={13} />
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                                <CheckCircle2 size={13} className="text-emerald-600" />
                                Won
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InteractivePipeline3D;
