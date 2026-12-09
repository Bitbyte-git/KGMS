import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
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
  AlertTriangle,
} from 'lucide-react';
import { selectActiveEdition, setActiveEdition, clearActiveEdition } from '../../store/slices/editionSlice';
import { selectUser } from '../../store/slices/authSlice';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EDITION_LABELS } from '../../utils/constants';

const RevenueTrajectoryChart = lazy(() =>
  import('./components/DashboardCharts').then((m) => ({ default: m.RevenueTrajectoryChart }))
);
const DivisionDonutChart = lazy(() =>
  import('./components/DashboardCharts').then((m) => ({ default: m.DivisionDonutChart }))
);

const EDITION_META = [
  { key: 'CUMMINS', name: 'Cummins Generators', color: '#2563EB', desc: 'Heavy Factory & Hospital DG' },
  { key: 'HONDA', name: 'Honda Inverters', color: '#F25C38', desc: 'Portable Silent Generators' },
  { key: 'SOLAR', name: 'Solar Rooftop Plants', color: '#10B981', desc: 'Solar Energy Systems' },
];

const DIVISION_HARDWARE_CARDS = {
  ALL: {
    badge: 'FLAGSHIP FLEET',
    title: 'Cummins C250D5 · 250 kVA',
    subtitle: 'Active Telemetry & 3D Digital Twin',
    serial: 'LIVE FLEET VIEW',
    warranty: 'OEM TRACKED',
  },
  CUMMINS: {
    badge: 'HEAVY INDUSTRIAL',
    title: 'Cummins C250D5 / C500D5',
    subtitle: 'Acoustic Enclosure & Prime Power DG',
    serial: 'CUMMINS DG',
    warranty: '2-YR OEM',
  },
  HONDA: {
    badge: 'SILENT PORTABLE',
    title: 'Honda EU70is Inverter',
    subtitle: 'Eco-Throttle Fuel-Injected Silent Set',
    serial: 'HONDA PORTABLE',
    warranty: '2-YR OEM',
  },
  SOLAR: {
    badge: 'HYBRID BESS',
    title: 'SolarGrid-Pro 50kW',
    subtitle: 'Rooftop PV Array & Smart String Inverter',
    serial: 'SOLAR PLANTS',
    warranty: '5-YR PERF',
  },
};

