import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Zap,
  Activity,
  Gauge,
  Thermometer,
  ShieldCheck,
  Rotate3d,
  Layers,
  Play,
  Square,
  AlertTriangle,
  Sparkles,
  Info,
  Sliders,
  ChevronRight,
  Maximize2,
  Cpu,
  Flame,
  Droplets,
  Wind,
} from 'lucide-react';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { CumminsDetailedSvg, HondaDetailedSvg, SolarDetailedSvg } from './EquipmentModelsDetailed';

const EQUIPMENT_MODELS = {
  CUMMINS: {
    name: 'Cummins C250D5 Silent Diesel Generator',
    rating: '250 kVA / 200 kWe',
    voltage: '415V, 3-Phase, 50 Hz',
    primeRating: 'Heavy Industrial Standby & Prime',
    engineModel: 'Cummins QSB6.7-G16 Electronic',
    alternatorModel: 'Stamford UCI274K Brushless',
    soundLevel: '68 dBA @ 7 meters',
    fuelCapacity: '450 Liters Sub-Base Tank',
    accentColor: '#0D9488',
    themeBg: 'from-teal-900 via-slate-900 to-slate-950',
    hotspots: [
      {
        id: 'engine',
        title: 'QSB6.7-G16 Engine Core',
        x: '38%',
        y: '48%',
        wear: '18%',
        status: 'Optimal',
        temp: '88°C',
        desc: '6-Cylinder in-line, 4-stroke, turbocharged & charge air cooled with High Pressure Common Rail (HPCR).',
      },
      {
        id: 'alternator',
        title: 'Stamford Brushless Alternator',
        x: '64%',
        y: '52%',
        wear: '12%',
        status: 'Active',
        temp: '62°C',
        desc: 'Self-excited, brushless, 12-lead reconnectable alternator with integrated SX460 digital AVR.',
      },
      {
        id: 'radiator',
        title: 'Tropical Heavy-Duty Radiator',
        x: '20%',
        y: '42%',
        wear: '24%',
        status: 'Normal',
        temp: '82°C',
        desc: '50°C ambient capable fin & tube radiator with pusher fan and safety guards.',
      },
      {
        id: 'controller',
        title: 'DSE 7320 Auto-Mains Failure Panel',
        x: '75%',
        y: '30%',
        wear: '5%',
        status: 'Standby / Auto',
        temp: '38°C',
        desc: 'Advanced telemetry controller monitoring engine speed, frequency, voltage, current & battery status.',
      },
      {
        id: 'turbo',
        title: 'Holset Wastegated Turbocharger',
        x: '42%',
        y: '36%',
        wear: '15%',
        status: 'Optimal',
        temp: '420°C',
        desc: 'High-boost wastegated turbocharger delivering rapid transient load acceptance.',
      },
    ],
  },
  HONDA: {
    name: 'Honda EU70is Silent Digital Inverter Generator',
    rating: '7.0 kVA Max / 5.5 kVA Rated',
    voltage: '230V, Single-Phase, 50 Hz',
    primeRating: 'Clean Sine-Wave Inverter Power',
    engineModel: 'Honda GX390 EFI Fuel Injected OHV',
    alternatorModel: 'Honda Ultra-Quiet Micro Inverter Unit',
    soundLevel: '58 dBA @ 7 meters (Eco-Throttle on)',
    fuelCapacity: '19.2 Liters Integrated Tank',
    accentColor: '#E11D48',
    themeBg: 'from-rose-950 via-slate-900 to-slate-950',
    hotspots: [
      {
        id: 'engine',
        title: 'Honda GX390 EFI Engine',
        x: '45%',
        y: '52%',
        wear: '14%',
        status: 'Optimal',
        temp: '74°C',
        desc: 'Electronic Fuel Injection (EFI) 4-stroke overhead valve engine with automatic choke.',
      },
      {
        id: 'inverter',
        title: 'Pure Sine Wave Inverter Core',
        x: '66%',
        y: '46%',
        wear: '8%',
        status: 'Active',
        temp: '44°C',
        desc: 'Computer-controlled inverter circuit delivering commercial grid-quality pure sine wave output.',
      },
      {
        id: 'canopy',
        title: 'Sound-Attenuated Enclosure',
        x: '28%',
        y: '40%',
        wear: '5%',
        status: 'Optimal',
        temp: '32°C',
        desc: 'Triple-chamber acoustic baffling and sound-absorbing foam casing for whisper-quiet operation.',
      },
      {
        id: 'ecothrottle',
        title: 'Eco-Throttle Microprocessor',
        x: '72%',
        y: '34%',
        wear: '3%',
        status: 'Active',
        temp: '30°C',
        desc: 'Smart load-sensing governor adjusting engine RPM precisely to required electrical load.',
      },
    ],
  },
  SOLAR: {
    name: 'SolarGrid-Pro 50kW Smart Hybrid Array & Inverter',
    rating: '50 kW DC Peak / 45 kVA AC Feed',
    voltage: '415V 3-Phase Synchronous Grid Export',
    primeRating: 'Commercial Rooftop & Microgrid ESS',
    engineModel: 'Tier-1 Mono PERC Bifacial 540W x 92 Modules',
    alternatorModel: 'High-Efficiency MPPT Transformerless Inverter',
    soundLevel: 'Silent (< 25 dBA)',
    fuelCapacity: '48 kWh LiFePO4 Battery Storage System',
    accentColor: '#D97706',
    themeBg: 'from-amber-950 via-slate-900 to-slate-950',
    hotspots: [
      {
        id: 'pv-array',
        title: 'Bifacial Solar String Array',
        x: '34%',
        y: '42%',
        wear: '4%',
        status: 'Irradiance 880 W/m²',
        temp: '48°C',
        desc: 'Multi-busbar half-cut mono cells capturing direct sunlight and ground albedo reflection.',
      },
      {
        id: 'inverter',
        title: 'Dual MPPT Smart Inverter (98.6% Eff)',
        x: '62%',
        y: '50%',
        wear: '6%',
        status: 'Grid Synchronized',
        temp: '51°C',
        desc: 'High-speed maximum power point tracking optimizing dynamic string voltage curves.',
      },
      {
        id: 'ess-battery',
        title: 'LiFePO4 Energy Storage Bank (48kWh)',
        x: '78%',
        y: '40%',
        wear: '9%',
        status: 'SOC: 84% Charged',
        temp: '26°C',
        desc: 'Modular lithium iron phosphate battery rack with active thermal balancing & BMS telemetry.',
      },
      {
        id: 'grid-meter',
        title: 'Bidirectional Smart Export Meter',
        x: '22%',
        y: '54%',
        wear: '2%',
        status: 'Exporting 34.2 kW',
        temp: '28°C',
        desc: 'Class-0.5 revenue grade bidirectional energy meter communicating via RS485 Modbus.',
      },
    ],
  },
};

