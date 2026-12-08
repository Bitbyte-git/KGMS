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
  AreaChart,
  Area,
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
            <div key={`item-${index}`} className="flex items-center justify-between text-xs">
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
      ? liveStats.monthlyRevenueTrend.map((row) => ({
        month: row.month,
        cummins: row.cummins ?? row.CUMMINS ?? 0,
        honda: row.honda ?? row.HONDA ?? 0,
        solar: row.solar ?? row.SOLAR ?? 0,
      }))
      : REVENUE_TREND;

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

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* 1. TOP EXECUTIVE COMMAND HEADER (Pure Black Monolith) */}
      <div className="bg-black text-white rounded-2xl p-6 sm:p-7 border border-zinc-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative overflow-hidden">
        <div className="min-w-0 relative z-10">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              SYSTEM ACTIVE
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-2xs text-zinc-400 font-medium">
              KGMS Energy ERP · South India Dealership Operations
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
            Daily Operations Dashboard
          </h1>

          <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Simple, real-time overview of generator sales, customer inquiries, repair workorders, and maintenance contracts.
          </p>
        </div>

        {/* Division Switcher: Clear, Bold, Simple Buttons */}
        <div className="flex items-center gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-xl self-start lg:self-center shrink-0 relative z-10">
          <button
            onClick={() => handleEditionChange('ALL')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${!activeEdition
              ? 'bg-white text-black shadow-sm font-black'
              : 'text-zinc-400 hover:text-white'
              }`}
          >
            All Products
          </button>
          <button
            onClick={() => handleEditionChange('CUMMINS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeEdition === 'CUMMINS'
              ? 'bg-white text-black shadow-sm font-black'
              : 'text-zinc-400 hover:text-white'
              }`}
          >
            Cummins DG
          </button>
          <button
            onClick={() => handleEditionChange('HONDA')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeEdition === 'HONDA'
              ? 'bg-white text-black shadow-sm font-black'
              : 'text-zinc-400 hover:text-white'
              }`}
          >
            Honda Portable
          </button>
          <button
            onClick={() => handleEditionChange('SOLAR')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeEdition === 'SOLAR'
              ? 'bg-white text-black shadow-sm font-black'
              : 'text-zinc-400 hover:text-white'
              }`}
          >
            Solar Plants
          </button>
        </div>
      </div>

      {/* COMPLETE STRUCTURED BUSINESS FLOW STEPPER */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200 shadow-xs">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-black">
            Complete Business Flow (Click any step to open)
          </span>
          <span className="text-[11px] text-zinc-500 font-medium">
            Confirming an order automatically checks & reduces Inventory stock
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { step: '1', title: 'Register Customer', sub: 'Leads & Inquiries', path: '/crm' },
            { step: '2', title: 'Quote & Finalize', sub: 'Revise & Approve', path: '/quotations' },
            { step: '3', title: 'Confirm Order', sub: 'Auto Stock Check', path: '/generator-sales' },
            { step: '4', title: 'Check Inventory', sub: 'Stock & Parts', path: '/inventory' },
            { step: '5', title: 'AMC & Service', sub: 'Warranty & Repairs', path: '/amc-warranty' },
            { step: '6', title: 'Bills & GST', sub: 'Invoices & Reports', path: '/finance' },
          ].map((item) => (
            <button
              key={item.step}
              onClick={() => navigate(item.path)}
              className="p-3 rounded-xl bg-zinc-50 hover:bg-black hover:text-white border border-zinc-200 hover:border-black text-left transition-all cursor-pointer group"
            >
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-black text-white group-hover:bg-white group-hover:text-black text-[10px] font-black mb-1.5">
                {item.step}
              </span>
              <p className="text-xs font-black leading-tight">{item.title}</p>
              <p className="text-[10px] text-zinc-500 group-hover:text-zinc-300 mt-0.5">{item.sub}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 2. "WHAT DO YOU WANT TO DO TODAY?" - 3 BIG, OBVIOUS ACTION BUTTONS */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-black flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-black" />
            Quick Actions — What do you want to do?
          </span>
          <span className="text-2xs text-zinc-400">1-click shortcuts for daily work</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Action 1: New Lead */}
          <button
            onClick={() => navigate('/crm')}
            className="flex items-center gap-3.5 p-3.5 rounded-xl border border-zinc-200 hover:border-black bg-zinc-50/50 hover:bg-white text-left transition-all group cursor-pointer shadow-2xs"
          >
            <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Users size={18} className="text-emerald-400" />
            </div>
            <div>
              <span className="font-extrabold text-xs text-black block">
                Register New Customer Lead
              </span>
              <span className="text-2xs text-zinc-500">
                Save phone inquiries & company details
              </span>
            </div>
            <ArrowRight size={14} className="text-zinc-300 group-hover:text-black ml-auto shrink-0 transition-transform group-hover:translate-x-1" />
          </button>

          {/* Action 2: Quotation */}
          <button
            onClick={() => navigate('/quotations')}
            className="flex items-center gap-3.5 p-3.5 rounded-xl border border-zinc-200 hover:border-black bg-zinc-50/50 hover:bg-white text-left transition-all group cursor-pointer shadow-2xs"
          >
            <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <FileSpreadsheet size={18} className="text-blue-400" />
            </div>
            <div>
              <span className="font-extrabold text-xs text-black block">
                Create Price Quotation
              </span>
              <span className="text-2xs text-zinc-500">
                Calculate generator price + GST
              </span>
            </div>
            <ArrowRight size={14} className="text-zinc-300 group-hover:text-black ml-auto shrink-0 transition-transform group-hover:translate-x-1" />
          </button>

          {/* Action 3: Service */}
          <button
            onClick={() => navigate('/service')}
            className="flex items-center gap-3.5 p-3.5 rounded-xl border border-zinc-200 hover:border-black bg-zinc-50/50 hover:bg-white text-left transition-all group cursor-pointer shadow-2xs"
          >
            <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Wrench size={18} className="text-amber-400" />
            </div>
            <div>
              <span className="font-extrabold text-xs text-black block">
                Book a Repair / Service
              </span>
              <span className="text-2xs text-zinc-500">
                Send a technician to fix equipment
              </span>
            </div>
            <ArrowRight size={14} className="text-zinc-300 group-hover:text-black ml-auto shrink-0 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* 3. THE 4 MAIN BUSINESS PILLARS (Clear, Large, Uncluttered) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Revenue */}
        <div
          onClick={() => navigate('/finance')}
          className="bg-white rounded-2xl p-5 sm:p-6 border border-zinc-200 shadow-xs hover:shadow-card hover:border-black transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 group-hover:text-black">
                Total Sales Revenue (YTD)
              </span>
              <div className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center">
                <TrendingUp size={14} className="text-emerald-400" />
              </div>
            </div>

            <div className="mt-3 mb-1">
              <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block">
                {m.revenue}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                {m.revenueDelta}
              </span>
              <span className="text-2xs text-zinc-500 font-medium">
                Total Billed Invoices
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-2xs text-zinc-600">
            <span>{m.revenueTarget}</span>
            <span className="font-bold text-black">{m.revenueAchieved}</span>
          </div>
        </div>

        {/* Metric 2: Generators Commissioned */}
        <div
          onClick={() => navigate('/generator-sales')}
          className="bg-white rounded-2xl p-5 sm:p-6 border border-zinc-200 shadow-xs hover:shadow-card hover:border-black transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 group-hover:text-black">
                {m.unitsTitle}
              </span>
              <div className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center">
                <Zap size={14} className="text-blue-400" />
              </div>
            </div>

            <div className="mt-3 mb-1">
              <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block">
                {m.unitsValue}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-blue-50 text-blue-800 border border-blue-200">
                {m.unitsDelta}
              </span>
              <span className="text-2xs text-zinc-500 font-medium">
                {m.unitsSub}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center gap-2 text-2xs">
            {m.unitsBadges.map((b) => (
              <span key={b} className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 font-bold">
                {b}
              </span>
            ))}
          </div>
        </div>

        {/* Metric 3: Service Tickets */}
        <div
          onClick={() => navigate('/service')}
          className="bg-white rounded-2xl p-5 sm:p-6 border border-zinc-200 shadow-xs hover:shadow-card hover:border-black transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 group-hover:text-black">
                Repairs & Field Service
              </span>
              <div className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center">
                <Wrench size={14} className="text-amber-400" />
              </div>
            </div>

            <div className="mt-3 mb-1">
              <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block">
                {m.serviceOpen}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-300">
                {m.serviceVisits}
              </span>
              <span className="text-2xs text-zinc-500 font-medium">
                Active Service Orders
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-2xs text-zinc-600">
            <span>{m.serviceOnSite}</span>
            <span className="font-bold text-black">{m.serviceWorkshop}</span>
          </div>
        </div>

        {/* Metric 4: Active AMC */}
        <div
          onClick={() => navigate('/amc-warranty')}
          className="bg-white rounded-2xl p-5 sm:p-6 border border-zinc-200 shadow-xs hover:shadow-card hover:border-black transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500 group-hover:text-black">
                Maintenance Contracts (AMC)
              </span>
              <div className="w-7 h-7 rounded-lg bg-black text-white flex items-center justify-center">
                <ShieldCheck size={14} className="text-emerald-400" />
              </div>
            </div>

            <div className="mt-3 mb-1">
              <span className="font-display text-3xl font-black text-black tracking-tight tabular-nums block">
                {m.amcClients}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-mono font-bold bg-rose-50 text-rose-800 border border-rose-300">
                {m.amcExpiring}
              </span>
              <span className="text-2xs text-zinc-500 font-medium">
                Yearly Regular Contracts
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-2xs text-zinc-600">
            <span>{m.amcRenewalRate}</span>
            <span className="font-bold text-black">{m.amcValue}</span>
          </div>
        </div>
      </div>

      {/* 4. SECONDARY OPERATIONAL METRICS (Clean 4 Companion Badges) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div
          onClick={() => navigate('/crm')}
          className="bg-white p-4 rounded-xl border border-zinc-200 shadow-2xs hover:border-black transition-all cursor-pointer"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
            Customer Inquiries
          </span>
          <span className="font-display text-xl font-black text-black mt-1 block">
            {m.leadsCount}
          </span>
          <span className="text-2xs text-emerald-700 font-bold mt-0.5 block">
            {m.leadsDelta}
          </span>
        </div>

        <div
          onClick={() => navigate('/quotations')}
          className="bg-white p-4 rounded-xl border border-zinc-200 shadow-2xs hover:border-black transition-all cursor-pointer"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
            Quotation Win Rate
          </span>
          <span className="font-display text-xl font-black text-black mt-1 block">
            {m.winRate}
          </span>
          <span className="text-2xs text-zinc-600 font-medium mt-0.5 block">
            {m.winSub}
          </span>
        </div>

        <div
          onClick={() => navigate('/inventory')}
          className="bg-white p-4 rounded-xl border border-zinc-200 shadow-2xs hover:border-black transition-all cursor-pointer"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
            Spare Parts Stock
          </span>
          <span className="font-display text-xl font-black text-black mt-1 block">
            {m.stockValue}
          </span>
          <span className="text-2xs text-rose-700 font-bold mt-0.5 block">
            {m.stockLow}
          </span>
        </div>

        <div
          onClick={() => navigate('/component-lifecycle')}
          className="bg-white p-4 rounded-xl border border-zinc-200 shadow-2xs hover:border-black transition-all cursor-pointer"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block">
            Service Due for Equipment
          </span>
          <span className="font-display text-xl font-black text-black mt-1 block">
            {m.dueCount}
          </span>
          <span className="text-2xs text-amber-700 font-bold mt-0.5 block">
            {m.dueSub}
          </span>
        </div>
      </div>

      {/* 5. 3D DIGITAL TWIN STUDIO GATEWAY (Clear, Simple & Premium) */}
      <div className="bg-black text-white rounded-2xl p-6 sm:p-7 border border-zinc-800 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded bg-zinc-900 text-emerald-400 border border-zinc-800">
              3D Interactive Visual Studio
            </span>
            <span className="text-2xs text-zinc-400 font-medium">
              360° Real-time Equipment Models
            </span>
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
            View Real 3D Generators & Solar Panels
          </h2>

          <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
            Inspect live 3D models of the Cummins C250D5 diesel engine, Honda silent generator, and rooftop solar plant. Rotate 360 degrees and zoom in to explain equipment to your clients easily.
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <button
            onClick={() => navigate('/digital-twin')}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-zinc-100 text-black font-black text-xs transition-all shadow-lg active:scale-95 cursor-pointer"
          >
            <span>Open 3D Studio</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* 6. SALES CHART & BUSINESS BREAKDOWN */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Sales Chart */}
        <div className="bg-white rounded-2xl p-6 lg:col-span-2 border border-zinc-200 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-black tracking-tight">
                Monthly Sales Growth (Last 6 Months)
              </h3>
              <p className="text-2xs text-zinc-500 mt-0.5">
                Total money earned per month across Cummins, Honda, and Solar products
              </p>
            </div>

            <div className="flex items-center gap-3 text-2xs font-semibold shrink-0">
              {(!activeEdition || activeEdition === 'CUMMINS') && (
                <span className="flex items-center gap-1.5 text-zinc-800 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Cummins DG
                </span>
              )}
              {(!activeEdition || activeEdition === 'HONDA') && (
                <span className="flex items-center gap-1.5 text-zinc-800 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Honda Portable
                </span>
              )}
              {(!activeEdition || activeEdition === 'SOLAR') && (
                <span className="flex items-center gap-1.5 text-zinc-800 font-bold">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-600" /> Solar Plants
                </span>
              )}
            </div>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={liveTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="cumminsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="hondaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E11D48" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#E11D48" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="solarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F4F4F5" vertical={false} />
                <XAxis dataKey="month" stroke="#A1A1AA" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#A1A1AA"
                  fontSize={11}
                  tickLine={false}
                  domain={[0, yAxisCeiling]}
                  tickFormatter={(v) => `₹${Math.round(v / 100000)}L`}
                />
                <Tooltip content={<SimpleChartTooltip />} />
                {(!activeEdition || activeEdition === 'CUMMINS') && (
                  <Area
                    type="monotone"
                    dataKey="cummins"
                    name="Cummins DG"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#cumminsGrad)"
                  />
                )}
                {(!activeEdition || activeEdition === 'HONDA') && (
                  <Area
                    type="monotone"
                    dataKey="honda"
                    name="Honda Portable"
                    stroke="#E11D48"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#hondaGrad)"
                  />
                )}
                {(!activeEdition || activeEdition === 'SOLAR') && (
                  <Area
                    type="monotone"
                    dataKey="solar"
                    name="Solar Plants"
                    stroke="#D97706"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#solarGrad)"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Business Share Donut */}
        <div className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="mb-2">
              <h3 className="font-display text-sm font-bold text-black tracking-tight">
                Where does our sales come from?
              </h3>
              <p className="text-2xs text-zinc-500">Share of {displayRevenueShort} earned</p>
            </div>

            <div className="h-44 w-full min-w-0 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={visibleDistribution}
                    innerRadius={50}
                    outerRadius={72}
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
                    itemStyle={{
                      color: '#FFFFFF',
                      fontWeight: 700,
                    }}
                    labelStyle={{
                      color: '#FA8566',
                      fontWeight: 700,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] uppercase font-bold text-zinc-400">
                  {activeEdition ? `${activeEdition} Sales` : 'Total Sales'}
                </span>
                <span className="font-display font-extrabold text-sm text-black">{displayRevenueShort}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-zinc-100 text-xs">
            {visibleDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div>
                  <span className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-zinc-900 font-bold">{item.name}</span>
                  </span>
                  <span className="text-[10px] text-zinc-400 block ml-4.5">{item.desc}</span>
                </div>
                <span className="font-mono font-bold text-black tabular-nums">
                  {item.share}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 7. TODAY'S TASKS & ALERTS (What needs attention today?) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* AMC Renewals Due */}
        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h3 className="font-display text-sm font-bold text-black flex items-center gap-2">
                <ShieldCheck size={16} className="text-black" />
                <span>Customer Maintenance Renewals (Due Soon)</span>
              </h3>
              <p className="text-2xs text-zinc-500">Call these clients to renew their yearly service contract</p>
            </div>
            <button
              onClick={() => navigate('/amc-warranty')}
              className="text-xs text-black font-bold hover:underline"
            >
              View All ({m.amcClients.split(' ')[0]})
            </button>
          </div>

          <div className="space-y-2.5">
            {visibleRenewals.map((r, i) => (
              <div
                key={i}
                className="p-3 bg-zinc-50 rounded-xl border border-zinc-200/80 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-black leading-snug">{r.customer}</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">{r.model}</p>
                  <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 text-2xs font-semibold text-emerald-700 mt-1">
                    <Phone size={10} /> Call Client: {r.phone}
                  </a>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-2xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                    {r.expiry}
                  </span>
                  <p className="text-xs font-mono font-bold text-black mt-1 tabular-nums">
                    {formatCurrency(r.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Generator Part Service Due */}
        <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h3 className="font-display text-sm font-bold text-black flex items-center gap-2">
                <Cpu size={16} className="text-black" />
                <span>Generators Due for Filter & Oil Service</span>
              </h3>
              <p className="text-2xs text-zinc-500">Regular 250-hour B-checks to prevent engine breakdown</p>
            </div>
            <button
              onClick={() => navigate('/component-lifecycle')}
              className="text-xs text-black font-bold hover:underline"
            >
              Manage ({m.dueCount.split(' ')[0]})
            </button>
          </div>

          <div className="space-y-2.5">
            {visibleDueItems.map((c, i) => (
              <div
                key={i}
                className="p-3 bg-zinc-50 rounded-xl border border-zinc-200/80 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-black leading-snug">{c.component}</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">{c.unit}</p>
                </div>
                <span
                  className={`text-2xs font-bold px-2 py-0.5 rounded border ${c.status === 'Immediate'
                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                >
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
