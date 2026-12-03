export type Criticality = 'ungraded' | 'critical' | 'moderate' | 'minor';
export type SnagStatus = 'open' | 'closed';
export type SyncStatus = 'synced' | 'queued';
export type InspectorRole = 'QA/QC Lead' | 'Site Engineer';

export interface ProjectConfig {
  id: string;
  projectName: string;
  towerWing: string;
  floorLevel: string;
  pourZone: string;
  floorPlanDataUrl: string | null;
  floorPlanName: string;
}

export interface InspectorProfile {
  name: string;
  designation: string;
  role: InspectorRole;
}

export interface StructuralZone {
  id: string;
  name: string;
  gridRange: string;
  bounds: { x1: number; y1: number; x2: number; y2: number };
}

export interface StructuralElement {
  id: string;
  label: string;
  gridRef: string;
  type: 'column' | 'beam' | 'shear-wall' | 'slab' | 'core';
  x: number;
  y: number;
}

export interface SnagItem {
  id: string;
  code: string;
  photoDataUrl: string;
  defectType: string;
  notes: string;
  x: number;
  y: number;
  accuracyMeters: number;
  anchorSource: string;
  nearestLocation: string;
  zoneId: string;
  zoneName: string;
  capturedAt: string;
  takenByName: string;
  takenByDesignation: string;
  criticality: Criticality;
  status: SnagStatus;
  syncStatus: SyncStatus;
  closedAt?: string;
  closedBy?: string;
  closureMethod?: 'individual' | 'zone-bulk';
  rectificationProofUrl?: string;
  rectificationNote?: string;
}

export type AppTab = 'home' | 'floorplan' | 'snags' | 'closure';

export interface AppSettings {
  restrictGradingToQaLead: boolean;
}
