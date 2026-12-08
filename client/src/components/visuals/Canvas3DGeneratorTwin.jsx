import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Rotate3d,
  Layers,
  Sparkles,
  Play,
  Square,
  Activity,
  Maximize2,
  Minimize2,
  Sliders,
  Flame,
  Zap,
  Cpu,
  RefreshCw,
  Sun,
  Shield,
  Eye,
  Crosshair,
} from 'lucide-react';

// ── 3D Geometry Definition & Meshes ──────────────────────────────────
// A sophisticated multi-part 3D industrial model generator with true cylindrical
// and chamfered geometries for Cummins, Honda, and Solar editions.
const createGeneratorMesh = (edition = 'CUMMINS') => {
  // Helper to build 3D cuboids (center, width, height, depth, color, partId)
  const buildBox = (cx, cy, cz, w, h, d, color, partId, name) => {
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const vertices = [
      [-hw, -hh, -hd], [hw, -hh, -hd], [hw, hh, -hd], [-hw, hh, -hd], // front
      [-hw, -hh,  hd], [hw, -hh,  hd], [hw, hh,  hd], [-hw, hh,  hd], // back
    ].map(([x, y, z]) => [x + cx, y + cy, z + cz]);

    const faces = [
      { verts: [0, 1, 2, 3], normal: [0, 0, -1], color, partId, name }, // Front
      { verts: [5, 4, 7, 6], normal: [0, 0,  1], color, partId, name }, // Back
      { verts: [4, 0, 3, 7], normal: [-1, 0, 0], color, partId, name }, // Left
      { verts: [1, 5, 6, 2], normal: [ 1, 0, 0], color, partId, name }, // Right
      { verts: [3, 2, 6, 7], normal: [0,  1, 0], color, partId, name }, // Top
      { verts: [4, 5, 1, 0], normal: [0, -1, 0], color, partId, name }, // Bottom
    ];

    return { vertices, faces };
  };

  // Helper to build true 3D multi-faceted cylinders (Alternators, Mufflers, Wheels, Filters)
  const buildCylinder = (cx, cy, cz, radius, length, segments = 12, axis = 'x', color = '#64748B', partId = 'cyl', name = 'Cylinder') => {
    const vertices = [];
    const halfLen = length / 2;

    for (let i = 0; i < segments; i++) {
      const theta = (i * 2 * Math.PI) / segments;
      const c = Math.cos(theta) * radius;
      const s = Math.sin(theta) * radius;
      if (axis === 'x') {
        vertices.push([cx - halfLen, cy + c, cz + s]); // end 1
        vertices.push([cx + halfLen, cy + c, cz + s]); // end 2
      } else if (axis === 'y') {
        vertices.push([cx + c, cy - halfLen, cz + s]); // end 1
        vertices.push([cx + c, cy + halfLen, cz + s]); // end 2
      } else {
        vertices.push([cx + c, cy + s, cz - halfLen]); // end 1
        vertices.push([cx + c, cy + s, cz + halfLen]); // end 2
      }
    }

    const faces = [];
    for (let i = 0; i < segments; i++) {
      const next = (i + 1) % segments;
      const idx1 = i * 2;
      const idx2 = i * 2 + 1;
      const idx3 = next * 2 + 1;
      const idx4 = next * 2;
      const thetaMid = ((i + 0.5) * 2 * Math.PI) / segments;
      const norm = axis === 'x'
        ? [0, Math.cos(thetaMid), Math.sin(thetaMid)]
        : axis === 'y'
        ? [Math.cos(thetaMid), 0, Math.sin(thetaMid)]
        : [Math.cos(thetaMid), Math.sin(thetaMid), 0];

      faces.push({
        verts: [idx1, idx2, idx3, idx4],
        normal: norm,
        color,
        partId,
        name,
      });
    }

    // End Caps
    const cap1 = [], cap2 = [];
    for (let i = 0; i < segments; i++) {
      cap1.push(i * 2);
      cap2.unshift(i * 2 + 1);
    }
    faces.push({
      verts: cap1,
      normal: axis === 'x' ? [-1, 0, 0] : axis === 'y' ? [0, -1, 0] : [0, 0, -1],
      color,
      partId,
      name,
    });
    faces.push({
      verts: cap2,
      normal: axis === 'x' ? [1, 0, 0] : axis === 'y' ? [0, 1, 0] : [0, 0, 1],
      color,
      partId,
      name,
    });

    return { vertices, faces };
  };

  // Helper to build realistic 3D acoustic canopy with 45° chamfered roof bevels
  const buildChamferCanopy = (cx, cy, cz, w, h, d, chamfer = 18, color = '#065F46', partId = 'canopy', name = 'Acoustic Canopy') => {
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const yBase = -hh;
    const yEaves = hh - chamfer;
    const yRoof = hh;

    const vertices = [
      // Base bottom ring 0-3
      [-hw, yBase, -hd], [hw, yBase, -hd], [hw, yBase, hd], [-hw, yBase, hd],
      // Eaves level ring 4-7
      [-hw, yEaves, -hd], [hw, yEaves, -hd], [hw, yEaves, hd], [-hw, yEaves, hd],
      // Inset roof top deck ring 8-11
      [-hw + chamfer, yRoof, -hd + chamfer],
      [hw - chamfer, yRoof, -hd + chamfer],
      [hw - chamfer, yRoof, hd - chamfer],
      [-hw + chamfer, yRoof, hd - chamfer],
    ].map(([x, y, z]) => [x + cx, y + cy, z + cz]);

    const faces = [
      // Vertical Lower Walls
      { verts: [0, 1, 5, 4], normal: [0, 0, -1], color, partId, name }, // Front wall
      { verts: [2, 3, 7, 6], normal: [0, 0, 1], color, partId, name }, // Back wall
      { verts: [3, 0, 4, 7], normal: [-1, 0, 0], color, partId, name }, // Left wall
      { verts: [1, 2, 6, 5], normal: [1, 0, 0], color, partId, name }, // Right wall
      // 45° Chamfered Roof Slopes
      { verts: [4, 5, 9, 8], normal: [0, 0.7, -0.7], color, partId, name }, // Front slope
      { verts: [6, 7, 11, 10], normal: [0, 0.7, 0.7], color, partId, name }, // Back slope
      { verts: [7, 4, 8, 11], normal: [-0.7, 0.7, 0], color, partId, name }, // Left slope
      { verts: [5, 6, 10, 9], normal: [0.7, 0.7, 0], color, partId, name }, // Right slope
      // Top Roof Flat Deck
      { verts: [8, 9, 10, 11], normal: [0, 1, 0], color, partId, name },
    ];

    return { vertices, faces };
  };

  const parts = [];

  if (edition === 'HONDA') {
    // ── HONDA EU70is AERODYNAMIC DIGITAL INVERTER ──
    // 1. Black Tubular Subframe & Transport Base
    parts.push(buildBox(0, -55, 0, 260, 18, 140, '#0F172A', 'skid', 'Honda Heavy Tubular Frame'));
    // 2. All-Terrain Rubber Wheels (Left & Right Cylinders)
    parts.push(buildCylinder(-100, -55, -80, 26, 18, 12, 'z', '#1E293B', 'wheel-fl', 'All-Terrain Wheel FL'));
    parts.push(buildCylinder(100, -55, -80, 26, 18, 12, 'z', '#1E293B', 'wheel-fr', 'All-Terrain Wheel FR'));
    parts.push(buildCylinder(-100, -55, 80, 26, 18, 12, 'z', '#1E293B', 'wheel-rl', 'All-Terrain Wheel RL'));
    parts.push(buildCylinder(100, -55, 80, 26, 18, 12, 'z', '#1E293B', 'wheel-rr', 'All-Terrain Wheel RR'));

    // 3. Signature Honda Passion Racing Red Sculpted Canopy Shell
    parts.push(buildChamferCanopy(0, 0, 0, 240, 95, 130, 22, '#DC2626', 'canopy', 'Honda Racing Red Aerodynamic Shell'));
    // 4. Pearl White Service Panel Inset
    parts.push(buildBox(0, 0, -68, 160, 60, 6, '#F8FAFC', 'panel', 'White Service Maintenance Access Hatch'));
    // 5. Front Black Console with Digital i-Monitor Readout
    parts.push(buildBox(0, 5, 68, 140, 50, 6, '#090D16', 'controller', 'Honda i-Monitor Control Console'));
    // 6. Cylindrical Fuel Filler Neck & Mechanical Cap
    parts.push(buildCylinder(0, 56, 0, 20, 16, 12, 'y', '#1E293B', 'fuel', 'Integrated Fuel Cap & Gauge'));
    // 7. Internal Inverter Sine-Wave Core & OHV GX390 Engine Block
    parts.push(buildBox(0, -10, 0, 140, 55, 75, '#475569', 'engine', 'Honda GX390 EFI Inverter Powertrain'));
    // 8. Fold-Down Heavy Tubular Towing Handle
    parts.push(buildCylinder(0, 48, -75, 10, 160, 10, 'x', '#0F172A', 'handle', 'Heavy Tubular Towing Handle'));

  } else if (edition === 'SOLAR') {
    // ── COMMERCIAL SOLAR PV PLANT & 3-PHASE STRING INVERTER ──
    // 1. Galvanized Structural Steel Racking Base
    parts.push(buildBox(0, -60, 0, 320, 16, 180, '#334155', 'skid', 'Galvanized Structural Racking Base'));
    // 2. Front Row Tier-1 550W Monocrystalline PV Panels (Deep Solar Blue)
    parts.push(buildBox(-70, -10, 40, 150, 8, 110, '#1E3A8A', 'engine', 'Mono Bifacial PV String 1'));
    // 3. Rear Elevated Row Monocrystalline PV Panels
    parts.push(buildBox(70, 25, -30, 150, 8, 110, '#1E3A8A', 'radiator', 'Mono Bifacial PV String 2'));
    // 4. Commercial MPPT String Inverter (Brushed Titanium Aluminum)
    parts.push(buildBox(130, 0, 50, 55, 80, 45, '#64748B', 'controller', '50kW 3-Phase MPPT String Inverter'));
    // 5. Extruded Rear Heatsink Fins (Cooling)
    parts.push(buildBox(160, 0, 50, 8, 75, 40, '#475569', 'alternator', 'Extruded Aluminum Heatsink'));
    // 6. High-Voltage Rotary DC Disconnect Switch (Cylindrical)
    parts.push(buildCylinder(130, -25, 76, 12, 10, 10, 'z', '#EAB308', 'turbo', 'Rotary DC Isolator Switch'));

  } else {
    // ── CUMMINS C250D5 SILENT DIESEL GENERATOR (FLAGSHIP INDUSTRIAL) ──
    // 1. Heavy Structural C-Channel Steel Skid Base & 500L Tank
    parts.push(buildBox(0, -60, 0, 330, 24, 160, '#0F172A', 'skid', 'Heavy Structural Steel Skid & 500L Tank'));
    // Yellow & Black Hazard Striping Edge
    parts.push(buildBox(0, -49, -81, 330, 4, 3, '#EAB308', 'skid', 'OSHA Safety Hazard Warning Trim'));
    parts.push(buildBox(0, -49, 81, 330, 4, 3, '#EAB308', 'skid', 'OSHA Safety Hazard Warning Trim'));

    // 2. Heavy Engine Block (Cummins QSB6.7 Cast Iron)
    parts.push(buildBox(-35, -15, 0, 125, 65, 85, '#0D7B64', 'engine', 'Cummins QSB6.7 Diesel Engine'));
    // Red Cylinder Head Valve Cover
    parts.push(buildBox(-35, 24, 0, 115, 14, 75, '#DC2626', 'cylinder', 'Red Cylinder Valve Cover'));

    // 3. Dual Fleetguard Blue Spin-on Fuel Filters (Real Cylinders)
    parts.push(buildCylinder(-85, -10, 45, 10, 30, 10, 'y', '#1D4ED8', 'engine', 'Fleetguard Fuel Filter 1'));
    parts.push(buildCylinder(-68, -10, 45, 10, 30, 10, 'y', '#1D4ED8', 'engine', 'Fleetguard Fuel Filter 2'));

    // 4. Stamford Brushless Alternator (True 3D Multi-Faceted Cylinder)
    parts.push(buildCylinder(85, -15, 0, 42, 95, 16, 'x', '#475569', 'alternator', 'Stamford Brushless Alternator'));
    // Alternator Copper Stator Band
    parts.push(buildCylinder(85, -15, 0, 43, 30, 16, 'x', '#D97706', 'alternator', 'Copper Electromagnetic Stator'));

    // 5. Heavy Industrial Radiator Core & Shroud
    parts.push(buildBox(-130, -5, 0, 30, 95, 120, '#1E293B', 'radiator', 'Tropical Heavy-Duty Radiator Core'));
    // Circular Radiator Pusher Fan Shroud
    parts.push(buildCylinder(-112, -5, 0, 38, 8, 12, 'x', '#0F172A', 'radiator', 'Radiator Fan Shroud Cowl'));

    // 6. Holset High-Boost Turbocharger Snail Housing
    parts.push(buildCylinder(-35, 15, -48, 16, 22, 10, 'z', '#F59E0B', 'turbo', 'Holset Turbocharger Snail'));

    // 7. Rooftop Industrial Stainless Steel Exhaust Silencer Drum (True Cylinder)
    parts.push(buildCylinder(-25, 78, -20, 18, 65, 14, 'x', '#94A3B8', 'exhaust', 'Stainless Exhaust Silencer Drum'));
    // Vertical Exhaust Stub Pipe & Rain Flapper Lid
    parts.push(buildCylinder(-48, 104, -20, 7, 36, 10, 'y', '#CBD5E1', 'exhaust', 'Vertical Exhaust Tailpipe'));
    parts.push(buildCylinder(-48, 123, -20, 9, 3, 10, 'y', '#475569', 'exhaust', 'Hinged Rain Flapper Cap'));

    // 8. DeepSea DSE 7320 Controller Console Panel
    parts.push(buildBox(120, 35, 35, 45, 55, 25, '#0B132B', 'controller', 'DSE 7320 Digital Telemetry Panel'));
    // Illuminated Green Dot-Matrix Screen Glass
    parts.push(buildBox(120, 42, 48, 30, 18, 2, '#10B981', 'controller', 'Backlit LCD Digital Telemetry'));

    // 9. 4x Heavy Steel Crane Lifting Eyelet Lugs on Roof Corners
    parts.push(buildCylinder(-115, 68, -55, 6, 10, 8, 'y', '#E2E8F0', 'skid', 'Crane Lifting Lug 1'));
    parts.push(buildCylinder(115, 68, -55, 6, 10, 8, 'y', '#E2E8F0', 'skid', 'Crane Lifting Lug 2'));
    parts.push(buildCylinder(-115, 68, 55, 6, 10, 8, 'y', '#E2E8F0', 'skid', 'Crane Lifting Lug 3'));
    parts.push(buildCylinder(115, 68, 55, 6, 10, 8, 'y', '#E2E8F0', 'skid', 'Crane Lifting Lug 4'));

    // 10. Flagship Acoustic Soundproof Canopy with 45° Chamfered Roof
    parts.push(buildChamferCanopy(0, 0, 0, 310, 130, 150, 18, '#065F46', 'canopy', 'Cummins Acoustic Soundproof Enclosure'));
  }

  return parts;
};

