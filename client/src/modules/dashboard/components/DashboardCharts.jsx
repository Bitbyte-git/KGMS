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
import { formatCurrency } from '../../../utils/formatters';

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

export const RevenueTrajectoryChart = ({
  chartType,
  liveTrendData,
  yAxisCeiling,
  activeEdition,
  visibleSeries,
}) => (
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
);

export const DivisionDonutChart = ({
  visibleDistribution,
  onHoverSlice,
  onSelectDivision,
}) => (
  <ResponsiveContainer width="100%" height="100%">
    <PieChart>
      <Pie
        data={visibleDistribution}
        innerRadius={50}
        outerRadius={70}
        paddingAngle={visibleDistribution.length > 1 ? 4 : 0}
        dataKey="value"
        onMouseEnter={(_, idx) => onHoverSlice(visibleDistribution[idx])}
        onMouseLeave={() => onHoverSlice(null)}
        onClick={(entry) => onSelectDivision(entry.key)}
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
);
