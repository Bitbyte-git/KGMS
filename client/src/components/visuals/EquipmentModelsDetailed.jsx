import React from 'react';

// ── CUMMINS C250D5 SILENT DIESEL GENERATOR (EXACT CAD 3D ISOMETRIC) ─────────
export const CumminsDetailedSvg = ({ isRunning, viewAngle, simTelemetry = {} }) => {
  const isCutaway = viewAngle === 'cutaway';
  const isTop = viewAngle === 'top';
  const isThermal = viewAngle === 'thermal';

  const rpm = simTelemetry.rpm || 1500;
  const volts = simTelemetry.voltage || 415;
  const kw = simTelemetry.activePowerKw || 172;
  const hz = simTelemetry.freq || 50.0;
  const temp = simTelemetry.coolantTemp || 84;

  return (
    <svg
      viewBox="0 0 760 420"
      className={`w-full max-w-2xl h-auto transition-transform duration-500 drop-shadow-[0_30px_45px_rgba(0,0,0,0.65)] ${
        isRunning ? 'animate-subtle-rumble' : ''
      }`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Cummins Factory Livery & Metallic Materials */}
        <linearGradient id="cumminsGreen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0B6E4F" />
          <stop offset="40%" stopColor="#075E43" />
          <stop offset="100%" stopColor="#043D2B" />
        </linearGradient>

        <linearGradient id="cumminsGreenRoof" x1="0%" y1="0%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#10805C" />
          <stop offset="60%" stopColor="#0C6B4D" />
          <stop offset="100%" stopColor="#064B34" />
        </linearGradient>

        <linearGradient id="cumminsGreenSide" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#07543C" />
          <stop offset="100%" stopColor="#032D20" />
        </linearGradient>

        <linearGradient id="heavySkidSteel" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="50%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>

        <linearGradient id="skidTopSteel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>

        <linearGradient id="chromeBevel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="45%" stopColor="#94A3B8" />
          <stop offset="55%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>

        <linearGradient id="stainlessExhaust" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="35%" stopColor="#94A3B8" />
          <stop offset="60%" stopColor="#CBD5E1" />
          <stop offset="85%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>

        <linearGradient id="dseScreenGlow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#052E16" />
          <stop offset="100%" stopColor="#022C22" />
        </linearGradient>

        <linearGradient id="copperWindings" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>

        {/* Hazard Safety Diagonal Stripes Pattern */}
        <pattern id="hazardStripes" width="20" height="20" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="10" height="20" fill="#EAB308" />
          <rect x="10" y="0" width="10" height="20" fill="#0F172A" />
        </pattern>

        {/* Radiator Cooling Honeycomb Mesh Pattern */}
        <pattern id="radiatorMesh" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2.2" fill="#0B132B" stroke="#1E293B" strokeWidth="0.8" />
        </pattern>

        {/* Heatmap Infrared Gradient */}
        <linearGradient id="thermalHeat" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="30%" stopColor="#06B6D4" />
          <stop offset="60%" stopColor="#EAB308" />
          <stop offset="85%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#F43F5E" />
        </linearGradient>
      </defs>

      {/* ── GROUND SHADOW & ANTI-VIBRATION ISOLATOR PADS ── */}
      <polygon points="100,285 380,395 670,285 390,185" fill="#020617" opacity="0.65" filter="blur(8px)" />

      {/* 4x Heavy-Duty Structural Rubber Vibration Isolator Mounts */}
      <ellipse cx="170" cy="305" rx="20" ry="10" fill="#090D16" stroke="#334155" strokeWidth="2" />
      <ellipse cx="360" cy="370" rx="20" ry="10" fill="#090D16" stroke="#334155" strokeWidth="2" />
      <ellipse cx="600" cy="290" rx="20" ry="10" fill="#090D16" stroke="#334155" strokeWidth="2" />
      <ellipse cx="400" cy="235" rx="18" ry="9" fill="#090D16" stroke="#334155" strokeWidth="2" />

      {/* ── HEAVY STRUCTURAL STEEL BASE SKID (With Integrated 500L Sub-Base Fuel Tank) ── */}
      {/* Skid Top Surface Deck */}
      <polygon points="120,270 380,365 650,270 390,185" fill="url(#skidTopSteel)" stroke="#475569" strokeWidth="1.5" />
      {/* Skid Left Front Flange Face */}
      <polygon points="120,270 380,365 380,395 120,300" fill="url(#heavySkidSteel)" stroke="#334155" strokeWidth="1.5" />
      {/* Skid Right Front Flange Face */}
      <polygon points="380,365 650,270 650,300 380,395" fill="#0A0E1A" stroke="#334155" strokeWidth="1.5" />

      {/* Heavy-Duty Dual Forklift Entry Pockets (Left & Right) */}
      <polygon points="190,325 240,342 240,362 190,345" fill="#020617" stroke="#EAB308" strokeWidth="1.5" />
      <polygon points="270,352 320,369 320,389 270,372" fill="#020617" stroke="#EAB308" strokeWidth="1.5" />
      {/* Right side forklift pockets */}
      <polygon points="440,365 490,348 490,368 440,385" fill="#020617" stroke="#EAB308" strokeWidth="1.5" />
      <polygon points="520,337 570,320 570,340 520,357" fill="#020617" stroke="#EAB308" strokeWidth="1.5" />

      {/* High-Visibility OSHA/ISO Yellow & Black Hazard Caution Stripes along Base Edge */}
      <polygon points="120,270 380,365 380,375 120,280" fill="url(#hazardStripes)" stroke="#0F172A" strokeWidth="0.8" />
      <polygon points="380,365 650,270 650,280 380,375" fill="url(#hazardStripes)" stroke="#0F172A" strokeWidth="0.8" />

      {/* Mechanical Brass Fuel Filler Cap & Glass Sight Gauge */}
      <ellipse cx="145" cy="275" rx="7" ry="4" fill="#CA8A04" stroke="#FDE047" strokeWidth="1.5" />
      <rect x="135" y="285" width="6" height="15" fill="#38BDF8" rx="2" stroke="#0284C7" strokeWidth="1" />
      <line x1="135" y1="297" x2="141" y2="297" stroke="#F43F5E" strokeWidth="2" /> {/* Fuel level red indicator */}

      {/* ── INTERNAL MECHANICAL COMPONENTS (RENDERED IN CUTAWAY VIEW) ── */}
      {isCutaway && (
        <g id="internalPowertrain" className="animate-in fade-in duration-300">
          {/* Cummins Engine Cylinder Block (Industrial Cast Iron) */}
          <polygon points="200,200 310,240 310,310 200,270" fill="#0F766E" stroke="#14B8A6" strokeWidth="2" />
          <polygon points="310,240 370,220 370,290 310,310" fill="#042F2E" stroke="#14B8A6" strokeWidth="2" />
          <polygon points="200,200 260,180 370,220 310,240" fill="#115E59" stroke="#2DD4BF" strokeWidth="2" />

          {/* Cast Iron Engine Ribs & Cylinder Head Cover */}
          <line x1="220" y1="215" x2="220" y2="265" stroke="#134E4A" strokeWidth="3" />
          <line x1="250" y1="225" x2="250" y2="275" stroke="#134E4A" strokeWidth="3" />
          <line x1="280" y1="235" x2="280" y2="285" stroke="#134E4A" strokeWidth="3" />
          {/* Red Cylinder Valve Cover */}
          <polygon points="210,195 270,175 360,210 300,230" fill="#DC2626" stroke="#EF4444" strokeWidth="2" />

          {/* Stamford Brushless Alternator Drum with Copper Windings Visible */}
          <ellipse cx="440" cy="270" rx="35" ry="50" fill="#334155" stroke="#64748B" strokeWidth="2" />
          <path d="M 440,220 L 520,190 L 520,290 L 440,320 Z" fill="#1E293B" stroke="#475569" strokeWidth="2" />
          <ellipse cx="520" cy="240" rx="35" ry="50" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
          {/* Internal Glowing Copper Stator Coils */}
          <rect x="455" y="235" width="45" height="40" fill="url(#copperWindings)" rx="4" />
          <line x1="465" y1="235" x2="465" y2="275" stroke="#78350F" strokeWidth="2" />
          <line x1="480" y1="235" x2="480" y2="275" stroke="#78350F" strokeWidth="2" />
          <line x1="495" y1="235" x2="495" y2="275" stroke="#78350F" strokeWidth="2" />

          {/* Holset Snail Turbocharger Compressor Housing */}
          <ellipse cx="280" cy="180" rx="16" ry="16" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <ellipse cx="276" cy="180" rx="9" ry="9" fill="#78350F" />
          <path d="M 280,165 Q 310,150 320,180" fill="none" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />

          {/* Dual Fleetguard Spin-on Fuel/Water Separator Filters (Signature Blue) */}
          <rect x="180" y="245" width="14" height="28" rx="6" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1" />
          <rect x="198" y="252" width="14" height="28" rx="6" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1" />

          {/* Donaldson Heavy Radial-Seal Air Filter Cannister */}
          <ellipse cx="330" cy="160" rx="16" ry="24" fill="#0F172A" stroke="#475569" strokeWidth="2" />
        </g>
      )}

      {/* ── EXTERIOR CUMMINS ACOUSTIC ENCLOSURE CANOPY (CHAMFERED ROOF 3D DESIGN) ── */}
      <g id="exteriorCanopy" opacity={isCutaway ? 0.28 : 1.0} className="transition-opacity duration-300">
        {/* Chamfered Roof Top Deck */}
        <polygon
          points="160,115 380,195 600,115 390,45"
          fill={isThermal ? 'url(#thermalHeat)' : 'url(#cumminsGreenRoof)'}
          stroke="#0F766E"
          strokeWidth="2"
        />

        {/* 45° Angled Chamfered Bevel Transitions */}
        <polygon points="140,140 160,115 390,45 370,65" fill="#044E36" opacity="0.8" />
        <polygon points="140,140 370,225 380,195 160,115" fill="#0D825E" opacity="0.8" />
        <polygon points="370,225 620,135 600,115 380,195" fill="#054530" opacity="0.9" />

        {/* Left Vertical Canopy Wall (Front Access Doors) */}
        <polygon
          points="140,140 370,225 370,325 140,240"
          fill={isThermal ? 'url(#thermalHeat)' : 'url(#cumminsGreen)'}
          stroke="#075E43"
          strokeWidth="2"
        />

        {/* Right Vertical Canopy Wall (Alternator End & Cooling Outflow) */}
        <polygon
          points="370,225 620,135 620,235 370,325"
          fill={isThermal ? 'url(#thermalHeat)' : 'url(#cumminsGreenSide)'}
          stroke="#054530"
          strokeWidth="2"
        />

        {/* ── ACOUSTIC AIR INTAKE LOUVER SLATS WITH 3D DEPTH SHADOWS (Left Wall) ── */}
        <g id="louvers" stroke="#042F2E" strokeWidth="3" strokeLinecap="round">
          {[175, 185, 195, 205, 215, 225].map((y, idx) => (
            <g key={idx}>
              <line x1="160" y1={y} x2="225" y2={y + 24} stroke="#021C14" strokeWidth="4" />
              <line x1="160" y1={y - 1} x2="225" y2={y + 23} stroke="#0D9488" strokeWidth="1.5" />
            </g>
          ))}
        </g>

        {/* ── DUAL ACOUSTIC ACCESS MAINTENANCE DOORS ── */}
        {/* Door 1 (Left Service Leaf) */}
        <polygon points="155,155 245,188 245,300 155,265" fill="#086145" stroke="#043D2B" strokeWidth="2" />
        {/* Door 2 (Right Service Leaf) */}
        <polygon points="255,191 355,228 355,318 255,282" fill="#086145" stroke="#043D2B" strokeWidth="2" />

        {/* Heavy Stainless Steel Recessed Drop-T Door Handles */}
        <rect x="230" y="240" width="8" height="15" fill="url(#chromeBevel)" rx="2" stroke="#334155" strokeWidth="1" />
        <line x1="234" y1="243" x2="234" y2="252" stroke="#0F172A" strokeWidth="2" />
        <rect x="268" y="254" width="8" height="15" fill="url(#chromeBevel)" rx="2" stroke="#334155" strokeWidth="1" />
        <line x1="272" y1="257" x2="272" y2="266" stroke="#0F172A" strokeWidth="2" />

        {/* Stainless Steel Heavy Butt Hinges (4x) */}
        <rect x="153" y="170" width="4" height="12" fill="url(#chromeBevel)" rx="1" />
        <rect x="153" y="245" width="4" height="12" fill="url(#chromeBevel)" rx="1" />
        <rect x="353" y="245" width="4" height="12" fill="url(#chromeBevel)" rx="1" />
        <rect x="353" y="295" width="4" height="12" fill="url(#chromeBevel)" rx="1" />

        {/* Transparent Tempered Glass Inspection Viewing Window */}
        <polygon points="270,205 340,230 340,265 270,240" fill="#032D20" stroke="#0D9488" strokeWidth="2" />
        <polygon points="272,207 338,231 338,263 272,239" fill="url(#dseScreenGlow)" opacity="0.9" />

        {/* ── AUTHENTIC DEEPSEA (DSE 7320) DIGITAL CONTROLLER IN WINDOW ── */}
        {/* Illuminated LCD Dot-Matrix Display */}
        <polygon points="280,217 330,235 330,250 280,232" fill="#022C22" stroke="#10B981" strokeWidth="1" />
        <text x="284" y="227" fill="#34D399" fontSize="6.5" fontFamily="monospace" fontWeight="bold">
          {volts}V {hz}Hz
        </text>
        <text x="284" y="234" fill="#34D399" fontSize="5.5" fontFamily="monospace">
          {rpm}RPM {kw}kW
        </text>
        {/* DSE Push Buttons & Mimic LEDs */}
        <circle cx="286" cy="238" r="1.8" fill="#10B981" className="animate-pulse" /> {/* Auto green LED */}
        <circle cx="294" cy="241" r="1.8" fill="#EF4444" /> {/* Stop red button */}
        <circle cx="302" cy="244" r="1.8" fill="#10B981" /> {/* Start green button */}
        <circle cx="310" cy="247" r="1.8" fill="#F59E0B" /> {/* Alarm amber */}

        {/* ── CUMMINS / KGMS EMBLEM & BADGES ── */}
        <polygon points="175,152 235,173 235,185 175,164" fill="#042F2E" stroke="#14B8A6" strokeWidth="1" />
        <text x="180" y="162" fill="#F8FAFC" fontSize="8" fontFamily="sans-serif" fontWeight="900" letterSpacing="0.8">
          CUMMINS
        </text>
        <text x="180" y="171" fill="#2DD4BF" fontSize="5.5" fontFamily="sans-serif" fontWeight="bold">
          POWER COMMAND 250 kVA
        </text>

        {/* High-Voltage ISO Hazard Warning Decal (Red/Yellow 415V Triangle) */}
        <polygon points="340,295 348,310 332,310" fill="#EAB308" stroke="#0F172A" strokeWidth="1" />
        <text x="337" y="308" fill="#0F172A" fontSize="6" fontWeight="bold">⚡</text>

        {/* Emergency Stop Push-Button Station (Red Mushroom Cap on Yellow Bezel) */}
        <ellipse cx="362" cy="240" rx="5" ry="7" fill="#EAB308" stroke="#713F12" strokeWidth="1" />
        <ellipse cx="362" cy="240" rx="3.5" ry="5" fill="#DC2626" stroke="#991B1B" strokeWidth="1" />

        {/* Right Wall Alternator Discharge Louvers */}
        <g stroke="#032D20" strokeWidth="2.5" strokeLinecap="round">
          {[160, 172, 184, 196, 208, 220].map((y, idx) => (
            <line key={idx} x1="420" y1={y + 35} x2="580" y2={y - 20} stroke="#043D2B" strokeWidth="3" />
          ))}
        </g>
      </g>

      {/* ── 4x HEAVY CRANE OVERHEAD LIFTING LUGS (CLEVIS EYELETS) ── */}
      <g id="liftingLugs">
        <ellipse cx="170" cy="118" rx="8" ry="12" fill="url(#chromeBevel)" stroke="#334155" strokeWidth="2" />
        <ellipse cx="170" cy="118" rx="4" ry="6" fill="#064B34" />

        <ellipse cx="380" cy="195" rx="8" ry="12" fill="url(#chromeBevel)" stroke="#334155" strokeWidth="2" />
        <ellipse cx="380" cy="195" rx="4" ry="6" fill="#064B34" />

        <ellipse cx="590" cy="118" rx="8" ry="12" fill="url(#chromeBevel)" stroke="#334155" strokeWidth="2" />
        <ellipse cx="590" cy="118" rx="4" ry="6" fill="#064B34" />

        <ellipse cx="390" cy="48" rx="8" ry="12" fill="url(#chromeBevel)" stroke="#334155" strokeWidth="2" />
        <ellipse cx="390" cy="48" rx="4" ry="6" fill="#064B34" />
      </g>

      {/* ── ROOFTOP INDUSTRIAL EXHAUST SILENCER WITH RAIN FLAPPER ── */}
      <g id="exhaustSystem">
        {/* Exhaust Muffler Cylindrical Drum */}
        <ellipse cx="290" cy="110" rx="22" ry="12" fill="#475569" stroke="#64748B" strokeWidth="2" />
        <path d="M 268,75 L 312,75 L 312,110 L 268,110 Z" fill="url(#stainlessExhaust)" stroke="#64748B" strokeWidth="2" />
        <ellipse cx="290" cy="75" rx="22" ry="12" fill="#64748B" stroke="#94A3B8" strokeWidth="2" />

        {/* Stainless Steel Vertical Exhaust Stub Pipe */}
        <rect x="282" y="32" width="16" height="44" fill="url(#stainlessExhaust)" stroke="#64748B" strokeWidth="1.5" />
        <ellipse cx="290" cy="32" rx="8" ry="4" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.5" />

        {/* Hinged Counter-Weighted Rain Flapper Cap */}
        <g
          className={`transition-transform duration-200 origin-[282px_32px] ${
            isRunning ? '-rotate-12 translate-y-[-4px]' : ''
          }`}
        >
          <ellipse cx="290" cy="30" rx="10" ry="5" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="282" y1="30" x2="274" y2="28" stroke="#1E293B" strokeWidth="3" /> {/* Flapper counter-weight */}
          <circle cx="273" cy="28" r="3" fill="#64748B" />
        </g>

        {/* Real-Time Animated Smoke & Exhaust Heat Ripple Stream */}
        {isRunning && (
          <g className="animate-pulse">
            <path
              d="M 290,26 Q 295,12 305,4 T 315,-10"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="6"
              strokeDasharray="8 6"
              strokeLinecap="round"
            />
            <circle cx="295" cy="18" r="4" fill="rgba(255,255,255,0.25)" filter="blur(2px)" />
            <circle cx="305" cy="8" r="6" fill="rgba(255,255,255,0.2)" filter="blur(3px)" />
            <circle cx="316" cy="-2" r="8" fill="rgba(255,255,255,0.15)" filter="blur(4px)" />
          </g>
        )}
      </g>
    </svg>
  );
};