const ANNUAL_TARGET_INR = {
  ALL: 60000000,
  CUMMINS: 32000000,
  HONDA: 17500000,
  SOLAR: 10500000,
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
  const [loadError, setLoadError] = useState('');

  // Interactive UI controls
  const [chartType, setChartType] = useState('area');
  const [chartRange, setChartRange] = useState('6M');
  const [visibleSeries, setVisibleSeries] = useState({
    cummins: true,
    honda: true,
    solar: true,
  });
  const [goalMode, setGoalMode] = useState('ANNUAL');
  const [hoveredSlice, setHoveredSlice] = useState(null);
  const [attentionTab, setAttentionTab] = useState('renewals');
  const [queueSearch, setQueueSearch] = useState('');

  const loadDashboard = async () => {
    setRefreshing(true);
    setLoadError('');
    const params = activeEdition ? { division: activeEdition, edition: activeEdition } : {};
    try {
      const [dashRes, amcRes, dueRes] = await Promise.all([
        reportsService.getDashboard(params),
        amcWarrantyService.getUpcomingRenewals({ ...params, limit: 6 }).catch(() => null),
        componentService.getDueAlerts({ ...params, limit: 6 }).catch(() => null),
      ]);

      setLiveStats(dashRes?.data || null);

      if (Array.isArray(amcRes?.data)) {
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

      if (Array.isArray(dueRes?.data)) {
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
    } catch (err) {
      setLiveStats(null);
      setLiveRenewals([]);
      setLiveDueAlerts([]);
      setLoadError(
        err?.response?.data?.message || 'Could not load live dashboard metrics. No sample data is shown.'
      );
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [activeEdition]);

  const kpis = liveStats?.kpis || {};
  const totalRevenueNum = Number(kpis.totalRevenue || 0);
  const targetAmount = ANNUAL_TARGET_INR[editionKey] || ANNUAL_TARGET_INR.ALL;
  const rawPct = targetAmount > 0 ? Math.round((totalRevenueNum / targetAmount) * 1000) / 10 : 0;

  const formatShortInr = (val) => {
    if (!val || val <= 0) return '₹0';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
    return formatCurrency(val);
  };

  const m = {
    revenue: formatCurrency(totalRevenueNum),
    revenueShort: formatShortInr(totalRevenueNum),
    revenueTarget: `Target: ${formatShortInr(targetAmount)}`,
    unitsValue: `${Number(kpis.generatorsSold || 0)} Units`,
    serviceOpen: `${Number(kpis.activeServiceTickets || 0)} Open`,
    amcClients: `${Number(kpis.activeAmcContracts || 0)} Clients`,
    leadsCount: `${Number(kpis.totalEnquiries || 0)} Leads`,
    winRate: `${Number(kpis.quotationConversionRate || 0)}% Deals Won`,
    dueCount: `${Number(kpis.dueComponentsCount || 0)} Due`,
  };

  const visibleRenewals = useMemo(() => {
    if (!queueSearch.trim()) return liveRenewals;
    const q = queueSearch.trim().toLowerCase();
    return liveRenewals.filter(
      (r) =>
        String(r.customer || '').toLowerCase().includes(q) ||
        String(r.model || '').toLowerCase().includes(q) ||
        String(r.edition || '').toLowerCase().includes(q)
    );
  }, [liveRenewals, queueSearch]);

  const visibleDueItems = useMemo(() => {
    if (!queueSearch.trim()) return liveDueAlerts;
    const q = queueSearch.trim().toLowerCase();
    return liveDueAlerts.filter(
      (c) =>
        String(c.component || '').toLowerCase().includes(q) ||
        String(c.unit || '').toLowerCase().includes(q) ||
        String(c.status || '').toLowerCase().includes(q)
    );
  }, [liveDueAlerts, queueSearch]);

  const fullTrendData = useMemo(() => {
    const rows = Array.isArray(liveStats?.monthlyRevenueTrend) ? liveStats.monthlyRevenueTrend : [];
    return rows.map((row) => {
      const cummins = row.cummins ?? row.CUMMINS ?? 0;
      const honda = row.honda ?? row.HONDA ?? 0;
      const solar = row.solar ?? row.SOLAR ?? 0;
      return { month: row.month, cummins, honda, solar, total: cummins + honda + solar };
    });
  }, [liveStats]);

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

  const liveDistributionBase = useMemo(() => {
    const revByEd = Array.isArray(liveStats?.revenueByEdition) ? liveStats.revenueByEdition : [];
    const total = revByEd.reduce((s, r) => s + (r.value || 0), 0);
    return EDITION_META.map((ed) => {
      const match = revByEd.find((r) => r.name === ed.key);
      const val = match ? Number(match.value || 0) : 0;
      const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
      return { ...ed, value: val, share: `${pct}%` };
    });
  }, [liveStats]);

  const visibleDistribution = activeEdition
    ? liveDistributionBase.filter((item) => item.key === activeEdition)
    : liveDistributionBase;

  const visibleRevenueTotal = visibleDistribution.reduce((s, d) => s + (d.value || 0), 0);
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

  const achievedPct = Math.min(
    100,
    Math.max(0, goalMode === 'QUARTERLY' ? Math.round(rawPct * 1.08) : Math.round(rawPct))
  );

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
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                loadError ? 'bg-rose-50 text-rose-700' : 'bg-[#22C55E]/10 text-[#15803D]'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${loadError ? 'bg-rose-500' : 'bg-[#22C55E]'}`} />
              {loadError ? 'API Offline' : 'Live ERP Sync'}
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

      {loadError && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800">
          <span className="inline-flex items-center gap-2 font-semibold">
            <AlertTriangle size={15} className="text-rose-600 shrink-0" />
            {loadError}
          </span>
          <button
            type="button"
            onClick={loadDashboard}
            className="px-3 py-1 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 2. TOP 3-COLUMN EXECUTIVE BENTO ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card 1 (5 cols): Total Revenue Balance & Division Sub-Cards */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#E8E9EC] hover:border-[#1E1E1E] transition-colors shadow-xs flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#71717A]">Total Sales Revenue</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#22C55E]/10 text-[11px] font-mono font-bold text-[#15803D]">
                <ArrowUpRight size={11} />
                {m.winRate}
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
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" /> Live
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
                {m.leadsCount}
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
                Allocated & Delivered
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
                {m.dueCount} parts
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
              <span className="text-[11px] font-semibold text-[#71717A] mt-1 block truncate">
                {liveRenewals.length} renewals upcoming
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
          {liveTrendData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-[#71717A] bg-[#F7F7F7] rounded-2xl border border-[#E8E9EC]">
              {refreshing ? 'Loading live revenue trajectory...' : 'No monthly sales or payment records found yet.'}
            </div>
          ) : (
            <Suspense fallback={<div className="h-full rounded-2xl bg-[#F2F3F5] animate-pulse" />}>
              <RevenueTrajectoryChart
                chartType={chartType}
                liveTrendData={liveTrendData}
                yAxisCeiling={yAxisCeiling}
                activeEdition={activeEdition}
                visibleSeries={visibleSeries}
              />
            </Suspense>
          )}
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
            {visibleRevenueTotal <= 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#71717A]">
                No billed orders yet
              </div>
            ) : (
              <Suspense fallback={<div className="h-full rounded-2xl bg-[#F2F3F5]" />}>
                <DivisionDonutChart
                  visibleDistribution={visibleDistribution}
                  onHoverSlice={setHoveredSlice}
                  onSelectDivision={(key) => handleEditionChange(activeEdition === key ? 'ALL' : key)}
                />
              </Suspense>
            )}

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
                visibleRenewals.length === 0 ? (
                  <div className="py-10 text-center text-xs text-[#71717A]">
                    No upcoming AMC renewals match the current filter.
                  </div>
                ) : (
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
                )
              ) : visibleDueItems.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#71717A]">
                  No components or parts due for servicing right now.
                </div>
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
              <strong className="text-[#18181B]">{m.winRate}</strong> · Parts Due:{' '}
              <strong className="text-[#18181B]">{m.dueCount}</strong>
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
