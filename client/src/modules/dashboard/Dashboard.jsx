import { useState, useEffect, useMemo } from 'react';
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
  Plus,
  FileSpreadsheet,
  Activity,
  ArrowRight,
  ArrowUpRight,
  Rotate3d,
  Phone,
  Search,
  RefreshCw,
  Calendar,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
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
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';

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
  { key: 'HONDA', name: 'Honda Inverters', value: 14600000, color: '#F25C38', share: '29.1%', desc: 'Portable Silent Generators' },
  { key: 'SOLAR', name: 'Solar Rooftop Plants', value: 8600000, color: '#10B981', share: '17.1%', desc: 'Solar Energy Systems' },
];

const DIVISION_HARDWARE_CARDS = {
  ALL: {
    badge: 'FLAGSHIP FLEET',
    title: 'Cummins C250D5 · 250 kVA',
    subtitle: 'Active Telemetry & 3D Digital Twin',
    serial: 'FLEET · 48 UNITS',
    warranty: '98.2% SLA',
  },
  CUMMINS: {
    badge: 'HEAVY INDUSTRIAL',
    title: 'Cummins C250D5 / C500D5',
    subtitle: 'Acoustic Enclosure & Prime Power DG',
    serial: '32 ACTIVE UNITS',
    warranty: '2-YR OEM',
  },
  HONDA: {
    badge: 'SILENT PORTABLE',
    title: 'Honda EU70is Inverter',
    subtitle: 'Eco-Throttle Fuel-Injected Silent Set',
    serial: '16 ACTIVE UNITS',
    warranty: '2-YR OEM',
  },
  SOLAR: {
    badge: 'HYBRID BESS',
    title: 'SolarGrid-Pro 50kW',
    subtitle: 'Rooftop PV Array & Smart String Inverter',
    serial: '12 ACTIVE PLANTS',
    warranty: '5-YR PERF',
  },
};