export const EquipmentDigitalTwin3D = ({ defaultEdition = 'CUMMINS' }) => {
  const navigate = useNavigate();
  const [selectedEdition, setSelectedEdition] = useState(defaultEdition);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [isRunning, setIsRunning] = useState(true);
  const [viewAngle, setViewAngle] = useState('isometric'); // 'isometric', 'cutaway', 'thermal', 'top'
  const [renderType, setRenderType] = useState('photoreal'); // 'photoreal' | 'blueprint'
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [simTelemetry, setSimTelemetry] = useState({
    rpm: 1500,
    voltage: 415,
    freq: 50.1,
    loadPct: 68,
    coolantTemp: 84,
    oilPressure: 56,
    activePowerKw: 172,
  });

  const handleStageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTilt({
      x: ((-y / rect.height) * 10).toFixed(2),
      y: ((x / rect.width) * 12).toFixed(2),
    });
  };

  const handleStageMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const equipment = EQUIPMENT_MODELS[selectedEdition] || EQUIPMENT_MODELS.CUMMINS;

  // Real-time animated telemetry oscillation when simulator is running
  useEffect(() => {
    if (!isRunning) {
      setSimTelemetry((prev) => ({
        ...prev,
        rpm: 0,
        voltage: 0,
        freq: 0,
        loadPct: 0,
        activePowerKw: 0,
      }));
      return;
    }

    const interval = setInterval(() => {
      setSimTelemetry((prev) => {
        const jitter = (Math.random() - 0.5) * 4;
        const rpmJitter = Math.round((Math.random() - 0.5) * 6);
        return {
          ...prev,
          rpm: Math.max(1494, Math.min(1506, 1500 + rpmJitter)),
          voltage: Math.round(414 + Math.random() * 2),
          freq: Number((50.0 + Math.random() * 0.2).toFixed(1)),
          loadPct: Math.max(60, Math.min(85, Math.round(prev.loadPct + jitter))),
          coolantTemp: Math.max(82, Math.min(88, Math.round(prev.coolantTemp + (Math.random() - 0.45)))),
          oilPressure: Math.round(55 + Math.random() * 2),
          activePowerKw: Math.round(170 + Math.random() * 5),
        };
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [isRunning, selectedEdition]);

  // Set default active hotspot on edition change
  useEffect(() => {
    setActiveHotspot(equipment.hotspots[0]);
  }, [selectedEdition]);

  return (
    <div className="card-3d overflow-hidden w-full max-w-full bg-white border border-slate-200/90 shadow-card">
      {/* Top Header Bar */}
      <div className="px-5 sm:px-7 py-4.5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-50/80 via-white to-slate-50/50">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md transition-all duration-300 shrink-0"
            style={{ backgroundColor: equipment.accentColor }}
          >
            <Rotate3d size={22} className="animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-700 bg-teal-50 border border-teal-200/80 px-2 py-0.5 rounded-full">
                Interactive 3D Digital Twin
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">Telemetry v3.2</span>
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900 tracking-tight truncate mt-0.5">
              {equipment.name}
            </h2>
          </div>
        </div>

        {/* Edition Pill Selector & Simulator Toggle */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Edition Selector */}
          <div className="flex items-center p-1 bg-slate-100/90 border border-slate-200/80 rounded-2xl shadow-inner">
            {Object.keys(EQUIPMENT_MODELS).map((ed) => (
              <button
                key={ed}
                onClick={() => setSelectedEdition(ed)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedEdition === ed
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/60'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {ed}
              </button>
            ))}
          </div>

          {/* Engine Power Switch */}
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
              isRunning
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
            }`}
          >
            {isRunning ? (
              <>
                <Square size={12} className="fill-white" />
                <span>Sim Running</span>
              </>
            ) : (
              <>
                <Play size={12} className="fill-slate-700" />
                <span>Start Engine</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main 3D Viewport Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Left/Center: 3D Stage & Hotspot Interactive Canvas */}
        <div className="lg:col-span-8 p-6 sm:p-8 relative min-h-[380px] sm:min-h-[460px] flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 select-none">
          {/* 3D Perspective Grid Background */}
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid3d" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid3d)" />
            </svg>
          </div>

          {/* View Perspective & Render Fidelity Mode Toolbar */}
          <div className="relative z-10 flex items-center justify-between gap-3 text-xs flex-wrap">
            <div className="flex items-center gap-1.5 p-1 bg-white/10 backdrop-blur-md rounded-xl border border-white/15 text-white flex-wrap">
              <button
                onClick={() => { setViewAngle('isometric'); setRenderType('photoreal'); }}
                className={`px-2.5 py-1 rounded-lg text-2xs font-bold transition-all ${
                  viewAngle === 'isometric' && renderType === 'photoreal'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                Photorealistic 3D
              </button>
              <button
                onClick={() => { setViewAngle('cutaway'); setRenderType('photoreal'); }}
                className={`px-2.5 py-1 rounded-lg text-2xs font-bold transition-all ${
                  viewAngle === 'cutaway' && renderType === 'photoreal'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                Powertrain Cutaway
              </button>
              <button
                onClick={() => { setViewAngle('thermal'); }}
                className={`px-2.5 py-1 rounded-lg text-2xs font-bold transition-all ${
                  viewAngle === 'thermal'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                Thermal Heatmap
              </button>
              <button
                onClick={() => { setRenderType('blueprint'); }}
                className={`px-2.5 py-1 rounded-lg text-2xs font-bold transition-all ${
                  renderType === 'blueprint'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                CAD Blueprint
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-2xs font-bold">
                <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
                {isRunning ? 'Synchronized (Live)' : 'Engine Idle'}
              </span>
            </div>
          </div>

          {/* 3D Equipment Stage with Cursor-Tracking 3D Perspective Tilt */}
          <div
            onMouseMove={handleStageMouseMove}
            onMouseLeave={handleStageMouseLeave}
            style={{
              transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: 'transform 0.15s ease-out',
            }}
            className="relative my-auto flex items-center justify-center w-full max-w-2xl mx-auto py-3 select-none"
          >
            {/* Ambient Radial Color Glow */}
            <div
              className="absolute w-[80%] h-36 rounded-full blur-3xl opacity-35 -bottom-4 pointer-events-none transition-all duration-500"
              style={{ backgroundColor: equipment.accentColor }}
            />

            {/* Display: Real High-Resolution Photorealistic 3D Render vs CAD Blueprint */}
            {renderType === 'blueprint' ? (
              selectedEdition === 'HONDA' ? (
                <HondaDetailedSvg isRunning={isRunning} simTelemetry={simTelemetry} />
              ) : selectedEdition === 'SOLAR' ? (
                <SolarDetailedSvg isRunning={isRunning} simTelemetry={simTelemetry} />
              ) : (
                <CumminsDetailedSvg
                  isRunning={isRunning}
                  viewAngle={viewAngle}
                  simTelemetry={simTelemetry}
                />
              )
            ) : (
              <div className="relative w-full max-w-lg flex items-center justify-center">
                <img
                  src={
                    selectedEdition === 'HONDA'
                      ? '/assets/equipment/honda-generator-3d.jpg'
                      : selectedEdition === 'SOLAR'
                      ? '/assets/equipment/solar-plant-3d.jpg'
                      : viewAngle === 'cutaway'
                      ? '/assets/equipment/cummins-cutaway-3d.jpg'
                      : '/assets/equipment/cummins-generator-3d.jpg'
                  }
                  alt={equipment.name}
                  className={`w-full max-h-[360px] object-contain rounded-2xl drop-shadow-[0_25px_35px_rgba(0,0,0,0.85)] transition-all duration-300 ${
                    isRunning ? 'animate-subtle-rumble' : ''
                  } ${
                    viewAngle === 'thermal'
                      ? 'contrast-150 hue-rotate-180 brightness-95 saturate-200'
                      : ''
                  }`}
                />

                {/* Real-Time Thermal Heatmap Scan Line Overlay */}
                {viewAngle === 'thermal' && (
                  <div className="absolute inset-0 pointer-events-none rounded-2xl overflow-hidden border border-cyan-400/30">
                    <div className="w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse absolute top-1/2 -translate-y-1/2 shadow-[0_0_15px_#22d3ee]" />
                    <div className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-black/85 text-[10px] font-mono text-cyan-300 border border-cyan-500/50 shadow-md">
                      FLIR INFRARED · {simTelemetry.coolantTemp}°C TURBO EXHAUST PEAK
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Clickable 3D Hotspot Targets */}
            {equipment.hotspots.map((h) => {
              const isActive = activeHotspot?.id === h.id;
              return (
                <button
                  key={h.id}
                  onClick={() => setActiveHotspot(h)}
                  style={{ left: h.x, top: h.y }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 cursor-pointer focus:outline-none"
                  title={h.title}
                >
                  <span className="relative flex h-8 w-8 items-center justify-center">
                    <span
                      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        isActive ? 'bg-amber-400' : 'bg-teal-400'
                      }`}
                    />
                    <span
                      className={`relative inline-flex rounded-full h-6 w-6 items-center justify-center font-bold text-xs text-slate-900 border-2 transition-transform duration-200 group-hover:scale-125 shadow-lg ${
                        isActive
                          ? 'bg-amber-400 border-white ring-4 ring-amber-400/30'
                          : 'bg-white border-teal-500 text-teal-800'
                      }`}
                    >
                      <Cpu size={12} />
                    </span>
                  </span>

                  {/* Hotspot Floating Pin Card */}
                  <span
                    className={`absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2.5 py-1 rounded-lg text-[10px] font-bold text-white whitespace-nowrap pointer-events-none transition-all duration-150 ${
                      isActive
                        ? 'bg-slate-900/95 border border-amber-400/80 shadow-dropdown opacity-100'
                        : 'bg-slate-900/80 border border-white/20 opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {h.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bottom Interactive Spec Bar */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4 border-t border-white/10 text-white">
            <div className="p-2.5 rounded-xl bg-white/5 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-semibold text-slate-400 block uppercase">Prime Rating</span>
              <span className="font-display font-extrabold text-sm sm:text-base text-white">{equipment.rating}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-semibold text-slate-400 block uppercase">Voltage Output</span>
              <span className="font-display font-extrabold text-sm sm:text-base text-emerald-400">{simTelemetry.voltage}V</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-semibold text-slate-400 block uppercase">Engine Speed</span>
              <span className="font-display font-extrabold text-sm sm:text-base text-teal-300 tabular-nums">
                {simTelemetry.rpm} RPM
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 backdrop-blur-md border border-white/10">
              <span className="text-[10px] font-semibold text-slate-400 block uppercase">Active Frequency</span>
              <span className="font-display font-extrabold text-sm sm:text-base text-amber-300">
                {simTelemetry.freq} Hz
              </span>
            </div>
          </div>
        </div>

        {/* Right Panel: Interactive Component Deep Dive & Telemetry Gauges */}
        <div className="lg:col-span-4 p-6 sm:p-7 bg-white flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-200/80">
          <div>
            {/* Header: Selected Hotspot Details */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={13} className="text-teal-600" />
                Subsystem Diagnostics
              </span>
              {activeHotspot && (
                <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-bold">
                  {activeHotspot.status}
                </span>
              )}
            </div>

            {activeHotspot ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900 tracking-tight">
                    {activeHotspot.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1 font-normal">
                    {activeHotspot.desc}
                  </p>
                </div>

                {/* Micro Metric Gauges */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Wear & Tear</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-display font-extrabold text-lg text-slate-900">
                        {activeHotspot.wear}
                      </span>
                      <span className="text-2xs font-semibold text-emerald-600">82% Life Rem.</span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                        style={{ width: activeHotspot.wear }}
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Operating Temp</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-display font-extrabold text-lg text-slate-900">
                        {activeHotspot.temp}
                      </span>
                      <Thermometer size={16} className="text-rose-500" />
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-teal-500 to-amber-500 rounded-full w-2/3" />
                    </div>
                  </div>
                </div>

                {/* Subsystem Health Verdict */}
                <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200/70 text-xs text-teal-950 flex items-start gap-2.5">
                  <ShieldCheck size={16} className="text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-bold block text-teal-900">Verified OEM Compliance</strong>
                    Operating within nominal factory tolerances. Next scheduled preventive overhaul at 2,000 running hours.
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                Click any glowing hotspot on the 3D model to inspect subsystem diagnostics.
              </div>
            )}
          </div>

          {/* Quick Interactive Operational Actions */}
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
            <button
              onClick={() => toast.success(`Remote diagnostics scan started for ${equipment.name}`)}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <Activity size={14} className="text-teal-400" />
              <span>Run Automated Telemetry Scan</span>
            </button>

            <button
              onClick={() => {
                toast.success(`Opening Service Queue for ${equipment.name}...`);
                navigate('/service');
              }}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-2xs flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <span>Schedule Preventive Maintenance</span>
              <ChevronRight size={14} className="text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquipmentDigitalTwin3D;
