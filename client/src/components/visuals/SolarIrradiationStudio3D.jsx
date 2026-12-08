import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import Select from '../ui/Select';
import {
  Sun,
  Zap,
  Clock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Compass,
  Sliders,
  Play,
  Pause,
  CloudSun,
  Leaf,
  Layers,
  Thermometer,
  RotateCcw,
  CheckCircle2,
  Activity,
  Maximize2,
  DollarSign,
  ChevronRight,
} from 'lucide-react';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const WEATHER_MODES = {
  CLEAR: { label: 'Clear Sky (Peak)', factor: 1.0, color: '#F59E0B' },
  HAZE: { label: 'Light Industrial Haze', factor: 0.85, color: '#EAB308' },
  PARTLY_CLOUDY: { label: 'Scattered Clouds', factor: 0.62, color: '#94A3B8' },
  OVERCAST: { label: 'Dense Overcast', factor: 0.35, color: '#64748B' },
};

const STRINGS_DATA = [
  { id: 'str-1', name: 'String 1 (East Wing Roof)', modules: '24x Bifacial 550W', baseVoltage: 642, share: 0.33 },
  { id: 'str-2', name: 'String 2 (Center High-Bay Roof)', modules: '28x Bifacial 550W', baseVoltage: 648, share: 0.40 },
  { id: 'str-3', name: 'String 3 (West Wing Roof)', modules: '20x Bifacial 550W', baseVoltage: 638, share: 0.27 },
];