const EDITION_METRICS = {
  ALL: {
    revenue: '₹5,02,00,000',
    revenueShort: '₹5.02 Cr',
    revenueDelta: '+14.8% YoY',
    revenueTarget: 'Target: ₹6.00 Cr',
    revenueAchieved: '83.7% Achieved',
    unitsValue: '48 Units',
    unitsDelta: '+22% this year',
    serviceOpen: '14 Open',
    serviceVisits: '4 Visits Today',
    amcClients: '86 Clients',
    amcExpiring: '7 Expiring Soon',
    leadsCount: '64 Leads',
    winRate: '42.5% Deals Won',
    stockValue: '₹1,84,00,000',
  },
  CUMMINS: {
    revenue: '₹2,70,00,000',
    revenueShort: '₹2.70 Cr',
    revenueDelta: '+16.2% YoY',
    revenueTarget: 'Target: ₹3.20 Cr',
    revenueAchieved: '84.4% Achieved',
    unitsValue: '32 Units',
    unitsDelta: '+24% this year',
    serviceOpen: '8 Open',
    serviceVisits: '3 Visits Today',
    amcClients: '54 Clients',
    amcExpiring: '4 Expiring Soon',
    leadsCount: '34 Leads',
    winRate: '45.2% Deals Won',
    stockValue: '₹1,24,00,000',
  },
  HONDA: {
    revenue: '₹1,46,00,000',
    revenueShort: '₹1.46 Cr',
    revenueDelta: '+12.5% YoY',
    revenueTarget: 'Target: ₹1.75 Cr',
    revenueAchieved: '83.4% Achieved',
    unitsValue: '16 Units',
    unitsDelta: '+18% this year',
    serviceOpen: '4 Open',
    serviceVisits: '1 Visit Today',
    amcClients: '24 Clients',
    amcExpiring: '2 Expiring Soon',
    leadsCount: '21 Leads',
    winRate: '39.4% Deals Won',
    stockValue: '₹32,00,000',
  },
  SOLAR: {
    revenue: '₹86,00,000',
    revenueShort: '₹86.0 L',
    revenueDelta: '+19.4% YoY',
    revenueTarget: 'Target: ₹1.05 Cr',
    revenueAchieved: '81.9% Achieved',
    unitsValue: '12 Plants',
    unitsDelta: '+28% this year',
    serviceOpen: '2 Open',
    serviceVisits: '0 Visits Today',
    amcClients: '8 Clients',
    amcExpiring: '1 Expiring Soon',
    leadsCount: '9 Leads',
    winRate: '40.0% Deals Won',
    stockValue: '₹28,00,000',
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

const SimpleChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const total = payload.reduce((sum, p) => sum + (p.value || 0), 0);
    return (
      <div className="bg-[#1E1E1E] text-white p-3.5 rounded-2xl shadow-2xl border border-zinc-800 text-xs min-w-[210px]">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-2">
          <span className="font-bold text-zinc-300">{label} Revenue</span>
          <span className="font-mono text-[11px] text-[#22C55E] font-bold">{formatCurrency(total)}</span>
        </div>
        <div className="space-y-1.5 font-sans">
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-2 text-zinc-300">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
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
  const [refreshing, setRefreshing] = useState(false);

  // Interactive UI controls
  const [chartType, setChartType] = useState('area'); // 'area' | 'line'
  const [chartRange, setChartRange] = useState('6M'); // '3M' | '6M'
  const [visibleSeries, setVisibleSeries] = useState({
    cummins: true,
    honda: true,
    solar: true,
  });
  const [goalMode, setGoalMode] = useState('ANNUAL'); // 'ANNUAL' | 'QUARTERLY'
  const [hoveredSlice, setHoveredSlice] = useState(null);
  const [attentionTab, setAttentionTab] = useState('renewals');
  const [queueSearch, setQueueSearch] = useState('');

  const loadDashboard = async () => {
    setRefreshing(true);
    const params = activeEdition ? { division: activeEdition, edition: activeEdition } : {};
    try {
      const [dashRes, amcRes, dueRes] = await Promise.all([
        reportsService.getDashboard(params).catch(() => null),
        amcWarrantyService.getUpcomingRenewals({ ...params, limit: 6 }).catch(() => null),
        componentService.getDueAlerts({ ...params, limit: 6 }).catch(() => null),
      ]);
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
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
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
        unitsValue:
          typeof kpis.generatorsSold === 'number' && kpis.generatorsSold > 0
            ? `${kpis.generatorsSold} Units`
            : baseMetrics.unitsValue,
        serviceOpen:
          typeof kpis.activeServiceTickets === 'number'
            ? `${kpis.activeServiceTickets} Open`
            : baseMetrics.serviceOpen,
        amcClients:
          typeof kpis.activeAmcContracts === 'number' && kpis.activeAmcContracts > 0
            ? `${kpis.activeAmcContracts} Clients`
            : baseMetrics.amcClients,
      }
    : baseMetrics;

  const baseRenewals =
    liveRenewals.length > 0
      ? liveRenewals
      : activeEdition
        ? AMC_RENEWAL_ITEMS.filter((item) => item.edition === activeEdition)
        : AMC_RENEWAL_ITEMS;

  const baseDueItems =
    liveDueAlerts.length > 0
      ? liveDueAlerts
      : activeEdition
        ? COMPONENT_DUE_ITEMS.filter((item) => item.edition === activeEdition)
        : COMPONENT_DUE_ITEMS;

  const visibleRenewals = useMemo(() => {
    if (!queueSearch.trim()) return baseRenewals;
    const q = queueSearch.trim().toLowerCase();
    return baseRenewals.filter(
      (r) =>
        String(r.customer || '').toLowerCase().includes(q) ||
        String(r.model || '').toLowerCase().includes(q) ||
        String(r.edition || '').toLowerCase().includes(q)
    );
  }, [baseRenewals, queueSearch]);

  const visibleDueItems = useMemo(() => {
    if (!queueSearch.trim()) return baseDueItems;
    const q = queueSearch.trim().toLowerCase();
    return baseDueItems.filter(
      (c) =>
        String(c.component || '').toLowerCase().includes(q) ||
        String(c.unit || '').toLowerCase().includes(q) ||
        String(c.status || '').toLowerCase().includes(q)
    );
  }, [baseDueItems, queueSearch]);

  const fullTrendData =
    Array.isArray(liveStats?.monthlyRevenueTrend) && liveStats.monthlyRevenueTrend.length > 0
      ? liveStats.monthlyRevenueTrend.map((row) => {
          const cummins = row.cummins ?? row.CUMMINS ?? 0;
          const honda = row.honda ?? row.HONDA ?? 0;
          const solar = row.solar ?? row.SOLAR ?? 0;
          return { month: row.month, cummins, honda, solar, total: cummins + honda + solar };
        })
      : REVENUE_TREND;

  const liveTrendData = chartRange === '3M' ? fullTrendData.slice(-3) : fullTrendData;

  const yAxisMax = Math.max(
    1000000,
    ...liveTrendData.flatMap((d) => [
      visibleSeries.cummins ? d.cummins || 0 : 0,
      visibleSeries.honda ? d.honda || 0 : 0,
      visibleSeries.solar ? d.solar || 0 : 0,
    ])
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

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.cummins && !next.honda && !next.solar) return prev;
      return next;
    });
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Administrator';
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const achievedPct = (() => {
    const match = String(m.revenueAchieved || '').match(/([\d.]+)%/);
    const base = match ? Math.min(100, Math.max(8, Number(match[1]))) : 82;
    return goalMode === 'QUARTERLY' ? Math.min(100, Math.round(base * 1.08)) : base;
  })();

  const hardwareCard = DIVISION_HARDWARE_CARDS[editionKey] || DIVISION_HARDWARE_CARDS.ALL;

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden pb-6">
      {/* 1. EDITORIAL HEADER & INTERACTIVE DIVISION SWITCHER */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pt-1">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#E8E9EC] text-[11px] font-semibold text-[#71717A]">
              <Calendar size={11} className="text-[#F25C38]" />
              {todayLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#22C55E]/10 text-[#15803D] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              Live ERP Sync
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
            {greeting}, {fullName}
          </h1>
          <p className="text-xs text-[#71717A] mt-0.5">
            Stay on top of dealership revenue, generator orders, field service, and stock across divisions.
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
            onClick={loadDashboard}
            className="p-2 rounded-full bg-white border border-[#E8E9EC] hover:border-[#1E1E1E] text-[#18181B] transition-colors cursor-pointer"
            title="Refresh live metrics"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          </button>

          <button
            onClick={() => navigate('/crm')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1E1E1E] hover:bg-[#F25C38] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
          >
            <Plus size={14} />
            <span>New Lead</span>
          </button>
        </div>
      </div>

      {/* 2. TOP 3-COLUMN EXECUTIVE BENTO ROW (4 + 4 + 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card 1 (5 cols): Total Revenue Balance & Division Sub-Cards */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#E8E9EC] hover:border-[#1E1E1E] transition-colors shadow-xs flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#71717A]">Total Sales Revenue</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#22C55E]/10 text-[11px] font-mono font-bold text-[#15803D]">
                <ArrowUpRight size={11} />
                {m.revenueDelta}
              </span>
            </div>

            <div className="mt-2">
              <span className="font-display text-3xl sm:text-[34px] font-extrabold text-[#18181B] tracking-tight tabular-nums block">
                {m.revenue}
              </span>
              <span className="text-[11px] text-[#71717A] mt-1 block">
                Billed across {activeEdition ? EDITION_LABELS[activeEdition] : 'all 3 business divisions'}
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
              <span>Division Wallets</span>
              <span>Click to filter</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {liveDistributionBase.map((divItem) => {
                const isActive = activeEdition === divItem.key;
                return (
                  <button
                    key={divItem.key}
                    onClick={() => handleEditionChange(isActive ? 'ALL' : divItem.key)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                        : 'bg-[#F2F3F5] hover:bg-white border-transparent hover:border-[#1E1E1E] text-[#18181B]'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-75 block">
                      {divItem.key}
                    </span>
                    <span className="font-mono text-sm font-bold block mt-1 tabular-nums">
                      {divItem.share}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#22C55E] mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" /> Active
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 2 (4 cols): 2x2 Signature Metric Tiles */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-5 border border-[#E8E9EC] shadow-xs grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => navigate('/finance')}
            className="text-left p-4 rounded-2xl bg-gradient-to-br from-[#F25C38] to-[#FA8566] text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white/95">Division Total</span>
              <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <TrendingUp size={13} className="text-white" />
              </span>
            </div>
            <div className="mt-5">
              <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums block">
                {displayRevenueShort}
              </span>
              <span className="text-[11px] font-medium text-white/90 mt-1 block truncate">
                {m.revenueDelta}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('/generator-sales')}
            className="text-left p-4 rounded-2xl bg-[#F2F3F5] border border-transparent hover:border-[#1E1E1E] hover:bg-white hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between"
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
            className="text-left p-4 rounded-2xl bg-[#F2F3F5] border border-transparent hover:border-[#1E1E1E] hover:bg-white hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between"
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
            className="text-left p-4 rounded-2xl bg-[#F2F3F5] border border-transparent hover:border-[#1E1E1E] hover:bg-white hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between"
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

        {/* Card 3 (3 cols): Dark Jet Charcoal 3D Fleet Pass + Interactive Goal */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <button
            type="button"
            onClick={() => navigate('/digital-twin')}
            className="text-left rounded-3xl p-5 bg-[#1E1E1E] text-white border border-[#1E1E1E] hover:border-[#F25C38] transition-all cursor-pointer flex flex-col justify-between min-h-[172px] relative overflow-hidden group"
          >
            <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-[#F25C38]/20 blur-xl group-hover:bg-[#F25C38]/35 transition-colors" />
            <div className="flex items-center justify-between relative z-10">
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-mono font-bold tracking-wider text-[#FA8566]">
                {hardwareCard.badge}
              </span>
              <span className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-[#F25C38] flex items-center justify-center transition-colors">
                <Rotate3d size={14} className="text-white" />
              </span>
            </div>
            <div className="relative z-10 mt-4">
              <p className="font-display font-bold text-base leading-snug">{hardwareCard.title}</p>
              <p className="text-[11px] text-zinc-400 mt-0.5">{hardwareCard.subtitle}</p>
            </div>
            <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/10 text-[10px] font-mono text-zinc-300 relative z-10">
              <span>{hardwareCard.serial}</span>
              <span className="text-[#22C55E] font-bold">{hardwareCard.warranty}</span>
            </div>
          </button>

          <div className="bg-white rounded-3xl p-5 border border-[#E8E9EC] hover:border-[#1E1E1E] transition-colors shadow-xs flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold text-[#18181B]">Revenue Target</span>
              <div className="inline-flex items-center p-0.5 rounded-full bg-[#F2F3F5] text-[10px] font-bold">
                {['ANNUAL', 'QUARTERLY'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setGoalMode(mode)}
                    className={`px-2 py-0.5 rounded-full cursor-pointer transition-colors ${
                      goalMode === mode ? 'bg-[#1E1E1E] text-white' : 'text-[#71717A]'
                    }`}
                  >
                    {mode === 'ANNUAL' ? 'FY' : 'Q4'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <span className="font-display font-extrabold text-lg text-[#18181B] tabular-nums">
                  {achievedPct}%
                </span>
                <span className="text-[11px] text-[#71717A]">{m.revenueTarget}</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#F2F3F5] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#F25C38] to-[#FA8566] transition-all duration-500"
                  style={{ width: `${achievedPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. FULL-WIDTH INTERACTIVE REVENUE TRAJECTORY CHART */}
      <div className="w-full bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E9EC] shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-base font-bold text-[#18181B]">
              Monthly Revenue & Division Comparison
            </h3>
            <p className="text-xs text-[#71717A] mt-0.5">
              Click any division pill to isolate lines, or switch between Area and Line views
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Clickable Series Toggles */}
            {(!activeEdition || activeEdition === 'CUMMINS') && (
              <button
                type="button"
                onClick={() => toggleSeries('cummins')}
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                  visibleSeries.cummins
                    ? 'bg-blue-50 text-blue-900 border-blue-200'
                    : 'bg-[#F2F3F5] text-[#71717A] border-transparent opacity-60'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> Cummins DG
              </button>
            )}
            {(!activeEdition || activeEdition === 'HONDA') && (
              <button
                type="button"
                onClick={() => toggleSeries('honda')}
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                  visibleSeries.honda
                    ? 'bg-[#FFF1ED] text-[#9A3412] border-[#FA8566]/40'
                    : 'bg-[#F2F3F5] text-[#71717A] border-transparent opacity-60'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#F25C38]" /> Honda Portable
              </button>
            )}
            {(!activeEdition || activeEdition === 'SOLAR') && (
              <button
                type="button"
                onClick={() => toggleSeries('solar')}
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                  visibleSeries.solar
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : 'bg-[#F2F3F5] text-[#71717A] border-transparent opacity-60'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" /> Solar Plants
              </button>
            )}

            {/* Range + Chart Type Switchers */}
            <div className="inline-flex items-center p-1 rounded-full bg-[#F2F3F5] border border-[#E8E9EC] text-[11px] font-bold">
              {['3M', '6M'].map((rng) => (
                <button
                  key={rng}
                  type="button"
                  onClick={() => setChartRange(rng)}
                  className={`px-2.5 py-0.5 rounded-full cursor-pointer transition-colors ${
                    chartRange === rng ? 'bg-[#1E1E1E] text-white' : 'text-[#71717A]'
                  }`}
                >
                  {rng}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-[#F2F3F5] border border-[#E8E9EC] text-[11px] font-bold">
              {[
                { id: 'area', label: 'Area' },
                { id: 'line', label: 'Line' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setChartType(t.id)}
                  className={`px-2.5 py-0.5 rounded-full cursor-pointer transition-colors ${
                    chartType === t.id ? 'bg-[#1E1E1E] text-white' : 'text-[#71717A]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={liveTrendData} margin={{ top: 14, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradCummins" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradHonda" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F25C38" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#F25C38" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradSolar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                {(!activeEdition || activeEdition === 'CUMMINS') && visibleSeries.cummins && (
                  <Area
                    type="monotone"
                    dataKey="cummins"
                    name="Cummins DG"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fill="url(#gradCummins)"
                    dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#2563EB', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#2563EB', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                )}
                {(!activeEdition || activeEdition === 'HONDA') && visibleSeries.honda && (
                  <Area
                    type="monotone"
                    dataKey="honda"
                    name="Honda Portable"
                    stroke="#F25C38"
                    strokeWidth={2.5}
                    fill="url(#gradHonda)"
                    dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#F25C38', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#F25C38', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                )}
                {(!activeEdition || activeEdition === 'SOLAR') && visibleSeries.solar && (
                  <Area
                    type="monotone"
                    dataKey="solar"
                    name="Solar Plants"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    fill="url(#gradSolar)"
                    dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#10B981', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#10B981', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                )}
              </AreaChart>
            ) : (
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
                {(!activeEdition || activeEdition === 'CUMMINS') && visibleSeries.cummins && (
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
                {(!activeEdition || activeEdition === 'HONDA') && visibleSeries.honda && (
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
                {(!activeEdition || activeEdition === 'SOLAR') && visibleSeries.solar && (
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
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. LOWER BENTO ROW: INTERACTIVE DONUT + OPERATIONS TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left (4 cols): Interactive Sales Breakdown Donut */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#E8E9EC] hover:border-[#1E1E1E] transition-colors shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-display text-sm font-bold text-[#18181B]">
                Sales Breakdown
              </h3>
              <p className="text-[11px] text-[#71717A]">Hover or click a division</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#F2F3F5] text-[11px] font-mono font-bold text-[#18181B]">
              {activeEdition || 'ALL'}
            </span>
          </div>

          <div className="h-44 w-full min-w-0 relative my-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={visibleDistribution}
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={visibleDistribution.length > 1 ? 4 : 0}
                  dataKey="value"
                  onMouseEnter={(_, idx) => setHoveredSlice(visibleDistribution[idx])}
                  onMouseLeave={() => setHoveredSlice(null)}
                  onClick={(entry) =>
                    handleEditionChange(activeEdition === entry.key ? 'ALL' : entry.key)
                  }
                  className="cursor-pointer outline-none"
                >
                  {visibleDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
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
                {hoveredSlice ? hoveredSlice.key : activeEdition || 'Total'}
              </span>
              <span className="font-display font-bold text-sm text-[#18181B] tabular-nums">
                {hoveredSlice ? hoveredSlice.share : displayRevenueShort}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-[#E8E9EC] text-xs">
            {visibleDistribution.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => handleEditionChange(activeEdition === item.key ? 'ALL' : item.key)}
                className="w-full flex items-center justify-between py-1 px-2 rounded-xl hover:bg-[#F2F3F5] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-[#18181B] font-medium">{item.name}</span>
                </span>
                <span className="font-mono font-bold text-[#18181B] tabular-nums">{item.share}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right (8 cols): Interactive Operations & Priority Queue */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-[#E8E9EC] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#18181B]">
                  Upcoming Renewals & Service Queue
                </h3>
                <p className="text-xs text-[#71717A]">
                  Search priority follow-ups, call clients, or jump directly to contracts
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    type="text"
                    value={queueSearch}
                    onChange={(e) => setQueueSearch(e.target.value)}
                    placeholder="Filter queue..."
                    className="pl-8 pr-3 py-1.5 rounded-full bg-[#F2F3F5] border border-[#E8E9EC] text-xs text-[#18181B] w-36 sm:w-44 focus:outline-none focus:border-[#1E1E1E]"
                  />
                </div>

                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F2F3F5] border border-[#E8E9EC]">
                  <button
                    type="button"
                    onClick={() => setAttentionTab('renewals')}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      attentionTab === 'renewals' ? 'bg-[#1E1E1E] text-white' : 'text-[#71717A] hover:text-[#18181B]'
                    }`}
                  >
                    AMC ({visibleRenewals.length})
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
                      <th className="py-2.5 px-4 text-right">Value</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 rounded-r-xl text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E9EC] text-xs">
                    {visibleRenewals.slice(0, 4).map((r, i) => (
                      <tr key={i} className="hover:bg-[#F7F7F7] transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#18181B]">{r.customer}</td>
                        <td className="py-3.5 px-4 text-[#71717A]">{r.model}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-[#18181B] text-right tabular-nums">
                          {formatCurrency(r.amount)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#EF4444]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                            {r.expiry}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <a
                            href={`tel:${r.phone}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#22C55E]/10 text-[#15803D] font-semibold hover:bg-[#22C55E] hover:text-white transition-colors"
                          >
                            <Phone size={11} /> Call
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
                    {visibleDueItems.slice(0, 4).map((c, i) => (
                      <tr key={i} className="hover:bg-[#F7F7F7] transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#18181B]">{c.component}</td>
                        <td className="py-3.5 px-4 text-[#71717A]">{c.unit}</td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold ${
                              c.status === 'Immediate' ? 'text-[#EF4444]' : 'text-[#F59E0B]'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                c.status === 'Immediate' ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'
                              }`}
                            />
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
              Inquiries: <strong className="text-[#18181B]">{m.leadsCount}</strong> · Win Rate:{' '}
              <strong className="text-[#18181B]">{m.winRate}</strong> · Stock Value:{' '}
              <strong className="text-[#18181B] font-mono">{m.stockValue}</strong>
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
