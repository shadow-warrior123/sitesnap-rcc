import React, { useEffect, useRef } from 'react';
import { STRUCTURAL_ZONES } from '../data/structuralGrid';
import { Criticality, SnagItem } from '../types/snap';

interface FloorPlanCanvasProps {
  floorPlanDataUrl: string | null;
  snags: SnagItem[];
  showHeatmap: boolean;
  showPins: boolean;
  showZones: boolean;
  showClearedLayer: boolean;
  selectedSnagId: string | null;
  onSelectSnag: (snag: SnagItem) => void;
}

const HEAT_WEIGHT: Record<Criticality, number> = {
  critical: 1.0,
  moderate: 0.62,
  minor: 0.34,
  ungraded: 0,
};

function getPinColors(snag: SnagItem): { bg: string; ring: string; label: string } {
  if (snag.status === 'closed') {
    return { bg: 'bg-emerald-500', ring: 'ring-emerald-200', label: 'Cleared' };
  }
  switch (snag.criticality) {
    case 'critical':
      return { bg: 'bg-red-600', ring: 'ring-red-200', label: 'Critical' };
    case 'moderate':
      return { bg: 'bg-amber-500', ring: 'ring-amber-200', label: 'Moderate' };
    case 'minor':
      return { bg: 'bg-yellow-400 text-slate-950', ring: 'ring-yellow-200', label: 'Minor' };
    default:
      return { bg: 'bg-slate-700', ring: 'ring-slate-300', label: 'Ungraded' };
  }
}