export const Canvas3DGeneratorTwin = ({ activeEdition = 'CUMMINS' }) => {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  // 3D Viewport Controls
  const [rotation, setRotation] = useState({ x: 0.35, y: -0.65 });
  const [zoom, setZoom] = useState(1.0);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });
  const [autoRotate, setAutoRotate] = useState(true);
  const [renderMode, setRenderMode] = useState('shaded'); // 'shaded', 'wireframe', 'exploded', 'thermal'
  const [explodeDistance, setExplodeDistance] = useState(0);
  const [selectedPart, setSelectedPart] = useState('engine');
  const [isRunning, setIsRunning] = useState(true);
  const [rpm, setRpm] = useState(1500);

  const meshes = useRef(createGeneratorMesh(activeEdition));
  const particles = useRef([]);
  const animFrameId = useRef(null);

  // Update 3D geometric mesh when edition changes
  useEffect(() => {
    meshes.current = createGeneratorMesh(activeEdition);
  }, [activeEdition]);

  // Dynamic colors based on business edition
  const getEditionColor = useCallback(() => {
    switch (activeEdition) {
      case 'HONDA': return '#E11D48';
      case 'SOLAR': return '#D97706';
      default: return '#0D9488';
    }
  }, [activeEdition]);

  // Initialize animated 3D particle stream
  useEffect(() => {
    const pts = [];
    for (let i = 0; i < 70; i++) {
      pts.push({
        x: (Math.random() - 0.5) * 260,
        y: (Math.random() - 0.5) * 80,
        z: (Math.random() - 0.5) * 120,
        vx: 1.2 + Math.random() * 2,
        vy: (Math.random() - 0.5) * 0.5,
        vz: (Math.random() - 0.5) * 0.5,
        life: Math.random() * 100,
        color: Math.random() > 0.5 ? '#38BDF8' : '#2DD4BF',
      });
    }
    particles.current = pts;
  }, []);

  // Update exploded distance based on mode
  useEffect(() => {
    if (renderMode === 'exploded') {
      setExplodeDistance(1);
    } else {
      setExplodeDistance(0);
    }
  }, [renderMode]);

  // 3D Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = canvas.parentElement.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement.clientHeight || 500);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    const lightDir = [-0.5, 0.8, -0.6];
    const lightLen = Math.sqrt(lightDir[0] ** 2 + lightDir[1] ** 2 + lightDir[2] ** 2);
    const normLight = lightDir.map((l) => l / lightLen);

    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      // Auto rotation when idle
      let currentRotY = rotation.y;
      if (autoRotate && !isDragging) {
        currentRotY += 0.004;
      }

      const radX = rotation.x;
      const radY = currentRotY;

      const cosX = Math.cos(radX), sinX = Math.sin(radX);
      const cosY = Math.cos(radY), sinY = Math.sin(radY);

      const fov = 450 * zoom;
      const originX = width / 2;
      const originY = height / 2 + 30;

      // Dynamic 3D Grid on ground floor
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
      ctx.lineWidth = 1;
      const gridSize = 280;
      const gridStep = 40;
      for (let gx = -gridSize; gx <= gridSize; gx += gridStep) {
        // Project 3D lines
        const p1x = gx * cosY - (-gridSize) * sinY;
        const p1z = gx * sinY + (-gridSize) * cosY + 450;
        const p1y = -85;
        const s1x = originX + (p1x * fov) / p1z;
        const s1y = originY - (p1y * cosX - (p1z - 450) * sinX) * (fov / p1z);

        const p2x = gx * cosY - gridSize * sinY;
        const p2z = gx * sinY + gridSize * cosY + 450;
        const p2y = -85;
        const s2x = originX + (p2x * fov) / p2z;
        const s2y = originY - (p2y * cosX - (p2z - 450) * sinX) * (fov / p2z);

        ctx.beginPath();
        ctx.moveTo(s1x, s1y);
        ctx.lineTo(s2x, s2y);
        ctx.stroke();
      }

      // Collect all 3D faces across all mesh parts for Painter's Algorithm (Depth Sort)
      const renderFaces = [];

      meshes.current.forEach((part) => {
        let offsetX = 0, offsetY = 0, offsetZ = 0;
        // Explode offset
        if (explodeDistance > 0) {
          if (part.faces[0].partId === 'canopy') offsetY = 80 * explodeDistance;
          if (part.faces[0].partId === 'cylinder') offsetY = 50 * explodeDistance;
          if (part.faces[0].partId === 'radiator') offsetX = -90 * explodeDistance;
          if (part.faces[0].partId === 'alternator') offsetX = 75 * explodeDistance;
          if (part.faces[0].partId === 'turbo') offsetZ = -60 * explodeDistance;
          if (part.faces[0].partId === 'controller') {
            offsetX = 60 * explodeDistance;
            offsetY = 40 * explodeDistance;
          }
        }

        // Transform vertices
        const transformedVerts = part.vertices.map(([vx, vy, vz]) => {
          const x = vx + offsetX;
          const y = vy + offsetY;
          const z = vz + offsetZ;

          // Rotate Y
          const x1 = x * cosY - z * sinY;
          const z1 = x * sinY + z * cosY;

          // Rotate X
          const y2 = y * cosX - z1 * sinX;
          const z2 = y * sinX + z1 * cosX + 450; // Camera distance

          // Project to 2D screen
          const projX = originX + (x1 * fov) / z2;
          const projY = originY - (y2 * fov) / z2;

          return { x: projX, y: projY, z: z2 };
        });

        part.faces.forEach((face) => {
          // Calculate face average Z for depth sorting
          const avgZ = face.verts.reduce((sum, vIdx) => sum + transformedVerts[vIdx].z, 0) / face.verts.length;

          // Transformed normal for flat shading
          const [nx, ny, nz] = face.normal;
          const tnx = nx * cosY - nz * sinY;
          const tnz = nx * sinY + nz * cosY;
          const tny = ny * cosX - tnz * sinX;

          // Dot product with directional light
          const intensity = Math.max(0.15, Math.min(1.0, -(tnx * normLight[0] + tny * normLight[1] + tnz * normLight[2])));

          renderFaces.push({
            face,
            verts: face.verts.map((idx) => transformedVerts[idx]),
            avgZ,
            intensity,
            partId: face.partId,
            name: face.name,
          });
        });
      });

      // Sort faces back-to-front
      renderFaces.sort((a, b) => b.avgZ - a.avgZ);

      // Draw 3D Faces
      renderFaces.forEach(({ face, verts, intensity, partId }) => {
        const isSelected = selectedPart === partId;

        ctx.beginPath();
        ctx.moveTo(verts[0].x, verts[0].y);
        for (let i = 1; i < verts.length; i++) {
          ctx.lineTo(verts[i].x, verts[i].y);
        }
        ctx.closePath();

        if (renderMode === 'wireframe') {
          ctx.strokeStyle = isSelected ? '#F59E0B' : getEditionColor();
          ctx.lineWidth = isSelected ? 2 : 1;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
          ctx.fill();
          ctx.stroke();
        } else if (renderMode === 'thermal') {
          // Heatmap simulation based on part
          let heatColor = 'rgba(56, 189, 248, 0.7)'; // Cool 30°C
          if (partId === 'engine') heatColor = 'rgba(234, 88, 12, 0.85)'; // Hot 85°C
          if (partId === 'turbo') heatColor = 'rgba(225, 29, 72, 0.95)'; // Extreme 420°C
          if (partId === 'exhaust') heatColor = 'rgba(244, 63, 94, 0.9)';
          if (partId === 'radiator') heatColor = 'rgba(245, 158, 11, 0.8)';
          ctx.fillStyle = heatColor;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          // Shaded Solid Mode
          if (partId === 'canopy') {
            ctx.fillStyle = 'rgba(241, 245, 249, 0.35)'; // Frosted glass canopy
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
            ctx.lineWidth = 1.5;
            ctx.fill();
            ctx.stroke();
          } else {
            // Apply lighting intensity to base color
            let baseHex = face.color;
            if (partId === 'engine') baseHex = getEditionColor();

            ctx.fillStyle = baseHex;
            ctx.fill();

            // Specular / Shading Overlay
            ctx.fillStyle = `rgba(0, 0, 0, ${(1 - intensity) * 0.45})`;
            ctx.fill();

            // Accent Glow on Selection
            if (isSelected) {
              ctx.strokeStyle = '#F59E0B';
              ctx.lineWidth = 2.5;
              ctx.stroke();
            } else {
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
      });

      // Render 3D Animated Energy Particles
      if (isRunning) {
        particles.current.forEach((p) => {
          p.x += p.vx;
          if (p.x > 140) p.x = -130;

          const px = p.x * cosY - p.z * sinY;
          const pz = p.x * sinY + p.z * cosY + 450;
          const py = p.y * cosX - (pz - 450) * sinX;

          const sx = originX + (px * fov) / pz;
          const sy = originY - (py * fov) / pz;

          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(1, (2.5 * fov) / pz), 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.shadowBlur = 0; // reset
        });
      }

      animFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [rotation, zoom, autoRotate, renderMode, explodeDistance, selectedPart, isRunning, activeEdition, getEditionColor]);

  // Mouse & Touch Orbit Interactions
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setAutoRotate(false);
    setLastMouse({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - lastMouse.x;
    const deltaY = e.clientY - lastMouse.y;
    setLastMouse({ x: e.clientX, y: e.clientY });

    setRotation((prev) => ({
      x: Math.max(-1.1, Math.min(1.1, prev.x - deltaY * 0.008)),
      y: prev.y + deltaX * 0.008,
    }));
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e) => {
    e.preventDefault();
    setZoom((prev) => Math.max(0.6, Math.min(2.0, prev - e.deltaY * 0.001)));
  };

  const getPartDetails = () => {
    if (activeEdition === 'HONDA') {
      return (
        {
          engine: {
            title: 'Honda GX390 EFI Fuel-Injected Powertrain',
            specs: '389cc 4-Stroke OHV · Electronic Fuel Injection · Smooth Sine Wave Output',
            wear: '8% Service Life Used',
            temp: '74°C Operational',
            status: 'Optimal Combustion',
          },
          canopy: {
            title: 'Honda Racing Red Aerodynamic Shell',
            specs: 'Sculpted Soundproof Acoustic Baffling · Triple Chamber Noise Suppression',
            wear: '4% Service Life Used',
            temp: '32°C Ambient',
            status: '58 dBA Ultra-Quiet',
          },
          controller: {
            title: 'Honda i-Monitor Control Console',
            specs: 'Eco-Throttle Microprocessor · Dual 230V Twist-Lock Sockets · Hour Meter',
            wear: '3% Service Life Used',
            temp: '28°C Ambient',
            status: 'Eco-Throttle Active',
          },
          fuel: {
            title: 'Integrated Fuel Cell & Analog Float Gauge',
            specs: '19.2 Liter Capacity · Extended 6.5hr Run Time at Rated Load',
            wear: '5% Service Life Used',
            temp: '26°C Ambient',
            status: '85% Fuel Remaining',
          },
          skid: {
            title: 'Heavy Tubular Perimeter Steel Subframe',
            specs: 'Vibration Isolated Mounting · Anti-Vibration Foot Pads',
            wear: '2% Service Life Used',
            temp: '26°C Ambient',
            status: 'Locked & Stable',
          },
        }[selectedPart] || {
          title: 'Honda Inverter Precision Subsystem',
          specs: 'Genuine Honda Industrial Inverter Component with Ultra-Clean THD < 2.5%.',
          wear: '5% Service Life Used',
          temp: '45°C Nominal',
          status: 'Verified Inverter Sine Wave',
        }
      );
    }

    if (activeEdition === 'SOLAR') {
      return (
        {
          engine: {
            title: 'Tier-1 Bifacial Monocrystalline String Array 1',
            specs: '550W Half-Cut Mono PERC · 10BB Silver Busbar Grid · 21.8% Efficiency',
            wear: '3% Degradation Life',
            temp: '48°C Surface Temp',
            status: '940 W/m² Peak Irradiance',
          },
          radiator: {
            title: 'Elevated Monocrystalline String Array 2',
            specs: '30° Architectural Tilt · Ground Albedo Bifacial Dual-Sided Capture',
            wear: '2% Degradation Life',
            temp: '46°C Surface Temp',
            status: 'Active PV Feed',
          },
          controller: {
            title: '50kW Commercial 3-Phase MPPT String Inverter',
            specs: '98.6% European Efficiency · Dual MPPT Trackers · RS485 SCADA Modbus',
            wear: '6% Service Life Used',
            temp: '52°C Heatsink Temp',
            status: 'Grid Export Synchronized',
          },
          alternator: {
            title: 'Extruded Aluminum Passive Cooling Heatsink',
            specs: 'Multi-Fin Natural Convection Dissipation · IP65 Weatherproof Sealed',
            wear: '1% Service Life Used',
            temp: '51°C Heatsink Core',
            status: 'Thermal Dissipation Nominal',
          },
          turbo: {
            title: 'High-Voltage 1000V DC Rotary Isolator',
            specs: 'Arc-Extinguishing Spring Mechanism · OSHA Lockout/Tagout Certified',
            wear: '2% Service Life Used',
            temp: '32°C Enclosure',
            status: 'Closed & Energized',
          },
          skid: {
            title: 'Galvanized Structural Ground-Mount Racking',
            specs: 'Hot-Dipped Galvanized C-Channel Struts · Stainless Mid/End Clamps',
            wear: '1% Service Life Used',
            temp: '28°C Ambient',
            status: '140 km/h Wind Rated',
          },
        }[selectedPart] || {
          title: 'Commercial Solar PV Microgrid Subsystem',
          specs: 'IEC 61215 / IEC 61730 Certified Photovoltaic Grid-Tie Hardware.',
          wear: '3% Life Elapsed',
          temp: '44°C Nominal',
          status: 'Maximum Power Point Tracking',
        }
      );
    }

    // Default: CUMMINS
    return (
      {
        engine: {
          title: 'Cummins QSB6.7 Turbocharged Core',
          specs: '6-Cylinder In-Line · 1,500 RPM · 210 kW Prime Shaft Output',
          wear: '18% Service Life Used',
          temp: '86°C Operational',
          status: 'Optimal Combustion',
        },
        cylinder: {
          title: 'Cummins Red High-Pressure Valve Cover & Head',
          specs: 'High-Pressure Common Rail (HPCR) · 24-Valve Dual Overhead Camshaft',
          wear: '14% Service Life Used',
          temp: '91°C Cylinder Head',
          status: 'Direct Injection Nominal',
        },
        alternator: {
          title: 'Stamford Synchronous 12-Lead Alternator',
          specs: '415V 3-Phase · 50.0 Hz Synchronous · Class H 180°C Copper Windings',
          wear: '12% Service Life Used',
          temp: '64°C Stator Temp',
          status: 'SX460 Digital AVR Locked',
        },
        radiator: {
          title: 'Tropical Heavy-Duty 50°C Cooling Matrix',
          specs: '120 L/min Water-Glycol Circulation · Pusher Aerofoil Fan Shroud Cowl',
          wear: '22% Service Life Used',
          temp: '82°C Fluid Temp',
          status: 'Unrestricted Coolant Flow',
        },
        turbo: {
          title: 'Holset Snail Wastegated Turbocharger',
          specs: '2.4 Bar Boost Pressure · Rapid Transient Load Response',
          wear: '15% Service Life Used',
          temp: '420°C Exhaust Gas',
          status: 'High Boost Active',
        },
        exhaust: {
          title: 'Acoustic Stainless Exhaust Silencer & Rain Flapper',
          specs: 'Multi-Chamber Resonator · Counter-Weighted Rain Flapper Cap · 68 dBA',
          wear: '10% Service Life Used',
          temp: '380°C Muffler Core',
          status: 'Vibration Attenuated',
        },
        controller: {
          title: 'DeepSea DSE 7320 Auto-Mains Failure Panel',
          specs: 'CANbus J1939 Engine Diagnostics · RS485 SCADA Modbus · Backlit LCD',
          wear: '5% Service Life Used',
          temp: '32°C Ambient Enclosure',
          status: 'Auto Standby Synchronized',
        },
        skid: {
          title: 'Heavy Structural Steel Skid & 500L Sub-Base Tank',
          specs: 'Internal Baffled Fuel Cell · Polyurethane Anti-Vibration Mounts',
          wear: '8% Service Life Used',
          temp: '26°C Ambient',
          status: '88% Fuel Level (440 Liters)',
        },
        canopy: {
          title: 'Cummins Soundproof Acoustic Enclosure',
          specs: '45° Chamfered Roof Bevels · Dual Lockable Flush Doors · Weatherproof Seals',
          wear: '6% Service Life Used',
          temp: '28°C Ambient Shell',
          status: '68 dBA Attenuation @ 7m',
        },
      }[selectedPart] || {
        title: 'Integrated Cummins Generator Subsystem',
        specs: 'Heavy industrial grade component certified to ISO 8528 / BS 5000 standards.',
        wear: '14% Service Life Used',
        temp: '70°C Operational',
        status: 'Verified Nominal',
      }
    );
  };

  const partDetails = getPartDetails();

  return (
    <div className="card-3d overflow-hidden w-full max-w-full bg-white border border-slate-200/90 shadow-card">
      {/* 3D Viewport Command Header */}
      <div className="px-5 sm:px-7 py-4.5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-50/80 via-white to-slate-50/50">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md transition-all duration-300 shrink-0"
            style={{ backgroundColor: getEditionColor() }}
          >
            <Rotate3d size={22} className="animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-700 bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                <Sparkles size={11} className="text-teal-600" />
                Real-Time 3D WebGL Matrix Viewport
              </span>
              <span className="text-xs text-slate-400 font-semibold hidden sm:inline">60 FPS Hardware Accelerated</span>
            </div>
            <h2 className="font-display text-lg font-extrabold text-slate-900 tracking-tight mt-0.5">
              Industrial Generator Spatial Digital Twin
            </h2>
          </div>
        </div>

        {/* 3D View Modes & Simulator Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 shadow-inner">
            <button
              onClick={() => setRenderMode('shaded')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                renderMode === 'shaded' ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/60' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              3D Solid
            </button>
            <button
              onClick={() => setRenderMode('wireframe')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                renderMode === 'wireframe' ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/60' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Holo Wireframe
            </button>
            <button
              onClick={() => setRenderMode('exploded')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                renderMode === 'exploded' ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/60' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Exploded View
            </button>
            <button
              onClick={() => setRenderMode('thermal')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                renderMode === 'thermal' ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/60' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Thermal Heatmap
            </button>
          </div>

          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
              isRunning ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
            }`}
          >
            {isRunning ? (
              <>
                <Square size={12} className="fill-white" />
                <span>Sim Live</span>
              </>
            ) : (
              <>
                <Play size={12} className="fill-slate-700" />
                <span>Start Telemetry</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main 3D Interactive Stage Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 relative">
        <div
          className="lg:col-span-8 relative min-h-[440px] sm:min-h-[520px] bg-slate-950 flex items-center justify-center cursor-grab active:cursor-grabbing overflow-hidden"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onWheel={handleWheel}
        >
          {/* Canvas Rendering Context */}
          <canvas ref={canvasRef} className="w-full h-full block" />

          {/* Interactive Floating HUD Overlay */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 pointer-events-none">
            <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-white/10 text-white text-[11px] font-bold shadow-lg flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Drag to Orbit · Scroll to Zoom</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-white/10 text-slate-300 text-[10px] font-mono">
              Pitch: {(rotation.x * 57.3).toFixed(0)}° · Yaw: {(rotation.y * 57.3).toFixed(0)}° · Scale: {(zoom * 100).toFixed(0)}%
            </div>
          </div>

          {/* Subsystem Part Selector Pills Overlay */}
          <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center gap-2 overflow-x-auto py-1">
            {(activeEdition === 'HONDA'
              ? ['engine', 'canopy', 'controller', 'fuel', 'skid']
              : activeEdition === 'SOLAR'
              ? ['engine', 'radiator', 'controller', 'alternator', 'turbo', 'skid']
              : ['engine', 'cylinder', 'alternator', 'radiator', 'turbo', 'exhaust', 'controller', 'skid', 'canopy']
            ).map((p) => (
              <button
                key={p}
                onClick={() => setSelectedPart(p)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all whitespace-nowrap backdrop-blur-md ${
                  selectedPart === p
                    ? 'bg-amber-400 text-slate-950 shadow-lg ring-2 ring-white/60'
                    : 'bg-slate-900/80 text-white/80 hover:text-white hover:bg-slate-800/90 border border-white/10'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Auto-Rotation Toggle Floating Icon */}
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className="absolute top-4 right-4 z-10 p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white/80 hover:text-white border border-white/10 backdrop-blur-md transition-colors"
            title="Toggle 360° Auto-Orbit"
          >
            <RefreshCw size={15} className={autoRotate ? 'animate-spin-slow text-teal-400' : ''} />
          </button>
        </div>

        {/* Right Subsystem Diagnostic Console */}
        <div className="lg:col-span-4 p-6 sm:p-7 bg-white flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-200/80">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Crosshair size={13} className="text-teal-600" />
                Subsystem Inspection HUD
              </span>
              <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-bold">
                {partDetails.status}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-display text-lg font-extrabold text-slate-900 tracking-tight leading-tight">
                  {partDetails.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed font-normal">
                  {partDetails.specs}
                </p>
              </div>

              {/* Real-time Telemetry Metrics */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Wear & Tear</span>
                  <span className="font-display font-extrabold text-lg text-slate-900 block mt-0.5">
                    {partDetails.wear}
                  </span>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full w-4/5" />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Core Temp</span>
                  <span className="font-display font-extrabold text-lg text-slate-900 block mt-0.5">
                    {partDetails.temp}
                  </span>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full mt-2 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-teal-500 to-rose-500 rounded-full w-2/3" />
                  </div>
                </div>
              </div>

              {/* Acoustic & Sound Isolation Meter */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                  <span className="flex items-center gap-1.5">
                    <Activity size={14} className="text-teal-600" />
                    Acoustic Sound Attenuation
                  </span>
                  <span className="text-teal-700">68 dBA @ 7m</span>
                </div>
                <div className="flex items-center gap-1 h-3 pt-1">
                  {[40, 65, 80, 50, 90, 75, 45, 85, 95, 60, 70, 85, 40, 60].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-gradient-to-t from-teal-600 to-emerald-400 rounded-full transition-all duration-300"
                      style={{ height: `${isRunning ? h : 15}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 space-y-2.5">
            <button
              onClick={() => toast.success(`Deep diagnostic cycle initiated for ${partDetails.title}`)}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <Cpu size={15} />
              <span>Initiate AI Telemetry Analysis</span>
            </button>
            <button
              onClick={() => {
                toast.success('Opening Service Workorder Queue...');
                navigate('/service');
              }}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-2xs flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <span>Dispatch Maintenance Crew</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Canvas3DGeneratorTwin;
