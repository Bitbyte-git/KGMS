import { useState } from 'react';
import { Gauge, Zap, Flame, Droplets, Activity, Sliders, Sparkles } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';

const PRESETS = [
  { label: 'Standby Idle', load: 15, rpm: 1500, temp: 72, oil: 58, kw: 35 },
  { label: 'Standard Prime (65%)', load: 65, rpm: 1500, temp: 84, oil: 54, kw: 162 },
  { label: 'Peak Factory Surge (90%)', load: 90, rpm: 1502, temp: 92, oil: 51, kw: 225 },
  { label: 'Solar Max Hybrid Export', load: 100, rpm: 1500, temp: 78, oil: 55, kw: 250 },
];

export const TactileGauges3D = ({ components = [] }) => {
  const [activePreset, setActivePreset] = useState(1);
  const current = PRESETS[activePreset];

  const totalTracked = components.length;
  const overdueCount = components.filter(
    (c) => c.status === 'OVERDUE' || c.status === 'DUE_FOR_SERVICE'
  ).length;
  const healthPct = totalTracked > 0 ? Math.round(((totalTracked - overdueCount) / totalTracked) * 100) : 100;

  // Helper to calculate rotation degree for 240-degree dial arc (-120deg to +120deg)
  const getRotation = (value, min, max) => {
    const clamped = Math.max(min, Math.min(max, value));
    const pct = (clamped - min) / (max - min);
    return -120 + pct * 240;
  };

  return (
    <div className="card-3d p-4 sm:p-7 bg-white border border-slate-200/90 shadow-card w-full max-w-full overflow-hidden">
      {/* Header with Preset Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-700 bg-teal-50 border border-teal-200/80 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <Activity size={10} />
            Tactile 3D Instrumentation Dials
          </span>
          <h3 className="font-display text-base font-extrabold text-slate-900 tracking-tight mt-1">
            Real-Time Equipment Telemetry Cluster
          </h3>
          {totalTracked > 0 && (
            <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
              Live Registry: <strong className="text-black">{totalTracked}</strong> tracked ·{' '}
              <strong className={overdueCount > 0 ? 'text-rose-600' : 'text-emerald-700'}>
                {healthPct}% healthy
              </strong>{' '}
              ({overdueCount} due/overdue)
            </p>
          )}
        </div>

        {/* Interactive Load Presets */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 shadow-inner overflow-x-auto max-w-full">
          {PRESETS.map((p, idx) => (
            <button
              key={p.label}
              onClick={() => setActivePreset(idx)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activePreset === idx
                  ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/60'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Tactile 3D Radial Gauges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mt-6">
        {/* Gauge 1: Power Output kW */}
        <div className="tactile-dial p-5 rounded-3xl border border-slate-200/80 flex flex-col items-center justify-between relative group hover:scale-[1.02] transition-transform">
          <div className="flex items-center justify-between w-full text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1">
              <Zap size={12} className="text-amber-500" />
              Power Load
            </span>
            <span className="text-amber-600 font-extrabold">{current.load}%</span>
          </div>

          {/* 3D Dial Face */}
          <div className="relative w-32 h-32 flex items-center justify-center my-1">
            {/* SVG Arc Scale */}
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="8"
                strokeDasharray="216 288"
                strokeLinecap="round"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#D97706"
                strokeWidth="8"
                strokeDasharray={`${(current.load / 100) * 216} 288`}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            </svg>

            {/* 3D Metallic Center Pivot & Needle */}
            <div
              className="absolute w-full h-full flex items-center justify-center transition-transform duration-700 ease-out pointer-events-none"
              style={{ transform: `rotate(${getRotation(current.load, 0, 100)}deg)` }}
            >
              <div className="w-1.5 h-14 bg-gradient-to-t from-amber-600 to-rose-600 rounded-full shadow-md origin-bottom transform -translate-y-6" />
            </div>

            {/* Beveled Center Cap */}
            <div className="absolute w-8 h-8 rounded-full bg-gradient-to-b from-white to-slate-200 border border-slate-300 shadow-sm flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-amber-500 shadow-inner" />
            </div>
          </div>

          <div className="text-center mt-2">
            <span className="font-display font-extrabold text-xl text-slate-900 block tabular-nums">
              {current.kw} kW
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Active Generated</span>
          </div>
        </div>

        {/* Gauge 2: Engine RPM */}
        <div className="tactile-dial p-5 rounded-3xl border border-slate-200/80 flex flex-col items-center justify-between relative group hover:scale-[1.02] transition-transform">
          <div className="flex items-center justify-between w-full text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1">
              <Activity size={12} className="text-teal-600" />
              Engine Speed
            </span>
            <span className="text-teal-600 font-extrabold">50.0 Hz</span>
          </div>

          {/* 3D Dial Face */}
          <div className="relative w-32 h-32 flex items-center justify-center my-1">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="8"
                strokeDasharray="216 288"
                strokeLinecap="round"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#0D9488"
                strokeWidth="8"
                strokeDasharray={`${(current.rpm / 2000) * 216} 288`}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            </svg>

            <div
              className="absolute w-full h-full flex items-center justify-center transition-transform duration-700 ease-out pointer-events-none"
              style={{ transform: `rotate(${getRotation(current.rpm, 0, 2000)}deg)` }}
            >
              <div className="w-1.5 h-14 bg-gradient-to-t from-teal-600 to-emerald-500 rounded-full shadow-md origin-bottom transform -translate-y-6" />
            </div>

            <div className="absolute w-8 h-8 rounded-full bg-gradient-to-b from-white to-slate-200 border border-slate-300 shadow-sm flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-teal-600 shadow-inner" />
            </div>
          </div>

          <div className="text-center mt-2">
            <span className="font-display font-extrabold text-xl text-slate-900 block tabular-nums">
              {current.rpm}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Synchronous RPM</span>
          </div>
        </div>

        {/* Gauge 3: Oil Pressure (PSI) */}
        <div className="tactile-dial p-5 rounded-3xl border border-slate-200/80 flex flex-col items-center justify-between relative group hover:scale-[1.02] transition-transform">
          <div className="flex items-center justify-between w-full text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1">
              <Droplets size={12} className="text-blue-600" />
              Lube Pressure
            </span>
            <span className="text-blue-600 font-extrabold">Optimal</span>
          </div>

          <div className="relative w-32 h-32 flex items-center justify-center my-1">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="8"
                strokeDasharray="216 288"
                strokeLinecap="round"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#2563EB"
                strokeWidth="8"
                strokeDasharray={`${(current.oil / 80) * 216} 288`}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            </svg>

            <div
              className="absolute w-full h-full flex items-center justify-center transition-transform duration-700 ease-out pointer-events-none"
              style={{ transform: `rotate(${getRotation(current.oil, 0, 80)}deg)` }}
            >
              <div className="w-1.5 h-14 bg-gradient-to-t from-blue-600 to-cyan-500 rounded-full shadow-md origin-bottom transform -translate-y-6" />
            </div>

            <div className="absolute w-8 h-8 rounded-full bg-gradient-to-b from-white to-slate-200 border border-slate-300 shadow-sm flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-blue-600 shadow-inner" />
            </div>
          </div>

          <div className="text-center mt-2">
            <span className="font-display font-extrabold text-xl text-slate-900 block tabular-nums">
              {current.oil} PSI
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Engine Header</span>
          </div>
        </div>

        {/* Gauge 4: Coolant Temperature (°C) */}
        <div className="tactile-dial p-5 rounded-3xl border border-slate-200/80 flex flex-col items-center justify-between relative group hover:scale-[1.02] transition-transform">
          <div className="flex items-center justify-between w-full text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1">
              <Flame size={12} className="text-rose-500" />
              Thermal Core
            </span>
            <span className="text-rose-600 font-extrabold">{current.temp}°C</span>
          </div>

          <div className="relative w-32 h-32 flex items-center justify-center my-1">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="8"
                strokeDasharray="216 288"
                strokeLinecap="round"
              />
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#E11D48"
                strokeWidth="8"
                strokeDasharray={`${(current.temp / 120) * 216} 288`}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            </svg>

            <div
              className="absolute w-full h-full flex items-center justify-center transition-transform duration-700 ease-out pointer-events-none"
              style={{ transform: `rotate(${getRotation(current.temp, 40, 120)}deg)` }}
            >
              <div className="w-1.5 h-14 bg-gradient-to-t from-rose-600 to-amber-500 rounded-full shadow-md origin-bottom transform -translate-y-6" />
            </div>

            <div className="absolute w-8 h-8 rounded-full bg-gradient-to-b from-white to-slate-200 border border-slate-300 shadow-sm flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-rose-600 shadow-inner" />
            </div>
          </div>

          <div className="text-center mt-2">
            <span className="font-display font-extrabold text-xl text-slate-900 block tabular-nums">
              {current.temp}°C
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Jacket Water</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TactileGauges3D;
