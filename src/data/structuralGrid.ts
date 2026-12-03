import { SnagItem, StructuralElement, StructuralZone } from '../types/snap';

export const STRUCTURAL_ZONES: StructuralZone[] = [
  {
    id: 'zone-a',
    name: 'Zone A',
    gridRange: 'Grids A1–B2',
    bounds: { x1: 0.05, y1: 0.08, x2: 0.46, y2: 0.50 },
  },
  {
    id: 'zone-b',
    name: 'Zone B',
    gridRange: 'Grids C1–E2',
    bounds: { x1: 0.46, y1: 0.08, x2: 0.95, y2: 0.50 },
  },
  {
    id: 'zone-c',
    name: 'Zone C',
    gridRange: 'Grids A3–B4',
    bounds: { x1: 0.05, y1: 0.50, x2: 0.46, y2: 0.92 },
  },
  {
    id: 'zone-d',
    name: 'Zone D',
    gridRange: 'Grids C3–E4',
    bounds: { x1: 0.46, y1: 0.50, x2: 0.95, y2: 0.92 },
  },
];

// Normalized (0..1) coordinates matching the built-in 2D SVG RCC Floor Plan (Grid A-E x 1-4)
export const STRUCTURAL_ELEMENTS: StructuralElement[] = [
  // Grid Columns (X: A=0.12, B=0.31, C=0.50, D=0.69, E=0.88 | Y: 1=0.16, 2=0.39, 3=0.62, 4=0.85)
  { id: 'col-a1', label: 'Col A1', gridRef: 'Grid A1', type: 'column', x: 0.12, y: 0.16 },
  { id: 'col-b1', label: 'Col B1', gridRef: 'Grid B1', type: 'column', x: 0.31, y: 0.16 },
  { id: 'col-c1', label: 'Col C1', gridRef: 'Grid C1', type: 'column', x: 0.50, y: 0.16 },
  { id: 'col-d1', label: 'Col D1', gridRef: 'Grid D1', type: 'column', x: 0.69, y: 0.16 },
  { id: 'col-e1', label: 'Col E1', gridRef: 'Grid E1', type: 'column', x: 0.88, y: 0.16 },

  { id: 'col-a2', label: 'Col A2', gridRef: 'Grid A2', type: 'column', x: 0.12, y: 0.39 },
  { id: 'col-b2', label: 'Col B2', gridRef: 'Grid B2', type: 'column', x: 0.31, y: 0.39 },
  { id: 'col-c2', label: 'Col C2', gridRef: 'Grid C2', type: 'column', x: 0.50, y: 0.39 },
  { id: 'col-d2', label: 'Col D2', gridRef: 'Grid D2', type: 'column', x: 0.69, y: 0.39 },
  { id: 'col-e2', label: 'Col E2', gridRef: 'Grid E2', type: 'column', x: 0.88, y: 0.39 },

  { id: 'col-a3', label: 'Col A3', gridRef: 'Grid A3', type: 'column', x: 0.12, y: 0.62 },
  { id: 'col-b3', label: 'Col B3', gridRef: 'Grid B3', type: 'column', x: 0.31, y: 0.62 },
  { id: 'col-c3', label: 'Col C3', gridRef: 'Grid C3', type: 'column', x: 0.50, y: 0.62 },
  { id: 'col-d3', label: 'Col D3', gridRef: 'Grid D3', type: 'column', x: 0.69, y: 0.62 },
  { id: 'col-e3', label: 'Col E3', gridRef: 'Grid E3', type: 'column', x: 0.88, y: 0.62 },

  { id: 'col-a4', label: 'Col A4', gridRef: 'Grid A4', type: 'column', x: 0.12, y: 0.85 },
  { id: 'col-b4', label: 'Col B4', gridRef: 'Grid B4', type: 'column', x: 0.31, y: 0.85 },
  { id: 'col-c4', label: 'Col C4', gridRef: 'Grid C4', type: 'column', x: 0.50, y: 0.85 },
  { id: 'col-d4', label: 'Col D4', gridRef: 'Grid D4', type: 'column', x: 0.69, y: 0.85 },
  { id: 'col-e4', label: 'Col E4', gridRef: 'Grid E4', type: 'column', x: 0.88, y: 0.85 },

  // Key Beams, Shear Walls, Lift Core & Slab Panels
  { id: 'sw-1', label: 'Shear Wall SW-1', gridRef: 'Grid B1–C1', type: 'shear-wall', x: 0.405, y: 0.16 },
  { id: 'core-1', label: 'Lift Core Wall LC-1', gridRef: 'Grid C2–D3', type: 'core', x: 0.595, y: 0.505 },
  { id: 'beam-ab2', label: 'Beam B-104 (A2–B2)', gridRef: 'Grid A2–B2', type: 'beam', x: 0.215, y: 0.39 },
  { id: 'beam-cd2', label: 'Beam B-208 (C2–D2)', gridRef: 'Grid C2–D2', type: 'beam', x: 0.595, y: 0.39 },
  { id: 'beam-de3', label: 'Beam B-312 (D3–E3)', gridRef: 'Grid D3–E3', type: 'beam', x: 0.785, y: 0.62 },
  { id: 'slab-s1', label: 'Slab Panel S-01', gridRef: 'Bay A1–B2', type: 'slab', x: 0.215, y: 0.275 },
  { id: 'slab-s2', label: 'Slab Panel S-04', gridRef: 'Bay D1–E2', type: 'slab', x: 0.785, y: 0.275 },
  { id: 'slab-s3', label: 'Slab Panel S-07', gridRef: 'Bay A3–B4', type: 'slab', x: 0.215, y: 0.735 },
  { id: 'slab-s4', label: 'Slab Panel S-10', gridRef: 'Bay D3–E4', type: 'slab', x: 0.785, y: 0.735 },
];