export const SolarIrradiationStudio3D = () => {
  // Time of Day in 24h decimal (e.g. 13.0 = 1:00 PM, 6.0 to 18.0)
  const [solarTime, setSolarTime] = useState(13.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [weather, setWeather] = useState('CLEAR');
  const [activeTab, setActiveTab] = useState('rooftop'); // 'rooftop' | 'celestial' | 'mppt'
  const [selectedString, setSelectedString] = useState(STRINGS_DATA[0]);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const animTimerRef = useRef(null);

  // Time-Lapse Orbit Auto-Play Animation (6 AM to 6 PM)
  useEffect(() => {
    if (!isPlaying) {
      if (animTimerRef.current) clearInterval(animTimerRef.current);
      return;
    }

    animTimerRef.current = setInterval(() => {
      setSolarTime((prev) => {
        const next = prev + 0.1;
        if (next > 18.0) return 6.0; // Loop back to dawn
        return Number(next.toFixed(1));
      });
    }, 120);

    return () => clearInterval(animTimerRef.current);
  }, [isPlaying]);

  // ── High-Precision Solar Physics Calculations ─────────────────────────
  const weatherFactor = WEATHER_MODES[weather].factor;
  const hourFraction = (solarTime - 6) / 12; // 0.0 (Dawn) to 1.0 (Dusk)
  const isDaylight = solarTime >= 6.0 && solarTime <= 18.0;

  // Zenith Elevation Angle in degrees (0 deg at horizon, up to ~78.5 deg at solar noon)
  const sunElevation = isDaylight
    ? Math.max(0, Math.sin(hourFraction * Math.PI) * 78.5)
    : 0;

  // Azimuth Angle in degrees (180 deg = South at noon, 90 deg = East at sunrise, 270 deg = West at sunset)
  const sunAzimuth = 90 + hourFraction * 180;

  // Direct Solar Irradiance in W/m² (Peak 1020 W/m² at solar noon on a clear day)
  const irradiance = isDaylight
    ? Math.round(Math.max(0, Math.sin(hourFraction * Math.PI) * 1020 * weatherFactor))
    : 0;

  // Cell Temperature Derating (Panels heat up in high sun, derating ~0.35%/°C above 25°C)
  const ambientTemp = Math.round(24 + Math.sin(hourFraction * Math.PI) * 8);
  const cellTemp = Math.round(ambientTemp + (irradiance / 800) * 22);
  const tempDerate = Math.max(0.88, 1 - (cellTemp - 25) * 0.0035);

  // Active Instantaneous Generation Output in kW (Installed DC Nameplate: 49.8 kW)
  const activeKw = isDaylight
    ? Number(((irradiance / 1000) * 49.8 * tempDerate).toFixed(1))
    : 0.0;

  // Cumulative Daily Energy Generated in kWh & Financial Savings
  const dailyTotalKwh = Math.round(activeKw * 5.6);
  const dailySavingsInr = Math.round(dailyTotalKwh * 8.5);
  const co2OffsetKg = Math.round(dailyTotalKwh * 0.82);

  // 3D Celestial Sky Coordinates (Mapping Sun along an orbital dome)
  const sunX = 80 + hourFraction * 520;
  const sunY = 240 - Math.sin(hourFraction * Math.PI) * 170;

  // Dynamic Shadow Vector Calculation for Rooftop Panels
  // Shadows are longest at dawn/dusk and shortest at solar noon
  const shadowLength = Math.max(8, Math.min(60, (90 - sunElevation) * 0.65));
  const shadowAngle = (hourFraction - 0.5) * 45; // Swing from -22.5° to +22.5°

  // Sky Backdrop Dynamic Gradient based on Hour
  const getSkyGradient = () => {
    if (solarTime < 7.0 || solarTime > 17.0) {
      // Dawn / Dusk (Warm Amber & Violet)
      return 'from-amber-950 via-slate-900 to-slate-950';
    }
    if (solarTime >= 11.0 && solarTime <= 14.0) {
      // High Noon (Clear Radiant Azure)
      return 'from-sky-950 via-slate-900 to-slate-950';
    }
    // Morning / Late Afternoon
    return 'from-indigo-950 via-slate-900 to-slate-950';
  };

  // Mouse 3D Perspective Tilt on Rooftop Canvas
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTilt({
      x: ((-y / rect.height) * 10).toFixed(2),
      y: ((x / rect.width) * 12).toFixed(2),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Format hour into HH:MM AM/PM
  const formatTime = (hourDecimal) => {
    const hours = Math.floor(hourDecimal);
    const minutes = Math.round((hourDecimal - hours) * 60);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    const displayMin = minutes < 10 ? `0${minutes}` : minutes;
    return `${displayHour}:${displayMin} ${period}`;
  };

  return (
    <div className="card-3d p-4 sm:p-7 bg-white border border-slate-200/90 shadow-card w-full max-w-full overflow-hidden">
      {/* ── Studio Command Header ───────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
              <Sun size={11} className="text-amber-500 animate-spin-slow" />
              KGMS Commercial Solar Matrix
            </span>
            <span className="text-xs text-slate-400 font-semibold hidden sm:inline">
              SolarGrid-Pro 50kW Dual-MPPT Architecture
            </span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mt-1">
            Rooftop Solar String Telemetry & Celestial Sun Orbit Tracker
          </h2>
        </div>

        {/* Orbit Time-Lapse Player & Time Scrubber */}
        <div className="flex items-center gap-2.5 p-1.5 bg-slate-100/90 border border-slate-200/80 rounded-2xl shadow-inner flex-wrap">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 ${
              isPlaying
                ? 'bg-amber-500 text-slate-950 font-extrabold'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
            title={isPlaying ? 'Pause Celestial Simulation' : 'Start Day/Night Time-Lapse'}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} className="fill-slate-700" />}
            <span className="text-xs">{isPlaying ? 'Sim Active' : 'Play Orbit'}</span>
          </button>

          <div className="flex items-center gap-2 px-2.5 py-1 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <Clock size={13} className="text-amber-600" />
            <span className="font-mono text-xs font-extrabold text-slate-900 w-18">
              {formatTime(solarTime)}
            </span>
            <input
              type="range"
              min="6.0"
              max="18.0"
              step="0.1"
              value={solarTime}
              onChange={(e) => {
                setIsPlaying(false);
                setSolarTime(Number(e.target.value));
              }}
              className="w-24 sm:w-36 accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Weather Simulation Selector */}
          <div className="w-44">
            <Select
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
              allowOther={false}
            >
              {Object.keys(WEATHER_MODES).map((k) => (
                <option key={k} value={k}>
                  {WEATHER_MODES[k].label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {/* ── Mode Navigation Tabs ────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3 pt-4 pb-2 flex-wrap">
        <div className="flex items-center p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 shadow-inner">
          <button
            onClick={() => setActiveTab('rooftop')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'rooftop'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/60'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Photorealistic 3D Rooftop Array
          </button>
          <button
            onClick={() => setActiveTab('celestial')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'celestial'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/60'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Celestial 3D Sun Orbit Dome
          </button>
          <button
            onClick={() => setActiveTab('mppt')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'mppt'
                ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/60'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Live MPPT Power Curves
          </button>
        </div>

        {/* Live Operational Status Indicator */}
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-xs font-bold shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Grid Feeder Synchronized · 50.02 Hz
          </span>
        </div>
      </div>

      {/* ── Main Interactive Stage Grid ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
        {/* Left Stage: 3D Visual Viewport (8 Cols) */}
        <div className={`lg:col-span-8 p-6 rounded-3xl bg-gradient-to-b ${getSkyGradient()} relative min-h-[440px] flex flex-col justify-between overflow-hidden select-none transition-colors duration-700 shadow-inner`}>
          {/* Top Atmospheric Telemetry HUD */}
          <div className="relative z-10 flex items-center justify-between text-white text-xs flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15">
                <Compass size={14} className="text-amber-400" />
                Azimuth: {sunAzimuth.toFixed(1)}° South
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold">
                Elevation: {sunElevation.toFixed(1)}° Zenith
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-slate-300 font-mono text-[11px]">
                <Thermometer size={13} className="text-rose-400" />
                Cell: {cellTemp}°C (Amb: {ambientTemp}°C)
              </span>
            </div>
          </div>

          {/* ── VIEW TAB 1: PHOTOREALISTIC 3D ROOFTOP ARRAY ── */}
          {activeTab === 'rooftop' && (
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{
                transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: 'transform 0.15s ease-out',
              }}
              className="relative my-auto flex items-center justify-center w-full max-w-xl mx-auto py-2"
            >
              {/* Dynamic Sunlight Flare Reflection based on Sun Elevation */}
              <div
                className="absolute w-48 h-48 rounded-full pointer-events-none transition-all duration-300 blur-2xl"
                style={{
                  background: 'radial-gradient(circle, rgba(254,240,138,0.4) 0%, rgba(245,158,11,0.15) 50%, transparent 70%)',
                  top: `${Math.max(10, 80 - sunElevation * 0.8)}%`,
                  left: `${hourFraction * 80}%`,
                }}
              />

              {/* Photorealistic 3D Rooftop Solar Plant Render */}
              <div className="relative w-full rounded-2xl overflow-hidden shadow-[0_30px_50px_rgba(0,0,0,0.85)] border border-white/10 group">
                <img
                  src="/assets/equipment/rooftop-solar-plant-3d.jpg"
                  alt="KGMS Commercial Rooftop Solar Plant"
                  className="w-full max-h-[340px] object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Dynamic Shadow Cast Simulation Overlay */}
                <div
                  className="absolute inset-0 pointer-events-none mix-blend-multiply transition-all duration-300"
                  style={{
                    background: `linear-gradient(${shadowAngle}deg, rgba(0,0,0,0.4) 0%, transparent 60%)`,
                    opacity: (1 - hourFraction * 0.5) * weatherFactor,
                  }}
                />

                {/* Pulsating Interactive String Inspection Beacons */}
                {/* String 1 (East Wing) */}
                <button
                  onClick={() => setSelectedString(STRINGS_DATA[0])}
                  className="absolute left-[28%] top-[42%] -translate-x-1/2 -translate-y-1/2 group/pin z-20 focus:outline-none"
                  title="Inspect String 1 (East Wing)"
                >
                  <span className="relative flex h-8 w-8 items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-6 w-6 items-center justify-center font-bold text-2xs text-slate-950 bg-amber-400 border-2 border-white shadow-md">
                      S1
                    </span>
                  </span>
                  <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2 py-0.5 rounded-lg text-[10px] font-bold text-white bg-slate-900/90 whitespace-nowrap opacity-0 group-hover/pin:opacity-100 pointer-events-none transition-opacity">
                    East Wing: {(activeKw * 0.33).toFixed(1)} kW
                  </span>
                </button>

                {/* String 2 (Center High-Bay) */}
                <button
                  onClick={() => setSelectedString(STRINGS_DATA[1])}
                  className="absolute left-[54%] top-[48%] -translate-x-1/2 -translate-y-1/2 group/pin z-20 focus:outline-none"
                  title="Inspect String 2 (Center High-Bay)"
                >
                  <span className="relative flex h-8 w-8 items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-6 w-6 items-center justify-center font-bold text-2xs text-slate-950 bg-emerald-400 border-2 border-white shadow-md">
                      S2
                    </span>
                  </span>
                  <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2 py-0.5 rounded-lg text-[10px] font-bold text-white bg-slate-900/90 whitespace-nowrap opacity-0 group-hover/pin:opacity-100 pointer-events-none transition-opacity">
                    Center High-Bay: {(activeKw * 0.40).toFixed(1)} kW
                  </span>
                </button>

                {/* String 3 (West Wing) */}
                <button
                  onClick={() => setSelectedString(STRINGS_DATA[2])}
                  className="absolute left-[76%] top-[54%] -translate-x-1/2 -translate-y-1/2 group/pin z-20 focus:outline-none"
                  title="Inspect String 3 (West Wing)"
                >
                  <span className="relative flex h-8 w-8 items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-6 w-6 items-center justify-center font-bold text-2xs text-slate-950 bg-sky-400 border-2 border-white shadow-md">
                      S3
                    </span>
                  </span>
                  <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2 py-0.5 rounded-lg text-[10px] font-bold text-white bg-slate-900/90 whitespace-nowrap opacity-0 group-hover/pin:opacity-100 pointer-events-none transition-opacity">
                    West Wing: {(activeKw * 0.27).toFixed(1)} kW
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ── VIEW TAB 2: CELESTIAL 3D SUN ORBIT DOME ── */}
          {activeTab === 'celestial' && (
            <div className="relative my-auto w-full h-[320px] flex items-center justify-center">
              <svg className="w-full h-full" viewBox="0 0 680 320">
                <defs>
                  <linearGradient id="celestialSunGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FEF08A" />
                    <stop offset="35%" stopColor="#F59E0B" />
                    <stop offset="85%" stopColor="#EA580C" />
                    <stop offset="100%" stopColor="#DC2626" />
                  </linearGradient>

                  <radialGradient id="skyAtmosphereGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(245,158,11,0.25)" />
                    <stop offset="100%" stopColor="transparent" />
                  </radialGradient>
                </defs>

                {/* Celestial Hemisphere Dome Wireframe Grid */}
                <ellipse cx="340" cy="240" rx="280" ry="60" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="4 4" />
                <path d="M 60 240 C 60 60 620 60 620 240" fill="url(#skyAtmosphereGlow)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />

                {/* Azimuth Compass Radial Lines */}
                <line x1="340" y1="240" x2="340" y2="70" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="3 3" />
                <text x="340" y="60" fill="#94A3B8" fontSize="10" fontWeight="bold" textAnchor="middle">ZENITH 90°</text>
                <text x="65" y="255" fill="#F59E0B" fontSize="10" fontWeight="bold">EAST (06:00)</text>
                <text x="615" y="255" fill="#EF4444" fontSize="10" fontWeight="bold" textAnchor="end">WEST (18:00)</text>
                <text x="340" y="260" fill="#38BDF8" fontSize="10" fontWeight="bold" textAnchor="middle">SOUTH 180° (SOLAR NOON)</text>

                {/* Orbital Sun Trajectory Arc (Dashed 3D Orbit) */}
                <path
                  d="M 80 240 Q 340 50 600 240"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  strokeDasharray="8 6"
                />

                {/* Dynamic 3D Sun Body on the Trajectory Arc */}
                <circle cx={sunX} cy={sunY} r="38" fill="url(#celestialSunGlow)" opacity="0.3" filter="blur(10px)" />
                <circle cx={sunX} cy={sunY} r="22" fill="url(#celestialSunGlow)" className="drop-shadow-[0_0_30px_#f59e0b]" />
                <circle cx={sunX} cy={sunY} r="30" fill="none" stroke="#FEF08A" strokeWidth="2" className="animate-pulse" />

                {/* Irradiance Ray Beams Radiating Down to the Horizon */}
                {isDaylight && (
                  <g opacity="0.75" className="animate-pulse">
                    <line x1={sunX} y1={sunY + 22} x2="340" y2="240" stroke="#FDE047" strokeWidth="3" strokeDasharray="8 6" />
                    <line x1={sunX} y1={sunY + 22} x2="220" y2="240" stroke="#FDE047" strokeWidth="1.5" strokeDasharray="6 6" />
                    <line x1={sunX} y1={sunY + 22} x2="460" y2="240" stroke="#FDE047" strokeWidth="1.5" strokeDasharray="6 6" />
                  </g>
                )}

                {/* Horizon Ground Plane */}
                <polygon points="40,240 640,240 560,300 120,300" fill="rgba(15, 23, 42, 0.9)" stroke="#334155" strokeWidth="1.5" />
              </svg>
            </div>
          )}

          {/* ── VIEW TAB 3: LIVE MPPT ELECTRICAL P-V & I-V CURVES ── */}
          {activeTab === 'mppt' && (
            <div className="relative my-auto w-full h-[320px] p-4 bg-slate-900/90 rounded-2xl border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-white pb-2 border-b border-white/10">
                <span className="font-bold flex items-center gap-1.5 text-amber-400">
                  <Activity size={14} />
                  Dynamic P-V & I-V Characteristic Tracking (MPPT #{selectedString.id})
                </span>
                <span className="text-2xs text-slate-400 font-mono">
                  Voc: 720V · Isc: 42A · Vmp: {selectedString.baseVoltage}V
                </span>
              </div>

              {/* Vector MPPT Electrical Curve Graph */}
              <div className="relative flex-1 flex items-center justify-center">
                <svg className="w-full h-48" viewBox="0 0 540 180">
                  {/* Grid Lines */}
                  <line x1="40" y1="20" x2="520" y2="20" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  <line x1="40" y1="60" x2="520" y2="60" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  <line x1="40" y1="100" x2="520" y2="100" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  <line x1="40" y1="140" x2="520" y2="140" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />

                  {/* P-V Power Curve (Parabolic bell) */}
                  <path
                    d={`M 40,140 Q 280,${Math.max(25, 140 - activeKw * 2.2)} 480,140`}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="3.5"
                  />

                  {/* I-V Current Curve (Flat then drops sharply) */}
                  <path
                    d="M 40,35 L 360,40 Q 420,50 480,140"
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                    strokeDasharray="4 2"
                  />

                  {/* Dynamic Maximum Power Point (MPPT) Knee Tracker Point */}
                  <circle
                    cx="320"
                    cy={Math.max(25, 140 - activeKw * 2.2)}
                    r="7"
                    fill="#F59E0B"
                    className="drop-shadow-[0_0_12px_#f59e0b] animate-ping"
                  />
                  <circle
                    cx="320"
                    cy={Math.max(25, 140 - activeKw * 2.2)}
                    r="5"
                    fill="#FFFFFF"
                    stroke="#F59E0B"
                    strokeWidth="2"
                  />

                  {/* Point Tooltip Label */}
                  <text x="320" y={Math.max(15, 125 - activeKw * 2.2)} fill="#FDE047" fontSize="10" fontWeight="bold" textAnchor="middle">
                    MPPT: {activeKw} kW @ {selectedString.baseVoltage}V
                  </text>
                </svg>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/10">
                <span className="flex items-center gap-1 text-emerald-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  P-V Power Curve (kW)
                </span>
                <span className="flex items-center gap-1 text-sky-400 font-bold">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  I-V Current Curve (Amps)
                </span>
                <span className="text-amber-300 font-bold">
                  High-Speed Tracking: 99.8% Accuracy
                </span>
              </div>
            </div>
          )}

          {/* Bottom Telemetry Bar */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-4 border-t border-white/10 text-white">
            <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Solar Irradiance</span>
              <span className="font-display font-extrabold text-xl text-amber-300 tabular-nums">
                {irradiance} W/m²
              </span>
              <span className="text-2xs text-slate-400 block mt-0.5">DNI Solar Flux</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Instant Array kW</span>
              <span className="font-display font-extrabold text-xl text-emerald-400 tabular-nums">
                {activeKw} kW
              </span>
              <span className="text-2xs text-emerald-300/80 block mt-0.5">
                {(activeKw * 100 / 49.8).toFixed(0)}% Capacity
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Est. Daily Yield</span>
              <span className="font-display font-extrabold text-xl text-sky-300 tabular-nums">
                {dailyTotalKwh} kWh
              </span>
              <span className="text-2xs text-sky-200/80 block mt-0.5">₹{dailySavingsInr} Saved</span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">CO₂ Offsets</span>
              <span className="font-display font-extrabold text-xl text-teal-300 tabular-nums">
                {co2OffsetKg} kg
              </span>
              <span className="text-2xs text-teal-200/80 block mt-0.5">~18 Trees Planted</span>
            </div>
          </div>
        </div>

        {/* Right Panel: Smart Inverter Multi-String Telemetry (4 Cols) */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-3xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wide block">
                  SolarGrid-Pro Inverter
                </span>
                <span className="text-[11px] text-slate-400 font-medium">Dual MPPT Inverter Station</span>
              </div>
              <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                98.6% Eff.
              </span>
            </div>

            {/* String Breakdown Cards */}
            <div className="space-y-2.5">
              {STRINGS_DATA.map((str) => {
                const strKw = (activeKw * str.share).toFixed(1);
                const strAmps = (strKw > 0 ? ((strKw * 1000) / str.baseVoltage).toFixed(1) : '0.0');
                const isSelected = selectedString.id === str.id;

                return (
                  <div
                    key={str.id}
                    onClick={() => setSelectedString(str)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white border-amber-500 shadow-sm ring-2 ring-amber-500/20'
                        : 'bg-white/80 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-amber-500' : 'bg-slate-400'}`} />
                        {str.name}
                      </span>
                      <span className="text-emerald-700 font-extrabold text-sm">{strKw} kW</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5 pt-1.5 border-t border-slate-100">
                      <span>{str.modules}</span>
                      <span className="font-mono font-bold text-slate-700">
                        {str.baseVoltage}V · {strAmps}A
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Grid Tie Electrical Quality Metrics */}
            <div className="p-3.5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-2 text-xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Three-Phase AC Grid Feed Quality
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 block">Frequency</span>
                  <span className="font-mono font-bold text-slate-800">50.02 Hz</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Power Factor</span>
                  <span className="font-mono font-bold text-emerald-700">0.99 Unity</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">THD Harmonic</span>
                  <span className="font-mono font-bold text-emerald-700">&lt; 1.8%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Inverter Heatsink</span>
                  <span className="font-mono font-bold text-slate-800">51.4°C (Safe)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <button
              onClick={() => toast.success(`Remote MPPT optimization executed for ${selectedString.name}`)}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <Zap size={14} />
              <span>Recalibrate MPPT Tracker</span>
            </button>
            <button
              onClick={() => toast.success('PV String Diagnostics & Thermal Audit summary prepared')}
              className="w-full py-2 px-4 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 shadow-2xs flex items-center justify-center gap-1.5 transition-all"
            >
              <span>Export PV String Audit Report</span>
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SolarIrradiationStudio3D;
