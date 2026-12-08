import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import reportsService from '../../services/reports.service';
import amcWarrantyService from '../../services/amcWarranty.service';
import componentService from '../../services/component.service';
import {
  TrendingUp,
  Zap,
  Wrench,
  ShieldCheck,
  Users,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Package,
  Plus,
  FileSpreadsheet,
  Cpu,
  Layers,
  Sparkles,
  DollarSign,
  Activity,
  ArrowRight,
  Rotate3d,
  BarChart3,
  Calendar,
  Award,
  Filter,
  Check,
  Flame,
  Sun,
  ShieldAlert,
  ChevronRight,
  RefreshCw,
  Phone,
  FileText,
  SlidersHorizontal,
  ExternalLink,
  HelpCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { selectActiveEdition, setActiveEdition, clearActiveEdition } from '../../store/slices/editionSlice';
import { selectUser } from '../../store/slices/authSlice';
import { formatCurrency, formatNumber, formatDate } from '../../utils/formatters';
import { BUSINESS_EDITIONS, EDITION_LABELS } from '../../utils/constants';

// Aggregated monthly sales trajectory
const REVENUE_TREND = [
  { month: 'Jun', honda: 1850000, cummins: 3400000, solar: 950000, total: 6200000 },
  { month: 'Jul', honda: 2100000, cummins: 4200000, solar: 1200000, total: 7500000 },
  { month: 'Aug', honda: 1950000, cummins: 3800000, solar: 1100000, total: 6850000 },
  { month: 'Sep', honda: 2600000, cummins: 5100000, solar: 1450000, total: 9150000 },
  { month: 'Oct', honda: 2900000, cummins: 4900000, solar: 1800000, total: 9600000 },
  { month: 'Nov', honda: 3200000, cummins: 5600000, solar: 2100000, total: 10900000 },
];

const EDITION_DISTRIBUTION = [
  { key: 'CUMMINS', name: 'Cummins Generators', value: 27000000, color: '#2563EB', share: '53.8%', desc: 'Heavy Factory & Hospital DG' },
  { key: 'HONDA', name: 'Honda Inverters', value: 14600000, color: '#E11D48', share: '29.1%', desc: 'Portable Silent Generators' },
  { key: 'SOLAR', name: 'Solar Rooftop Plants', value: 8600000, color: '#D97706', share: '17.1%', desc: 'Solar Energy Systems' },
];

const EDITION_METRICS = {
  ALL: {
    revenue: '₹5,02,00,000',
    revenueShort: '₹5.02 Cr',
    revenueDelta: '+14.8% YoY',
    revenueTarget: 'Target: ₹6.00 Cr',
    revenueAchieved: '83.7% Achieved',
    unitsTitle: 'Generators Sold',
    unitsValue: '48 Units',
    unitsDelta: '+22% this year',
    unitsSub: 'Delivered & Commissioned',
    unitsBadges: ['32 Cummins DG', '16 Honda Silent'],
    serviceOpen: '14 Open',
    serviceVisits: '4 Visits Today',
    serviceOnSite: '4 On-Site at Client',
    serviceWorkshop: '10 In Workshop',
    amcClients: '86 Clients',
    amcExpiring: '7 Expiring Soon',
    amcRenewalRate: 'Renewal Rate: 98.2%',
    amcValue: '₹1.28 Cr Yearly',
    leadsCount: '64 Leads',
    leadsDelta: '+8 New calls this week',
    winRate: '42.5% Deals Won',
    winSub: '12 quotes converted to sales',
    stockValue: '₹1,84,00,000',
    stockLow: '5 items low in warehouse',
    dueCount: '11 Units Due',
    dueSub: 'Oil, filter & PM check needed',
  },
  CUMMINS: {
    revenue: '₹2,70,00,000',
    revenueShort: '₹2.70 Cr',
    revenueDelta: '+16.2% YoY',
    revenueTarget: 'Target: ₹3.20 Cr',
    revenueAchieved: '84.4% Achieved',
    unitsTitle: 'Cummins DG Sold',
    unitsValue: '32 Units',
    unitsDelta: '+24% this year',
    unitsSub: 'Heavy Industrial & Hospital DG',
    unitsBadges: ['22 C250D5 Silent', '10 C500D5 Prime'],
    serviceOpen: '8 Open',
    serviceVisits: '3 Visits Today',
    serviceOnSite: '3 On-Site at Client',
    serviceWorkshop: '5 In Workshop',
    amcClients: '54 Clients',
    amcExpiring: '4 Expiring Soon',
    amcRenewalRate: 'Renewal Rate: 98.8%',
    amcValue: '₹92.4 L Yearly',
    leadsCount: '34 Leads',
    leadsDelta: '+5 New calls this week',
    winRate: '45.2% Deals Won',
    winSub: '7 quotes converted to sales',
    stockValue: '₹1,24,00,000',
    stockLow: '3 items low in warehouse',
    dueCount: '7 Generators Due',
    dueSub: '250h/500h B-Check & LF9009 due',
  },
  HONDA: {
    revenue: '₹1,46,00,000',
    revenueShort: '₹1.46 Cr',
    revenueDelta: '+12.5% YoY',
    revenueTarget: 'Target: ₹1.75 Cr',
    revenueAchieved: '83.4% Achieved',
    unitsTitle: 'Honda Portable Sold',
    unitsValue: '16 Units',
    unitsDelta: '+18% this year',
    unitsSub: 'Silent Inverter Generators',
    unitsBadges: ['10 EU70is Silent', '6 EU30is / EU22i'],
    serviceOpen: '4 Open',
    serviceVisits: '1 Visit Today',
    serviceOnSite: '1 On-Site at Client',
    serviceWorkshop: '3 In Workshop',
    amcClients: '24 Clients',
    amcExpiring: '2 Expiring Soon',
    amcRenewalRate: 'Renewal Rate: 97.1%',
    amcValue: '₹22.6 L Yearly',
    leadsCount: '21 Leads',
    leadsDelta: '+2 New calls this week',
    winRate: '39.4% Deals Won',
    winSub: '3 quotes converted to sales',
    stockValue: '₹32,00,000',
    stockLow: '1 item low in warehouse',
    dueCount: '3 Generators Due',
    dueSub: 'Spark plug & 10W-30 oil due',
  },
  SOLAR: {
    revenue: '₹86,00,000',
    revenueShort: '₹86.0 L',
    revenueDelta: '+19.4% YoY',
    revenueTarget: 'Target: ₹1.05 Cr',
    revenueAchieved: '81.9% Achieved',
    unitsTitle: 'Solar Plants Installed',
    unitsValue: '12 Plants',
    unitsDelta: '+28% this year',
    unitsSub: 'Commercial Rooftop & Hybrid PV',
    unitsBadges: ['8 Rooftop 50kW', '4 Hybrid BESS'],
    serviceOpen: '2 Open',
    serviceVisits: '0 Visits Today',
    serviceOnSite: '0 On-Site at Client',
    serviceWorkshop: '2 In Workshop',
    amcClients: '8 Clients',
    amcExpiring: '1 Expiring Soon',
    amcRenewalRate: 'Renewal Rate: 96.5%',
    amcValue: '₹13.0 L Yearly',
    leadsCount: '9 Leads',
    leadsDelta: '+1 New call this week',
    winRate: '40.0% Deals Won',
    winSub: '2 quotes converted to sales',
    stockValue: '₹28,00,000',
    stockLow: '1 item low in warehouse',
    dueCount: '1 Plant Due',
    dueSub: 'Inverter & array cleaning due',
  },
};

const AMC_RENEWAL_ITEMS = [
  { edition: 'CUMMINS', customer: 'Apollo Specialty Hospitals', phone: '+91 98401 82736', model: '2x Cummins C250D5 DG', expiry: 'Due in 5 days', amount: 85000 },
  { edition: 'CUMMINS', customer: 'ITC Grand Chola Luxury Hotel', phone: '+91 98410 29384', model: 'Cummins C500D5 Heavy DG', expiry: 'Due in 12 days', amount: 120000 },
  { edition: 'HONDA', customer: 'PSG & Sons Charities', phone: '+91 98422 19283', model: 'Honda EU70is Generator Fleet', expiry: 'Due in 18 days', amount: 48000 },
  { edition: 'SOLAR', customer: 'GreenField Agri Cold Storage', phone: '+91 98428 19283', model: 'SolarGrid-Pro 50kW Hybrid Array', expiry: 'Due in 21 days', amount: 65000 },
];

const COMPONENT_DUE_ITEMS = [
  { edition: 'CUMMINS', component: 'Engine Oil Change (Valvoline 15W40)', unit: 'Cummins C500D5 at Matrix Logistics', status: 'Immediate' },
  { edition: 'CUMMINS', component: 'Lube Oil Filter Replacement (LF9009)', unit: 'Cummins C250D5 at Apollo Hospital', status: 'Due Soon' },
  { edition: 'HONDA', component: 'Spark Plug & Air Filter Kit', unit: 'Honda EU70is at Grand Palace Hotel', status: 'Inspect' },
  { edition: 'SOLAR', component: 'String Inverter DC Surge Arrestor Check', unit: 'SolarGrid-Pro 50kW at GreenField Farms', status: 'Due Soon' },
];

// Simple, High-Contrast Tooltip
const SimpleChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const total = payload.reduce((sum, p) => sum + (p.value || 0), 0);
    return (
      <div className="bg-black text-white p-3.5 rounded-xl shadow-2xl border border-zinc-800 text-xs min-w-[200px]">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-2">
          <span className="font-bold text-zinc-300">{label} Sales</span>
          <span className="font-mono text-2xs text-emerald-400 font-bold">{formatCurrency(total)}</span>
        </div>
        <div className="space-y-1.5 font-sans">
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-2 text-zinc-300">
                <span className="w-2 h-2 rounded-xs" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}</span>
              </span>
              <span className="font-mono font-bold text-white tabular-nums">
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const activeEdition = useSelector(selectActiveEdition);
  const editionKey = activeEdition || 'ALL';
  const [liveStats, setLiveStats] = useState(null);
  const [liveRenewals, setLiveRenewals] = useState([]);
  const [liveDueAlerts, setLiveDueAlerts] = useState([]);

  useEffect(() => {
    let mounted = true;
    const params = activeEdition ? { division: activeEdition, edition: activeEdition } : {};
    Promise.all([
      reportsService.getDashboard(params).catch(() => null),
      amcWarrantyService.getUpcomingRenewals({ ...params, limit: 4 }).catch(() => null),
      componentService.getDueAlerts({ ...params, limit: 4 }).catch(() => null),
    ]).then(([dashRes, amcRes, dueRes]) => {
      if (!mounted) return;
      if (dashRes?.data) setLiveStats(dashRes.data);
      if (Array.isArray(amcRes?.data) && amcRes.data.length > 0) {
        setLiveRenewals(
          amcRes.data.map((c) => ({
            edition: c.businessEdition || 'CUMMINS',
            customer: c.customer?.companyName || c.customer?.firstName || 'Client',
            phone: c.customer?.phone || 'N/A',
            model: c.generator?.modelName || c.contractNumber,
            expiry: c.endDate ? `Due ${formatDate(c.endDate)}` : 'Renewal Due',
            amount: c.contractValue || 0,
          }))
        );
      } else {
        setLiveRenewals([]);
      }
      if (Array.isArray(dueRes?.data) && dueRes.data.length > 0) {
        setLiveDueAlerts(
          dueRes.data.map((d) => ({
            edition: d.businessEdition || 'CUMMINS',
            component: d.componentMaster?.name || d.componentName || 'Component',
            unit: `${d.generator?.serialNumber || 'Unit'} at ${d.customer?.companyName || 'Client'}`,
            status: d.status === 'OVERDUE' ? 'Immediate' : 'Due Soon',
          }))
        );
      } else {
        setLiveDueAlerts([]);
      }
    });
    return () => {
      mounted = false;
    };
  }, [activeEdition]);

  const baseMetrics = EDITION_METRICS[editionKey] || EDITION_METRICS.ALL;
  const kpis = liveStats?.kpis;
  const m = kpis
    ? {
      ...baseMetrics,
      revenue:
        typeof kpis.totalRevenue === 'number' && kpis.totalRevenue > 0
          ? `₹${kpis.totalRevenue.toLocaleString('en-IN')}`
          : baseMetrics.revenue,
      unitsSold:
        typeof kpis.generatorsSold === 'number' && kpis.generatorsSold > 0
          ? `${kpis.generatorsSold} Units`
          : baseMetrics.unitsSold,
      openService:
        typeof kpis.activeServiceTickets === 'number'
          ? `${kpis.activeServiceTickets} Open`
          : baseMetrics.openService,
      amcActive:
        typeof kpis.activeAmcContracts === 'number' && kpis.activeAmcContracts > 0
          ? `${kpis.activeAmcContracts} Clients`
          : baseMetrics.amcActive,
    }
    : baseMetrics;

  const visibleRenewals =
    liveRenewals.length > 0
      ? liveRenewals
      : activeEdition
        ? AMC_RENEWAL_ITEMS.filter((item) => item.edition === activeEdition)
        : AMC_RENEWAL_ITEMS.slice(0, 3);
  const visibleDueItems =
    liveDueAlerts.length > 0
      ? liveDueAlerts
      : activeEdition
        ? COMPONENT_DUE_ITEMS.filter((item) => item.edition === activeEdition)
        : COMPONENT_DUE_ITEMS.slice(0, 3);
  const liveTrendData =
    Array.isArray(liveStats?.monthlyRevenueTrend) && liveStats.monthlyRevenueTrend.length > 0
      ? liveStats.monthlyRevenueTrend.map((row) => {
          const cummins = row.cummins ?? row.CUMMINS ?? 0;
          const honda = row.honda ?? row.HONDA ?? 0;
          const solar = row.solar ?? row.SOLAR ?? 0;
          const total =
            activeEdition === 'CUMMINS'
              ? cummins
              : activeEdition === 'HONDA'
              ? honda
              : activeEdition === 'SOLAR'
              ? solar
              : cummins + honda + solar;
          return { month: row.month, cummins, honda, solar, total };
        })
      : REVENUE_TREND.map((row) => ({
          ...row,
          total:
            activeEdition === 'CUMMINS'
              ? row.cummins
              : activeEdition === 'HONDA'
              ? row.honda
              : activeEdition === 'SOLAR'
              ? row.solar
              : (row.cummins || 0) + (row.honda || 0) + (row.solar || 0),
        }));

  const yAxisMax = Math.max(
    1000000,
    ...liveTrendData.flatMap((d) => [d.cummins || 0, d.honda || 0, d.solar || 0])
  );
  const yAxisCeiling = Math.ceil(yAxisMax / 1000000) * 1000000;

  const liveDistributionBase = (() => {
    const revByEd = liveStats?.revenueByEdition;
    if (!Array.isArray(revByEd) || revByEd.length === 0) return EDITION_DISTRIBUTION;
    const total = revByEd.reduce((s, r) => s + (r.value || 0), 0);
    if (total <= 0) return EDITION_DISTRIBUTION;
    return EDITION_DISTRIBUTION.map((ed) => {
      const match = revByEd.find((r) => r.name === ed.key);
      const val = match ? match.value : 0;
      const pct = ((val / total) * 100).toFixed(1);
      return { ...ed, value: val, share: `${pct}%` };
    });
  })();

  const visibleDistribution = activeEdition
    ? liveDistributionBase.filter((item) => item.key === activeEdition)
    : liveDistributionBase;

  const visibleRevenueTotal = visibleDistribution.reduce((s, d) => s + (d.value || 0), 0);
  const formatShortInr = (val) => {
    if (!val || val <= 0) return '₹0';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
    return formatCurrency(val);
  };
  const displayRevenueShort =
    visibleRevenueTotal > 0 ? formatShortInr(visibleRevenueTotal) : m.revenueShort;

  const handleEditionChange = (ed) => {
    if (ed === 'ALL') dispatch(clearActiveEdition());
    else dispatch(setActiveEdition(ed));
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Administrator';
  const [attentionTab, setAttentionTab] = useState('renewals');
  const achievedPct = (() => {
    const match = String(m.revenueAchieved || '').match(/([\d.]+)%/);
    return match ? Math.min(100, Math.max(8, Number(match[1]))) : 82;
  })();

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* 1. CLEAN EDITORIAL GREETING & DIVISION SWITCHER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
            {greeting}, {fullName}
          </h1>
          <p className="text-xs text-[#71717A] mt-1">
            Monitor dealership revenue, generator orders, field service, and stock in one view.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-[#E8E9EC] rounded-full shadow-2xs">
            {[
              { key: 'ALL', label: 'All Divisions' },
              { key: 'CUMMINS', label: 'Cummins' },
              { key: 'HONDA', label: 'Honda' },
              { key: 'SOLAR', label: 'Solar' },
            ].map((ed) => {
              const isSelected = ed.key === 'ALL' ? !activeEdition : activeEdition === ed.key;
              return (
                <button
                  key={ed.key}
                  onClick={() => handleEditionChange(ed.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1E1E1E] text-white shadow-xs'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  {ed.label}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => navigate('/crm')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
          >
            <Plus size={14} />
            <span>New Lead</span>
          </button>
        </div>
      </div>

      {/* 2. TOP 2-COLUMN BENTO ROW (Spacious 6 + 6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card 1 (6 cols): Total Revenue & Division Wallets */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#E8E9EC] shadow-xs flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#71717A]">Total Sales Revenue</span>
              <span className="text-[11px] font-mono font-semibold text-[#22C55E]">
                {m.revenueDelta}
              </span>
            </div>

            <div className="mt-2">
              <span className="font-display text-3xl sm:text-[32px] font-extrabold text-[#18181B] tracking-tight tabular-nums block">
                {m.revenue}
              </span>
              <span className="text-[11px] text-[#71717A] mt-1 block">
                Billed across {activeEdition ? EDITION_LABELS[activeEdition] : 'all 3 divisions'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-5">
              <button
                onClick={() => navigate('/quotations')}
                className="py-2.5 px-4 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <FileSpreadsheet size={13} />
                <span>Create Quote</span>
              </button>
              <button
                onClick={() => navigate('/order-tracker')}
                className="py-2.5 px-4 rounded-full bg-white hover:bg-[#F2F3F5] text-[#18181B] border border-[#E8E9EC] hover:border-[#1E1E1E] text-xs font-semibold transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <Activity size={13} />
                <span>Track Deals</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8E9EC]">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#71717A] mb-2.5">
              <span>Divisions</span>
              <span>Share of total</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {liveDistributionBase.map((divItem) => (
                <button
                  key={divItem.key}
                  onClick={() => handleEditionChange(activeEdition === divItem.key ? 'ALL' : divItem.key)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    activeEdition === divItem.key
                      ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                      : 'bg-[#F2F3F5] hover:bg-white border-transparent hover:border-[#1E1E1E] text-[#18181B]'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-75 block">
                    {divItem.key}
                  </span>
                  <span className="font-mono text-sm font-bold block mt-1">{divItem.share}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#22C55E] mt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" /> Active
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2 (6 cols): 2x2 Clean Metric Tiles */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => navigate('/finance')}
            className="text-left p-4 rounded-2xl bg-gradient-to-br from-[#F25C38] to-[#FA8566] text-white shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white/90">Division Total</span>
              <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <TrendingUp size={13} className="text-white" />
              </span>
            </div>
            <div className="mt-5">
              <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums block">
                {displayRevenueShort}
              </span>
              <span className="text-[11px] font-medium text-white/85 mt-1 block truncate">
                {m.revenueDelta}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/generator-sales')}
            className="text-left p-4 rounded-2xl bg-[#F2F3F5] border border-transparent hover:border-[#1E1E1E] hover:bg-white transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#71717A]">Units Sold</span>
              <span className="w-7 h-7 rounded-full bg-white border border-[#E8E9EC] flex items-center justify-center shrink-0">
                <Zap size={13} className="text-[#18181B]" />
              </span>
            </div>
            <div className="mt-5">
              <span className="font-display text-2xl font-extrabold text-[#18181B] tracking-tight tabular-nums block">
                {m.unitsValue}
              </span>
              <span className="text-[11px] font-semibold text-[#22C55E] mt-1 block truncate">
                {m.unitsDelta}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/service')}
            className="text-left p-4 rounded-2xl bg-[#F2F3F5] border border-transparent hover:border-[#1E1E1E] hover:bg-white transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#71717A]">Open Repairs</span>
              <span className="w-7 h-7 rounded-full bg-white border border-[#E8E9EC] flex items-center justify-center shrink-0">
                <Wrench size={13} className="text-[#F59E0B]" />
              </span>
            </div>
            <div className="mt-5">
              <span className="font-display text-2xl font-extrabold text-[#18181B] tracking-tight tabular-nums block">
                {m.serviceOpen}
              </span>
              <span className="text-[11px] font-semibold text-[#F59E0B] mt-1 block truncate">
                {m.serviceVisits}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/amc-warranty')}
            className="text-left p-4 rounded-2xl bg-[#F2F3F5] border border-transparent hover:border-[#1E1E1E] hover:bg-white transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#71717A]">AMC Clients</span>
              <span className="w-7 h-7 rounded-full bg-white border border-[#E8E9EC] flex items-center justify-center shrink-0">
                <ShieldCheck size={13} className="text-[#22C55E]" />
              </span>
            </div>
            <div className="mt-5">
              <span className="font-display text-2xl font-extrabold text-[#18181B] tracking-tight tabular-nums block">
                {m.amcClients}
              </span>
              <span className="text-[11px] font-semibold text-[#EF4444] mt-1 block truncate">
                {m.amcExpiring}
              </span>
            </div>
          </button>
        </div>

      </div>

      {/* 3. FULL-WIDTH DETAILED MONTHLY REVENUE GRAPHICAL CHART */}
      <div className="w-full bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E9EC] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-base font-bold text-[#18181B]">
              Monthly Revenue & Division Comparison (Last 6 Months)
            </h3>
            <p className="text-xs text-[#71717A] mt-0.5">
              Detailed month-by-month sales performance across Cummins DG, Honda Portable, and Solar Plants
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#18181B]">
            {(!activeEdition || activeEdition === 'CUMMINS') && (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-900">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> Cummins DG
              </span>
            )}
            {(!activeEdition || activeEdition === 'HONDA') && (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF1ED] text-[#9A3412]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F25C38]" /> Honda Portable
              </span>
            )}
            {(!activeEdition || activeEdition === 'SOLAR') && (
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" /> Solar Plants
              </span>
            )}
          </div>
        </div>

        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={liveTrendData} margin={{ top: 14, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E9EC" vertical={false} />
              <XAxis dataKey="month" stroke="#71717A" fontSize={12} tickLine={false} axisLine={{ stroke: '#E8E9EC' }} />
              <YAxis
                stroke="#71717A"
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: '#E8E9EC' }}
                domain={[0, yAxisCeiling]}
                tickFormatter={(v) => `₹${Math.round(v / 100000)}L`}
              />
              <Tooltip content={<SimpleChartTooltip />} />
              {(!activeEdition || activeEdition === 'CUMMINS') && (
                <Line
                  type="monotone"
                  dataKey="cummins"
                  name="Cummins DG"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#FFFFFF', stroke: '#2563EB', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#2563EB', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              )}
              {(!activeEdition || activeEdition === 'HONDA') && (
                <Line
                  type="monotone"
                  dataKey="honda"
                  name="Honda Portable"
                  stroke="#F25C38"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#FFFFFF', stroke: '#F25C38', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#F25C38', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              )}
              {(!activeEdition || activeEdition === 'SOLAR') && (
                <Line
                  type="monotone"
                  dataKey="solar"
                  name="Solar Plants"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#FFFFFF', stroke: '#10B981', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#10B981', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. LOWER BENTO ROW: GOAL + SHARE + CLEAN OPERATIONS TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left (4 cols): Annual Target Progress + Sales Share Donut + 3D Studio */}
        <div className="lg:col-span-4 space-y-5 flex flex-col justify-between">
          <div className="bg-white rounded-3xl p-6 border border-[#E8E9EC] shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-[#18181B]">Annual Revenue Goal</span>
              <span className="text-xs font-mono font-bold text-[#F25C38]">{achievedPct}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#F2F3F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F25C38] to-[#FA8566]"
                style={{ width: `${achievedPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs mt-2.5">
              <span className="font-semibold text-[#18181B]">{m.revenue}</span>
              <span className="text-[#71717A]">{m.revenueTarget}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#E8E9EC] shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-display text-sm font-bold text-[#18181B]">
                  Sales Breakdown
                </h3>
                <p className="text-[11px] text-[#71717A]">Share of {displayRevenueShort}</p>
              </div>
              <button
                onClick={() => navigate('/digital-twin')}
                className="px-3 py-1.5 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <Rotate3d size={12} />
                <span>3D Studio</span>
              </button>
            </div>

            <div className="h-36 w-full min-w-0 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={visibleDistribution}
                    innerRadius={44}
                    outerRadius={62}
                    paddingAngle={visibleDistribution.length > 1 ? 4 : 0}
                    dataKey="value"
                  >
                    {visibleDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [formatCurrency(val), name]}
                    contentStyle={{
                      backgroundColor: '#1E1E1E',
                      color: '#FFFFFF',
                      borderRadius: '10px',
                      border: '1px solid #3F3F46',
                      fontSize: '12px',
                      padding: '8px 12px',
                    }}
                    itemStyle={{ color: '#FFFFFF', fontWeight: 700 }}
                    labelStyle={{ color: '#FA8566', fontWeight: 700 }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] uppercase font-bold text-[#71717A]">
                  {activeEdition || 'Total'}
                </span>
                <span className="font-display font-bold text-sm text-[#18181B]">{displayRevenueShort}</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-3 border-t border-[#E8E9EC] text-xs">
              {visibleDistribution.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-[#18181B] font-medium">{item.name}</span>
                  </span>
                  <span className="font-mono font-bold text-[#18181B] tabular-nums">{item.share}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right (8 cols): Clean Operations Table (Inspired by Reference Recent Activities) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-[#E8E9EC] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#18181B]">
                  Upcoming Renewals & Service Queue
                </h3>
                <p className="text-xs text-[#71717A]">
                  Priority customer follow-ups and equipment due for maintenance
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F2F3F5] border border-[#E8E9EC]">
                  <button
                    type="button"
                    onClick={() => setAttentionTab('renewals')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      attentionTab === 'renewals' ? 'bg-[#1E1E1E] text-white' : 'text-[#71717A] hover:text-[#18181B]'
                    }`}
                  >
                    AMC Renewals ({visibleRenewals.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttentionTab('parts')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      attentionTab === 'parts' ? 'bg-[#1E1E1E] text-white' : 'text-[#71717A] hover:text-[#18181B]'
                    }`}
                  >
                    Parts Due ({visibleDueItems.length})
                  </button>
                </div>
                <button
                  onClick={() => navigate(attentionTab === 'renewals' ? '/amc-warranty' : '/component-lifecycle')}
                  className="px-3 py-1.5 rounded-full border border-[#E8E9EC] hover:border-[#1E1E1E] text-xs font-semibold text-[#18181B] transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              {attentionTab === 'renewals' ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F2F3F5] text-[11px] font-semibold text-[#71717A] uppercase tracking-wider">
                      <th className="py-2.5 px-4 rounded-l-xl">Customer</th>
                      <th className="py-2.5 px-4">Equipment / Contract</th>
                      <th className="py-2.5 px-4">Value</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 rounded-r-xl text-right">Contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E9EC] text-xs">
                    {visibleRenewals.map((r, i) => (
                      <tr key={i} className="hover:bg-[#F7F7F7] transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#18181B]">{r.customer}</td>
                        <td className="py-3.5 px-4 text-[#71717A]">{r.model}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#18181B] tabular-nums">{formatCurrency(r.amount)}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#EF4444]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                            {r.expiry}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 font-semibold text-[#22C55E] hover:underline">
                            <Phone size={11} /> {r.phone}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F2F3F5] text-[11px] font-semibold text-[#71717A] uppercase tracking-wider">
                      <th className="py-2.5 px-4 rounded-l-xl">Component / Service</th>
                      <th className="py-2.5 px-4">Generator & Client</th>
                      <th className="py-2.5 px-4 rounded-r-xl text-right">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E9EC] text-xs">
                    {visibleDueItems.map((c, i) => (
                      <tr key={i} className="hover:bg-[#F7F7F7] transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#18181B]">{c.component}</td>
                        <td className="py-3.5 px-4 text-[#71717A]">{c.unit}</td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 font-semibold ${c.status === 'Immediate' ? 'text-[#EF4444]' : 'text-[#F59E0B]'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${c.status === 'Immediate' ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'}`} />
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-[#E8E9EC] flex flex-wrap items-center justify-between gap-2 text-xs text-[#71717A]">
            <span>
              Inquiries: <strong className="text-[#18181B]">{m.leadsCount}</strong> · Win Rate: <strong className="text-[#18181B]">{m.winRate}</strong> · Stock Value: <strong className="text-[#18181B] font-mono">{m.stockValue}</strong>
            </span>
            <button
              onClick={() => navigate('/reports')}
              className="font-semibold text-[#18181B] hover:text-[#F25C38] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Open Full Reports</span>
              <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