export const DEFECT_TYPES = [
  'Honeycombing',
  'Exposed Rebar',
  'Cold Joint',
  'Cover Deficiency',
  'Shuttering Bulge',
  'Tie-Rod Hole',
  'Surface Spalling',
] as const;

export function resolveNearestLocation(x: number, y: number): {
  nearestLocation: string;
  zoneId: string;
  zoneName: string;
} {
  let closest = STRUCTURAL_ELEMENTS[0];
  let minDist = Infinity;

  for (const el of STRUCTURAL_ELEMENTS) {
    const dx = el.x - x;
    const dy = el.y - y;
    const d = dx * dx + dy * dy;
    if (d < minDist) {
      minDist = d;
      closest = el;
    }
  }

  const zone =
    STRUCTURAL_ZONES.find(
      (z) => x >= z.bounds.x1 && x <= z.bounds.x2 && y >= z.bounds.y1 && y <= z.bounds.y2
    ) ||
    STRUCTURAL_ZONES.reduce((best, z) => {
      const cx = (z.bounds.x1 + z.bounds.x2) / 2;
      const cy = (z.bounds.y1 + z.bounds.y2) / 2;
      const bx = (best.bounds.x1 + best.bounds.x2) / 2;
      const by = (best.bounds.y1 + best.bounds.y2) / 2;
      const dz = (cx - x) ** 2 + (cy - y) ** 2;
      const db = (bx - x) ** 2 + (by - y) ** 2;
      return dz < db ? z : best;
    }, STRUCTURAL_ZONES[0]);

  return {
    nearestLocation: `${closest.label} · ${closest.gridRef}`,
    zoneId: zone.id,
    zoneName: `${zone.name} (${zone.gridRange})`,
  };
}

export function simulateAutoLocation(preferredZoneId?: string): {
  x: number;
  y: number;
  accuracyMeters: number;
  anchorSource: string;
  nearestLocation: string;
  zoneId: string;
  zoneName: string;
} {
  const candidates = preferredZoneId
    ? STRUCTURAL_ELEMENTS.filter((el) => {
        const z = STRUCTURAL_ZONES.find((zone) => zone.id === preferredZoneId);
        if (!z) return true;
        return el.x >= z.bounds.x1 && el.x <= z.bounds.x2 && el.y >= z.bounds.y1 && el.y <= z.bounds.y2;
      })
    : STRUCTURAL_ELEMENTS;

  const pool = candidates.length > 0 ? candidates : STRUCTURAL_ELEMENTS;
  const target = pool[Math.floor(Math.random() * pool.length)];

  // Slight realistic indoor jitter around structural element (+/- 0.03)
  const clamp = (v: number) => Math.max(0.08, Math.min(0.92, v));
  const x = clamp(target.x + (Math.random() - 0.5) * 0.045);
  const y = clamp(target.y + (Math.random() - 0.5) * 0.045);
  const resolved = resolveNearestLocation(x, y);

  const anchors = ['QR-Grid Anchor', 'BLE Mesh Lock', 'UWB Column Tag'];
  const anchorSource = anchors[Math.floor(Math.random() * anchors.length)];
  const accuracyMeters = Number((0.25 + Math.random() * 0.35).toFixed(2));

  return {
    x,
    y,
    accuracyMeters,
    anchorSource,
    ...resolved,
  };
}

