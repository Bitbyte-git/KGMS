import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Rotate3d,
  Layers,
  Sun,
  Activity,
  Cpu,
  Sparkles,
  Zap,
  ShieldCheck,
  RefreshCw,
  Sliders,
  Radio,
  Clock,
  Compass,
  FileSpreadsheet,
  Download,
  Flame,
} from 'lucide-react';
import { selectActiveEdition, setActiveEdition } from '../../store/slices/editionSlice';
import EquipmentDigitalTwin3D from '../../components/visuals/EquipmentDigitalTwin3D';
import Canvas3DGeneratorTwin from '../../components/visuals/Canvas3DGeneratorTwin';
import SolarIrradiationStudio3D from '../../components/visuals/SolarIrradiationStudio3D';
import TactileGauges3D from '../../components/visuals/TactileGauges3D';
import TiltCard3D from '../../components/visuals/TiltCard3D';
import { BUSINESS_EDITIONS, EDITION_LABELS } from '../../utils/constants';

export default function DigitalTwinModule() {
  const dispatch = useDispatch();
  const activeEdition = useSelector(selectActiveEdition);
  const [activeTab, setActiveTab] = useState('photoreal');
  const [selectedAsset, setSelectedAsset] = useState(activeEdition || 'CUMMINS');
  const [telemetryState, setTelemetryState] = useState('NOMINAL');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleAssetChange = (edition) => {
    setSelectedAsset(edition);
    if (edition) {
      dispatch(setActiveEdition(edition));
    }
  };

  const tabs = [
    {
      id: 'photoreal',
      label: 'Photorealistic Studio 3D',
      sublabel: 'Interactive 3D Perspective & Thermal Kinematics',
      icon: Sparkles,
      color: 'teal',
    },
    {
      id: 'matrix-orbit',
      label: '360° Matrix Spatial Orbit',
      sublabel: 'Native Mathematical Projection & Wireframe',
      icon: Rotate3d,
      color: 'blue',
    },
    {
      id: 'solar-orbit',
      label: 'Rooftop Solar & Sun Orbit',
      sublabel: 'Architectural PV Array & Celestial Tracking',
      icon: Sun,
      color: 'amber',
    },
    {
      id: 'telemetry-cluster',
      label: 'Tactile Telemetry Cluster',
      sublabel: 'Physical Analog Dials & Bus Diagnostics',
      icon: Activity,
      color: 'rose',
    },
  ];

  return (
    <div className="space-y-6 max-w-full overflow-x-hidden">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-teal-100/40 via-blue-50/30 to-transparent rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200/80 inline-flex items-center gap-1.5 shadow-2xs">
                <Rotate3d size={13} className="text-teal-600 animate-spin-slow" />
                Dedicated Engineering Studio
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 inline-flex items-center gap-1.5">
                <Radio size={12} className="text-emerald-500 animate-pulse" />
                Digital Twin Engine v3.4 Active
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                WebGL & Canvas Matrix Hybrid
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              3D Digital Twin & Telemetry Studio
            </h1>
            <p className="text-sm text-slate-500 mt-1 max-w-2xl">
              Photorealistic spatial simulation, real-time kinematics, celestial rooftop solar trajectory tracking, and hardware-in-the-loop diagnostic telemetry.
            </p>
          </div>

          {/* Edition / Asset Selector */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center p-1 bg-slate-100/90 border border-slate-200/80 rounded-2xl shadow-inner">
              <button
                onClick={() => handleAssetChange('CUMMINS')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedAsset === 'CUMMINS'
                    ? 'bg-white text-blue-800 shadow-xs ring-1 ring-blue-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cummins Industrial
              </button>
              <button
                onClick={() => handleAssetChange('HONDA')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedAsset === 'HONDA'
                    ? 'bg-white text-rose-800 shadow-xs ring-1 ring-rose-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Honda Inverter
              </button>
              <button
                onClick={() => handleAssetChange('SOLAR')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedAsset === 'SOLAR'
                    ? 'bg-white text-amber-800 shadow-xs ring-1 ring-amber-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Solar Hybrid
              </button>
            </div>

            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200/80 text-slate-700 transition-all shadow-2xs hover:shadow-xs active:scale-95"
              title="Refresh Telemetry Stream"
            >
              <RefreshCw size={16} className={isRefreshing ? 'animate-spin text-teal-600' : ''} />
            </button>
          </div>
        </div>

        {/* Studio Top KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
          <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Active Twin Asset
            </span>
            <span className="font-display text-base font-bold text-slate-900 block mt-0.5 truncate">
              {selectedAsset === 'HONDA'
                ? 'Honda EU70is Inverter'
                : selectedAsset === 'SOLAR'
                ? 'SolarGrid-Pro 50kW'
                : 'Cummins C250D5 Silent'}
            </span>
            <span className="text-2xs text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Sync Nominal
            </span>
          </div>

          <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Spatial Rendering Engine
            </span>
            <span className="font-display text-base font-bold text-slate-900 block mt-0.5">
              60.0 FPS Stable
            </span>
            <span className="text-2xs text-teal-600 font-semibold mt-0.5 block">
              Cursor-Track 3D Parallax
            </span>
          </div>

          <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Mechanical Harmonic Vibration
            </span>
            <span className="font-display text-base font-bold text-slate-900 block mt-0.5">
              1.42 mm/s RMS
            </span>
            <span className="text-2xs text-emerald-600 font-semibold mt-0.5 block">
              ISO 10816-3 Class 1 Nominal
            </span>
          </div>

          <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Solar / Grid Load Share
            </span>
            <span className="font-display text-base font-bold text-slate-900 block mt-0.5">
              88.4% Efficiency
            </span>
            <span className="text-2xs text-blue-600 font-semibold mt-0.5 block">
              Zero Faults Detected
            </span>
          </div>
        </div>
      </div>

      {/* Main Studio Viewport Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100/90 border border-slate-200/80 rounded-2xl overflow-x-auto shadow-inner">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[200px] flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${
                isActive
                  ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <div
                className={`p-2 rounded-xl transition-colors ${
                  isActive
                    ? tab.color === 'teal'
                      ? 'bg-teal-50 text-teal-700'
                      : tab.color === 'blue'
                      ? 'bg-blue-50 text-blue-700'
                      : tab.color === 'amber'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Icon size={18} />
              </div>
              <div>
                <span className="block text-xs font-bold leading-tight">
                  {tab.label}
                </span>
                <span className="block text-[11px] text-slate-400 font-medium truncate">
                  {tab.sublabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Tab Viewport */}
      <div>
        {activeTab === 'photoreal' && (
          <div className="space-y-6">
            <EquipmentDigitalTwin3D defaultEdition={selectedAsset || activeEdition || 'CUMMINS'} />
          </div>
        )}

        {activeTab === 'matrix-orbit' && (
          <div className="space-y-6">
            <Canvas3DGeneratorTwin activeEdition={selectedAsset || activeEdition || 'CUMMINS'} />
          </div>
        )}

        {activeTab === 'solar-orbit' && (
          <div className="space-y-6">
            <SolarIrradiationStudio3D />
          </div>
        )}

        {activeTab === 'telemetry-cluster' && (
          <div className="space-y-6">
            <TactileGauges3D />
          </div>
        )}
      </div>

      {/* Bottom Telemetry & Diagnostics Log */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/70">
              <Cpu size={16} />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Hardware-in-the-Loop Diagnostic Stream & Event Ledger
              </h3>
              <p className="text-2xs text-slate-400">
                Sub-second sampling of telemetry variables across generator control units and solar MPPT inverters.
              </p>
            </div>
          </div>
          <span className="text-2xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            2,400 Packets/Min Recv
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-400 font-semibold">
                <th className="pb-2.5 font-bold">Timestamp</th>
                <th className="pb-2.5 font-bold">Node ID</th>
                <th className="pb-2.5 font-bold">Telemetry Channel</th>
                <th className="pb-2.5 font-bold">Measured Value</th>
                <th className="pb-2.5 font-bold">Threshold Limit</th>
                <th className="pb-2.5 font-bold">State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              <tr>
                <td className="py-2.5 font-mono text-2xs text-slate-500">17:48:22.104</td>
                <td className="py-2.5 font-mono font-bold text-slate-800">CUM-GEN-C250</td>
                <td className="py-2.5 font-medium">Stator Core Copper Temperature</td>
                <td className="py-2.5 font-mono font-bold text-slate-900">71.4 °C</td>
                <td className="py-2.5 text-slate-400">&lt; 95.0 °C</td>
                <td className="py-2.5">
                  <span className="px-2 py-0.5 rounded-full text-2xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                    NOMINAL
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-2.5 font-mono text-2xs text-slate-500">17:48:21.840</td>
                <td className="py-2.5 font-mono font-bold text-slate-800">SOLAR-INV-50K</td>
                <td className="py-2.5 font-medium">String 2 MPPT Tracking Efficiency</td>
                <td className="py-2.5 font-mono font-bold text-slate-900">99.4 %</td>
                <td className="py-2.5 text-slate-400">&gt; 98.0 %</td>
                <td className="py-2.5">
                  <span className="px-2 py-0.5 rounded-full text-2xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                    OPTIMAL
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-2.5 font-mono text-2xs text-slate-500">17:48:20.912</td>
                <td className="py-2.5 font-mono font-bold text-slate-800">HONDA-EU70</td>
                <td className="py-2.5 font-medium">Inverter Sine Wave THD (Distortion)</td>
                <td className="py-2.5 font-mono font-bold text-slate-900">1.82 %</td>
                <td className="py-2.5 text-slate-400">&lt; 2.50 %</td>
                <td className="py-2.5">
                  <span className="px-2 py-0.5 rounded-full text-2xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                    PURE SINE
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-2.5 font-mono text-2xs text-slate-500">17:48:19.450</td>
                <td className="py-2.5 font-mono font-bold text-slate-800">CUM-GEN-C250</td>
                <td className="py-2.5 font-medium">Engine Lube Oil Pressure</td>
                <td className="py-2.5 font-mono font-bold text-slate-900">4.85 bar</td>
                <td className="py-2.5 text-slate-400">3.5 - 6.0 bar</td>
                <td className="py-2.5">
                  <span className="px-2 py-0.5 rounded-full text-2xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                    NOMINAL
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