// ── HONDA EU70is DIGITAL INVERTER GENERATOR (AERODYNAMIC CURVED RED & WHITE) ──
export const HondaDetailedSvg = ({ isRunning, simTelemetry = {} }) => {
  const kw = (simTelemetry.activePowerKw ? (simTelemetry.activePowerKw / 30).toFixed(1) : '5.5');
  const volts = 230;

  return (
    <svg
      viewBox="0 0 680 400"
      className={`w-full max-w-xl h-auto transition-transform duration-300 drop-shadow-[0_28px_40px_rgba(0,0,0,0.65)] ${
        isRunning ? 'animate-subtle-rumble' : ''
      }`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Signature Honda Passion Racing Red Gradient */}
        <linearGradient id="hondaRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="40%" stopColor="#DC2626" />
          <stop offset="85%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>

        <linearGradient id="hondaWhite" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>

        <linearGradient id="hondaBlackMatte" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>

        <linearGradient id="rubberTire" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0A0E1A" />
        </linearGradient>
      </defs>

      {/* Ground Shadow */}
      <ellipse cx="340" cy="355" rx="220" ry="32" fill="#020617" opacity="0.6" filter="blur(8px)" />

      {/* ── ALL-TERRAIN RUBBER TRANSPORT WHEELS (Left & Right) ── */}
      {/* Front Left Wheel */}
      <ellipse cx="210" cy="330" rx="32" ry="32" fill="url(#rubberTire)" stroke="#475569" strokeWidth="3" />
      <ellipse cx="210" cy="330" rx="18" ry="18" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" /> {/* Chrome hub */}
      <circle cx="210" cy="330" r="6" fill="#0F172A" />
      {/* Tire Tread Grooves */}
      <line x1="210" y1="298" x2="210" y2="306" stroke="#0F172A" strokeWidth="3" />
      <line x1="210" y1="354" x2="210" y2="362" stroke="#0F172A" strokeWidth="3" />
      <line x1="178" y1="330" x2="186" y2="330" stroke="#0F172A" strokeWidth="3" />
      <line x1="234" y1="330" x2="242" y2="330" stroke="#0F172A" strokeWidth="3" />

      {/* Front Right Wheel */}
      <ellipse cx="480" cy="330" rx="32" ry="32" fill="url(#rubberTire)" stroke="#475569" strokeWidth="3" />
      <ellipse cx="480" cy="330" rx="18" ry="18" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
      <circle cx="480" cy="330" r="6" fill="#0F172A" />

      {/* ── HONDA TUBULAR STEEL PERIMETER FRAME BASE ── */}
      <path
        d="M 170,325 L 510,325 L 510,335 L 170,335 Z"
        fill="#0F172A"
        stroke="#334155"
        strokeWidth="2"
      />
      {/* Rubber front stabilization feet */}
      <rect x="320" y="330" width="30" height="15" rx="3" fill="#090D16" stroke="#475569" strokeWidth="1.5" />

      {/* ── AERODYNAMIC SCULPTED HONDA BODY SHELL (PASSION RED CURVES) ── */}
      {/* Main Curved Red Outer Shell */}
      <path
        d="M 180,290 C 170,240 170,140 210,105 C 250,70 430,70 470,105 C 510,140 510,240 500,290 C 490,320 190,320 180,290 Z"
        fill="url(#hondaRed)"
        stroke="#991B1B"
        strokeWidth="3"
      />

      {/* Molded Aerodynamic Roof Contours & Recessed Fuel Neck */}
      <path
        d="M 230,105 C 260,85 420,85 450,105 C 470,120 450,145 430,145 C 380,145 280,145 250,145 C 230,145 210,120 230,105 Z"
        fill="#B91C1C"
        opacity="0.6"
      />

      {/* Central Black Ratcheting Fuel Filler Cap with Mechanical Gauge */}
      <ellipse cx="340" cy="110" rx="22" ry="10" fill="#0F172A" stroke="#475569" strokeWidth="2" />
      <circle cx="340" cy="110" r="8" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
      <line x1="337" y1="110" x2="343" y2="107" stroke="#EF4444" strokeWidth="2" /> {/* Fuel needle */}

      {/* ── CRISP WHITE CENTER/SIDE SERVICE MAINTENANCE PANEL ── */}
      <path
        d="M 215,160 C 215,150 465,150 465,160 L 460,285 C 460,295 220,295 220,285 Z"
        fill="url(#hondaWhite)"
        stroke="#CBD5E1"
        strokeWidth="2"
      />

      {/* HONDA Wing Logo & 3D Typography */}
      <text x="340" y="185" fill="#DC2626" fontSize="18" fontFamily="sans-serif" fontWeight="900" textAnchor="middle" letterSpacing="1">
        HONDA
      </text>
      <text x="340" y="198" fill="#475569" fontSize="8" fontFamily="sans-serif" fontWeight="bold" textAnchor="middle" letterSpacing="2">
        INVERTER EU70is
      </text>

      {/* ── HIGH-CONTRAST FRONT CONTROL CONSOLE (BLACK FASCIA) ── */}
      <rect x="235" y="208" width="210" height="72" rx="8" fill="url(#hondaBlackMatte)" stroke="#334155" strokeWidth="2" />

      {/* Honda i-Monitor Backlit LCD Readout Screen */}
      <rect x="245" y="216" width="60" height="26" rx="4" fill="#042F2E" stroke="#10B981" strokeWidth="1.5" />
      <text x="250" y="228" fill="#34D399" fontSize="9" fontFamily="monospace" fontWeight="bold">
        {kw} kW
      </text>
      <text x="250" y="238" fill="#34D399" fontSize="7" fontFamily="monospace">
        {volts}V 50Hz
      </text>

      {/* Eco-Throttle Green Rocker Switch */}
      <rect x="315" y="218" width="24" height="14" rx="2" fill="#065F46" stroke="#10B981" strokeWidth="1" />
      <text x="318" y="227" fill="#A7F3D0" fontSize="5.5" fontWeight="bold">ECO</text>
      <circle cx="332" cy="225" r="2" fill="#34D399" className="animate-pulse" />

      {/* Turn-Key Electric Start Ignition Switch */}
      <circle cx="358" cy="225" r="8" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
      <rect x="356" y="220" width="4" height="10" fill="#E2E8F0" rx="1" />

      {/* Dual 230V AC Industrial Twist-Lock Outlets with Spring Dust Caps */}
      <circle cx="395" cy="228" r="11" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
      <circle cx="395" cy="228" r="6" fill="#0F172A" />
      <circle cx="425" cy="228" r="11" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
      <circle cx="425" cy="228" r="6" fill="#0F172A" />

      {/* DC 12V Battery Charger Terminals (Red Positive / Black Negative) */}
      <circle cx="260" cy="262" r="5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1" />
      <circle cx="275" cy="262" r="5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1" />
      <text x="290" y="265" fill="#94A3B8" fontSize="7" fontWeight="bold">12V DC 8.3A</text>

      {/* Push-to-Reset Circuit Breakers */}
      <circle cx="395" cy="262" r="4" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2" />
      <circle cx="425" cy="262" r="4" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2" />

      {/* ── HEAVY-DUTY FOLD-DOWN TOWING HANDLE ── */}
      <path
        d="M 230,85 C 230,55 450,55 450,85"
        fill="none"
        stroke="#0F172A"
        strokeWidth="10"
        strokeLinecap="round"
      />
      {/* Textured Rubber Hand Grip */}
      <path
        d="M 300,58 L 380,58"
        fill="none"
        stroke="#475569"
        strokeWidth="14"
        strokeLinecap="round"
      />

      {/* Animated Clean Exhaust Port & Soft Heat Wave */}
      {isRunning && (
        <g className="animate-pulse">
          <circle cx="178" cy="250" r="6" fill="rgba(255,255,255,0.3)" filter="blur(3px)" />
          <circle cx="168" cy="242" r="9" fill="rgba(255,255,255,0.2)" filter="blur(4px)" />
        </g>
      )}
    </svg>
  );
};