export const FloorPlanCanvas: React.FC<FloorPlanCanvasProps> = ({
  floorPlanDataUrl,
  snags,
  showHeatmap,
  showPins,
  showZones,
  showClearedLayer,
  selectedSnagId,
  onSelectSnag,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Graded open snags drive the active risk heatmap
  const gradedOpenSnags = snags.filter(
    (s) => s.status === 'open' && s.criticality !== 'ungraded'
  );

  // Visible pins on the floor plan
  const visiblePins = snags.filter(
    (s) => s.status === 'open' || (showClearedLayer && s.status === 'closed')
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    if (!showHeatmap || gradedOpenSnags.length === 0) return;

    // 1. Draw offscreen grayscale intensity buffer
    const alphaCanvas = document.createElement('canvas');
    alphaCanvas.width = width;
    alphaCanvas.height = height;
    const actx = alphaCanvas.getContext('2d');
    if (!actx) return;

    for (const snag of gradedOpenSnags) {
      const weight = HEAT_WEIGHT[snag.criticality];
      if (weight <= 0) continue;
      const cx = snag.x * width;
      const cy = snag.y * height;
      const radius = snag.criticality === 'critical' ? 92 : snag.criticality === 'moderate' ? 74 : 58;

      const grad = actx.createRadialGradient(cx, cy, 4, cx, cy, radius);
      grad.addColorStop(0, `rgba(0, 0, 0, ${Math.min(0.92, 0.55 + weight * 0.35)})`);
      grad.addColorStop(0.45, `rgba(0, 0, 0, ${weight * 0.42})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      actx.fillStyle = grad;
      actx.beginPath();
      actx.arc(cx, cy, radius, 0, Math.PI * 2);
      actx.fill();
    }

    // 2. Colorize intensity buffer into thermal severity palette (Yellow -> Amber -> Red)
    const imgData = actx.getImageData(0, 0, width, height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const intensity = data[i + 3] / 255;
      if (intensity <= 0.03) {
        data[i + 3] = 0;
        continue;
      }

      let r = 250;
      let g = 204;
      let b = 21;

      if (intensity < 0.45) {
        // Yellow -> Amber
        const t = intensity / 0.45;
        r = 250;
        g = Math.round(215 - t * 65);
        b = Math.round(45 - t * 35);
      } else {
        // Amber -> Critical Red
        const t = (intensity - 0.45) / 0.55;
        r = Math.round(245 - t * 15);
        g = Math.round(150 - t * 125);
        b = Math.round(15 + t * 20);
      }

      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = Math.min(205, Math.round(intensity * 225));
    }

    ctx.putImageData(imgData, 0, 0);
  }, [gradedOpenSnags, showHeatmap]);

  return (
    <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-300 shadow-inner select-none">
      {/* Base Layer: Custom Uploaded Image OR Built-In Structural RCC Floor Plan SVG */}
      {floorPlanDataUrl ? (
        <img
          src={floorPlanDataUrl}
          alt="Uploaded 2D Structural Floor Plan"
          className="absolute inset-0 w-full h-full object-contain bg-white"
        />
      ) : (
        <svg
          viewBox="0 0 800 600"
          className="absolute inset-0 w-full h-full bg-[#f8fafc]"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Blueprint subtle dot pattern */}
          <defs>
            <pattern id="gridDots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="0.8" fill="#cbd5e1" />
            </pattern>
          </defs>
          <rect width="800" height="600" fill="url(#gridDots)" />

          {/* Slab Outline */}
          <rect
            x="56"
            y="66"
            width="688"
            height="468"
            fill="#ffffff"
            fillOpacity="0.85"
            stroke="#64748b"
            strokeWidth="2.5"
            rx="4"
          />

          {/* Grid Lines (Vertical A-E: 96, 248, 400, 552, 704) */}
          {[
            { label: 'A', x: 96 },
            { label: 'B', x: 248 },
            { label: 'C', x: 400 },
            { label: 'D', x: 552 },
            { label: 'E', x: 704 },
          ].map((col) => (
            <g key={col.label}>
              <line
                x1={col.x}
                y1="42"
                x2={col.x}
                y2="554"
                stroke="#94a3b8"
                strokeWidth="1"
                strokeDasharray="6 4"
              />
              <circle cx={col.x} cy="28" r="13" fill="#0f172a" />
              <text
                x={col.x}
                y="32"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontWeight="bold"
              >
                {col.label}
              </text>
            </g>
          ))}

          {/* Grid Lines (Horizontal 1-4: 96, 234, 372, 510) */}
          {[
            { label: '1', y: 96 },
            { label: '2', y: 234 },
            { label: '3', y: 372 },
            { label: '4', y: 510 },
          ].map((row) => (
            <g key={row.label}>
              <line
                x1="36"
                y1={row.y}
                x2="764"
                y2={row.y}
                stroke="#94a3b8"
                strokeWidth="1"
                strokeDasharray="6 4"
              />
              <circle cx="22" cy={row.y} r="13" fill="#0f172a" />
              <text
                x="22"
                y={row.y + 4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="12"
                fontWeight="bold"
              >
                {row.label}
              </text>
            </g>
          ))}

          {/* Primary Beams along grid lines */}
          {[96, 234, 372, 510].map((y) => (
            <line
              key={`hb-${y}`}
              x1="96"
              y1={y}
              x2="704"
              y2={y}
              stroke="#cbd5e1"
              strokeWidth="7"
            />
          ))}
          {[96, 248, 400, 552, 704].map((x) => (
            <line
              key={`vb-${x}`}
              x1={x}
              y1="96"
              x2={x}
              y2="510"
              stroke="#cbd5e1"
              strokeWidth="7"
            />
          ))}

          {/* Shear Wall SW-1 & Lift Core LC-1 */}
          <rect x="248" y="89" width="152" height="14" fill="#334155" rx="2" />
          <text x="324" y="82" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="bold">
            SW-1
          </text>

          <rect
            x="432"
            y="258"
            width="90"
            height="92"
            fill="#e2e8f0"
            stroke="#334155"
            strokeWidth="7"
            rx="2"
          />
          <line x1="432" y1="258" x2="522" y2="350" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="522" y1="258" x2="432" y2="350" stroke="#94a3b8" strokeWidth="1.5" />
          <text x="477" y="250" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="bold">
            LIFT CORE LC-1
          </text>

          {/* RCC Columns at Grid Intersections */}
          {[96, 248, 400, 552, 704].map((x) =>
            [96, 234, 372, 510].map((y) => (
              <rect
                key={`col-${x}-${y}`}
                x={x - 9}
                y={y - 9}
                width="18"
                height="18"
                fill="#1e293b"
                rx="2"
              />
            ))
          )}
        </svg>
      )}

      {/* Structural Zone Overlay */}
      {showZones && (
        <div className="absolute inset-0 pointer-events-none">
          {STRUCTURAL_ZONES.map((z) => (
            <div
              key={z.id}
              style={{
                left: `${z.bounds.x1 * 100}%`,
                top: `${z.bounds.y1 * 100}%`,
                width: `${(z.bounds.x2 - z.bounds.x1) * 100}%`,
                height: `${(z.bounds.y2 - z.bounds.y1) * 100}%`,
              }}
              className="absolute border border-dashed border-sky-500/60 bg-sky-500/[0.03]"
            >
              <span className="inline-block m-1 px-1.5 py-0.5 rounded bg-sky-900/75 text-white text-[9px] font-bold tracking-wide">
                {z.name}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* HTML5 Canvas Heatmap Layer */}
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="absolute inset-0 w-full h-full pointer-events-none mix-blend-multiply"
      />

      {/* Interactive Snag Pins Layer */}
      {showPins &&
        visiblePins.map((snag) => {
          const style = getPinColors(snag);
          const isSelected = snag.id === selectedSnagId;
          return (
            <button
              key={snag.id}
              type="button"
              onClick={() => onSelectSnag(snag)}
              style={{
                left: `${snag.x * 100}%`,
                top: `${snag.y * 100}%`,
              }}
              title={`${snag.code} · ${snag.nearestLocation}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full text-[9px] font-extrabold text-white flex items-center justify-center shadow-md ring-2 transition-transform ${
                style.bg
              } ${style.ring} ${isSelected ? 'scale-125 ring-4 z-20' : 'hover:scale-110 z-10'}`}
            >
              {snag.status === 'closed' ? '✓' : snag.code.replace('NC-0', '').replace('NC-', '')}
            </button>
          );
        })}
    </div>
  );
};