/**
 * Generates an inline SVG data URL simulating a realistic site defect or repaired concrete photo
 * so prototype testers without a phone camera can still test the complete capture & closure flow.
 */
export function generateSampleDefectPhoto(
  defectType: string,
  locationLabel: string,
  isRectified = false
): string {
  const bg = isRectified ? '#475569' : '#64748b';
  const accent = isRectified ? '#10b981' : defectType.includes('Rebar') ? '#ef4444' : '#f59e0b';
  const badgeText = isRectified ? 'RECTIFIED · GROUTED' : defectType.toUpperCase();

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
    <defs>
      <pattern id="concrete" width="24" height="24" patternUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="${bg}"/>
        <circle cx="4" cy="6" r="1.2" fill="#334155" opacity="0.45"/>
        <circle cx="15" cy="18" r="1.5" fill="#94a3b8" opacity="0.3"/>
        <circle cx="20" cy="5" r="0.9" fill="#1e293b" opacity="0.35"/>
      </pattern>
    </defs>
    <rect width="640" height="420" fill="url(#concrete)"/>
    <rect x="0" y="0" width="640" height="420" fill="none" stroke="#334155" stroke-width="8"/>
    ${
      isRectified
        ? `<rect x="170" y="110" width="300" height="190" rx="14" fill="#94a3b8" opacity="0.45" stroke="#10b981" stroke-width="3" stroke-dasharray="8 5"/>
           <path d="M275 205 L305 235 L368 170" fill="none" stroke="#10b981" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<ellipse cx="320" cy="210" rx="115" ry="72" fill="#1e293b" opacity="0.72"/>
           <circle cx="285" cy="195" r="18" fill="#0f172a" opacity="0.85"/>
           <circle cx="335" cy="222" r="24" fill="#0f172a" opacity="0.85"/>
           <circle cx="362" cy="192" r="13" fill="#0f172a" opacity="0.8"/>
           ${
             defectType.includes('Rebar') || defectType.includes('Cover')
               ? `<line x1="220" y1="205" x2="420" y2="205" stroke="#b45309" stroke-width="7"/>
                  <line x1="255" y1="145" x2="255" y2="275" stroke="#92400e" stroke-width="6"/>`
               : ''
           }
           <rect x="195" y="128" width="250" height="164" rx="10" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="10 6"/>`
    }
    <rect x="20" y="20" width="260" height="34" rx="6" fill="#0f172a" opacity="0.85"/>
    <text x="34" y="42" fill="${accent}" font-family="monospace" font-size="14" font-weight="bold">${badgeText}</text>
    <rect x="20" y="366" width="600" height="34" rx="6" fill="#0f172a" opacity="0.82"/>
    <text x="34" y="388" fill="#e2e8f0" font-family="sans-serif" font-size="14">${locationLabel}</text>
  </svg>`.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createDemoSnags(inspectorName: string, inspectorDesignation: string): SnagItem[] {
  const now = Date.now();
  const minsAgo = (m: number) => new Date(now - m * 60000).toISOString();

  const seeds: Array<{
    code: string;
    defectType: string;
    notes: string;
    x: number;
    y: number;
    criticality: SnagItem['criticality'];
    minutesAgo: number;
    byName: string;
    byRole: string;
  }> = [
    {
      code: 'NC-001',
      defectType: 'Honeycombing',
      notes: 'Deep aggregate pocket observed at column-beam junction; reinforcement visible.',
      x: 0.505,
      y: 0.392,
      criticality: 'critical',
      minutesAgo: 64,
      byName: inspectorName,
      byRole: inspectorDesignation,
    },
    {
      code: 'NC-002',
      defectType: 'Exposed Rebar',
      notes: 'Bottom cover spalled along shear wall starter bar zone.',
      x: 0.41,
      y: 0.165,
      criticality: 'critical',
      minutesAgo: 52,
      byName: 'Priya Deshmukh',
      byRole: 'Site Engineer – RCC',
    },
    {
      code: 'NC-003',
      defectType: 'Cold Joint',
      notes: 'Pour line discontinuity at lift core outer face, approx 1.2m length.',
      x: 0.59,
      y: 0.50,
      criticality: 'moderate',
      minutesAgo: 41,
      byName: inspectorName,
      byRole: inspectorDesignation,
    },
    {
      code: 'NC-004',
      defectType: 'Tie-Rod Hole',
      notes: '3 unsealed tie-rod sleeves on outer face of beam.',
      x: 0.22,
      y: 0.388,
      criticality: 'minor',
      minutesAgo: 35,
      byName: 'Priya Deshmukh',
      byRole: 'Site Engineer – RCC',
    },
    {
      code: 'NC-005',
      defectType: 'Shuttering Bulge',
      notes: 'Minor 6mm form fin at slab soffit panel.',
      x: 0.215,
      y: 0.275,
      criticality: 'minor',
      minutesAgo: 28,
      byName: inspectorName,
      byRole: inspectorDesignation,
    },
    {
      code: 'NC-006',
      defectType: 'Cover Deficiency',
      notes: 'Requires epoxy bonding coat and polymer mortar patch.',
      x: 0.785,
      y: 0.618,
      criticality: 'moderate',
      minutesAgo: 18,
      byName: inspectorName,
      byRole: inspectorDesignation,
    },
    {
      code: 'NC-007',
      defectType: 'Honeycombing',
      notes: 'Freshly captured during second bay sweep — awaiting QA criticality grading.',
      x: 0.695,
      y: 0.168,
      criticality: 'ungraded',
      minutesAgo: 6,
      byName: 'Priya Deshmukh',
      byRole: 'Site Engineer – RCC',
    },
  ];

  return seeds.map((s, idx) => {
    const loc = resolveNearestLocation(s.x, s.y);
    return {
      id: `snag-demo-${idx + 1}`,
      code: s.code,
      photoDataUrl: generateSampleDefectPhoto(s.defectType, loc.nearestLocation),
      defectType: s.defectType,
      notes: s.notes,
      x: s.x,
      y: s.y,
      accuracyMeters: 0.35,
      anchorSource: 'QR-Grid Anchor',
      nearestLocation: loc.nearestLocation,
      zoneId: loc.zoneId,
      zoneName: loc.zoneName,
      capturedAt: minsAgo(s.minutesAgo),
      takenByName: s.byName,
      takenByDesignation: s.byRole,
      criticality: s.criticality,
      status: 'open',
      syncStatus: 'synced',
    };
  });
}

export function createColleagueBatch(existingCount: number): SnagItem[] {
  const now = Date.now();
  const candidates = [
    {
      defectType: 'Honeycombing',
      notes: 'Colleague walk: pocket near column base kicker.',
      x: 0.312,
      y: 0.624,
      byName: 'Rohan Kulkarni',
      byRole: 'Junior Engineer – Structures',
    },
    {
      defectType: 'Tie-Rod Hole',
      notes: 'Colleague walk: open cone holes along grid beam.',
      x: 0.78,
      y: 0.735,
      byName: 'Priya Deshmukh',
      byRole: 'Site Engineer – RCC',
    },
  ];

  return candidates.map((c, idx) => {
    const num = existingCount + idx + 1;
    const code = `NC-${String(num).padStart(3, '0')}`;
    const loc = resolveNearestLocation(c.x, c.y);
    return {
      id: `snag-colleague-${now}-${idx}`,
      code,
      photoDataUrl: generateSampleDefectPhoto(c.defectType, loc.nearestLocation),
      defectType: c.defectType,
      notes: c.notes,
      x: c.x,
      y: c.y,
      accuracyMeters: 0.38,
      anchorSource: 'BLE Mesh Lock',
      nearestLocation: loc.nearestLocation,
      zoneId: loc.zoneId,
      zoneName: loc.zoneName,
      capturedAt: new Date(now - idx * 45000).toISOString(),
      takenByName: c.byName,
      takenByDesignation: c.byRole,
      criticality: 'ungraded',
      status: 'open',
      syncStatus: 'synced',
    };
  });
}