// ── COMMERCIAL SOLAR BIFACIAL PV PLANT & 3-PHASE STRING INVERTER ─────────────
export const SolarDetailedSvg = ({ isRunning, simTelemetry = {} }) => {
  const kw = simTelemetry.activePowerKw || 48.6;
  const irradiance = 940; // W/m2

  return (
    <svg
      viewBox="0 0 760 420"
      className="w-full max-w-2xl h-auto drop-shadow-[0_28px_45px_rgba(0,0,0,0.65)]"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Deep Midnight Blue/Black Monocrystalline Solar Cell Texture */}
        <linearGradient id="solarCellSilicon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="35%" stopColor="#0F2459" />
          <stop offset="85%" stopColor="#0B1736" />
          <stop offset="100%" stopColor="#050B1A" />
        </linearGradient>

        <linearGradient id="anodizedAluminum" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="50%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>

        <linearGradient id="solarSunGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>

        {/* 10BB Multi-Busbar Silver Grid Pattern */}
        <pattern id="busbarPattern" width="40" height="24" patternUnits="userSpaceOnUse">
          <rect width="40" height="24" fill="none" stroke="#38BDF8" strokeWidth="0.5" strokeOpacity="0.4" />
          <line x1="8" y1="0" x2="8" y2="24" stroke="#E2E8F0" strokeWidth="0.8" strokeOpacity="0.8" />
          <line x1="20" y1="0" x2="20" y2="24" stroke="#E2E8F0" strokeWidth="0.8" strokeOpacity="0.8" />
          <line x1="32" y1="0" x2="32" y2="24" stroke="#E2E8F0" strokeWidth="0.8" strokeOpacity="0.8" />
        </pattern>
      </defs>

      {/* Ground Horizon & Rooftop Ballast Frame */}
      <polygon points="60,260 460,370 700,260 480,180" fill="#0A0E1A" opacity="0.6" filter="blur(8px)" />

      {/* ── 30° ARCHITECTURAL TILT MOUNTING RACKING SYSTEM (GALVANIZED C-CHANNELS) ── */}
      <g stroke="#475569" strokeWidth="3" strokeLinecap="round">
        {/* Support Struts & Triangulated Legs */}
        <line x1="120" y1="310" x2="120" y2="240" />
        <line x1="260" y1="355" x2="260" y2="280" />
        <line x1="400" y1="315" x2="400" y2="240" />
        <line x1="240" y1="210" x2="240" y2="150" />
        <line x1="380" y1="250" x2="380" y2="190" />
        <line x1="520" y1="210" x2="520" y2="150" />

        {/* Diagonal Cross-Bracing */}
        <line x1="120" y1="310" x2="240" y2="150" stroke="#334155" strokeWidth="2" />
        <line x1="260" y1="355" x2="380" y2="190" stroke="#334155" strokeWidth="2" />
        <line x1="400" y1="315" x2="520" y2="150" stroke="#334155" strokeWidth="2" />
      </g>

      {/* ── TIER-1 BIFACIAL MONOCRYSTALLINE SOLAR PANEL ARRAY (3D ISOMETRIC ROWS) ── */}
      {/* Front Row Panels (3 Multi-Cell Modules) */}
      <g id="frontPanels">
        {/* Panel 1 */}
        <polygon points="100,240 220,180 260,265 140,325" fill="url(#solarCellSilicon)" stroke="url(#anodizedAluminum)" strokeWidth="3" />
        <polygon points="104,242 216,184 256,263 144,321" fill="url(#busbarPattern)" />

        {/* Panel 2 */}
        <polygon points="230,175 350,115 390,200 270,260" fill="url(#solarCellSilicon)" stroke="url(#anodizedAluminum)" strokeWidth="3" />
        <polygon points="234,177 346,119 386,198 274,256" fill="url(#busbarPattern)" />

        {/* Panel 3 */}
        <polygon points="360,110 480,50 520,135 400,195" fill="url(#solarCellSilicon)" stroke="url(#anodizedAluminum)" strokeWidth="3" />
        <polygon points="364,112 476,54 516,133 404,191" fill="url(#busbarPattern)" />
      </g>

      {/* Rear Elevated Row Panels */}
      <g id="rearPanels" opacity="0.95">
        {/* Panel 4 */}
        <polygon points="170,170 290,110 330,195 210,255" fill="url(#solarCellSilicon)" stroke="url(#anodizedAluminum)" strokeWidth="3" />
        <polygon points="174,172 286,114 326,193 214,251" fill="url(#busbarPattern)" />

        {/* Panel 5 */}
        <polygon points="300,105 420,45 460,130 340,190" fill="url(#solarCellSilicon)" stroke="url(#anodizedAluminum)" strokeWidth="3" />
        <polygon points="304,107 416,49 456,128 344,186" fill="url(#busbarPattern)" />

        {/* Panel 6 */}
        <polygon points="430,40 550,-20 590,65 470,125" fill="url(#solarCellSilicon)" stroke="url(#anodizedAluminum)" strokeWidth="3" />
        <polygon points="434,42 546,-16 586,63 474,121" fill="url(#busbarPattern)" />
      </g>

      {/* ── COMMERCIAL 3-PHASE MPPT STRING INVERTER (WALL/RACK MOUNTED) ── */}
      <g id="stringInverter">
        {/* Inverter Aluminum Chassis */}
        <polygon points="560,200 660,150 660,290 560,340" fill="#334155" stroke="#64748B" strokeWidth="2" />
        <polygon points="520,220 560,200 560,340 520,360" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        <polygon points="520,220 620,170 660,150 560,200" fill="#475569" stroke="#94A3B8" strokeWidth="2" />

        {/* Rear Heatsink Extruded Cooling Fins */}
        <line x1="662" y1="160" x2="672" y2="155" stroke="#64748B" strokeWidth="2" />
        <line x1="662" y1="180" x2="672" y2="175" stroke="#64748B" strokeWidth="2" />
        <line x1="662" y1="200" x2="672" y2="195" stroke="#64748B" strokeWidth="2" />
        <line x1="662" y1="220" x2="672" y2="215" stroke="#64748B" strokeWidth="2" />
        <line x1="662" y1="240" x2="672" y2="235" stroke="#64748B" strokeWidth="2" />

        {/* Glowing High-Definition OLED Status Screen */}
        <polygon points="535,245 555,235 555,275 535,285" fill="#042F2E" stroke="#10B981" strokeWidth="1.5" />
        <circle cx="545" cy="255" r="3" fill="#34D399" className="animate-pulse" />
        <text x="536" y="270" fill="#6EE7B7" fontSize="5" fontFamily="monospace" fontWeight="bold">
          {kw}kW
        </text>

        {/* High-Voltage Rotary DC Disconnect Switch (Red handle on yellow collar) */}
        <ellipse cx="545" cy="305" rx="6" ry="8" fill="#EAB308" stroke="#CA8A04" strokeWidth="1" />
        <ellipse cx="545" cy="305" rx="3.5" ry="5" fill="#DC2626" />

        {/* Armoured DC Solar String Cabling Conduit */}
        <path
          d="M 400,200 Q 480,240 525,290"
          fill="none"
          stroke="#DC2626"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M 400,205 Q 480,245 525,295"
          fill="none"
          stroke="#0F172A"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Animated Moving Electrical Pulse Flow along Solar Cables */}
        {isRunning && (
          <path
            d="M 400,200 Q 480,240 525,290"
            fill="none"
            stroke="#FDE047"
            strokeWidth="3"
            strokeDasharray="6 14"
            className="animate-pulse"
          />
        )}
      </g>

      {/* ── CELESTIAL SUNLIGHT RAY BEAMS DESCENDING ON PV MATRIX ── */}
      {isRunning && (
        <g opacity="0.75" className="animate-pulse">
          <line x1="280" y1="0" x2="280" y2="120" stroke="url(#solarSunGlow)" strokeWidth="3" strokeDasharray="12 8" />
          <line x1="420" y1="0" x2="400" y2="100" stroke="url(#solarSunGlow)" strokeWidth="3" strokeDasharray="12 8" />
          <line x1="160" y1="20" x2="190" y2="180" stroke="url(#solarSunGlow)" strokeWidth="2" strokeDasharray="8 6" />
        </g>
      )}
    </svg>
  );
};
