# SiteSnap RCC — Framework Plan & Architecture Blueprint

**Version:** Prototype v1 Specification & System Architecture  
**Domain:** Construction QA/QC · Post-Pour RCC Structural Inspection  
**Source Spec:** Snaps RCC Notion Document

---

## 1. Executive Summary & Productivity Hypothesis

Traditional post-pour Reinforced Cement Concrete (RCC) inspections rely on fragmented site walks: engineers photograph defects on personal phones, dump photos into WhatsApp groups, manually look up column/slab grid numbers on paper or PDF drawings, and reconcile Excel snag trackers back in the site office.

**SiteSnap RCC** replaces manual pin-dropping and spreadsheet reconciliation with a **two-stage, zero-pinning mobile workflow**:
1. **Fast On-Site Capture:** One-tap NC photography automatically attaches indoor spatial coordinates `(x, y)`, resolved nearest structural grid/element, timestamp, and inspector identity—syncing directly to a shared Global Cloud Register (or queuing offline in low-signal basements/podiums).
2. **Post-Walk Triage, Heatmap & Dual-Track Closure:** Engineers or QA/QC Leads grade defects (`Critical / Red`, `Moderate`, `Minor`), automatically illuminating a spatial severity heatmap over the 2D structural floor plan. Closure follows a dual-track rule: **Critical (Red)** defects require strict individual physical re-inspection and rectification proof, while **Non-Critical (Minor / Moderate)** defects close efficiently **zone-wise**.

### Productivity Comparison

| Inspection Parameter | Traditional Workflow (WhatsApp + Excel) | SiteSnap RCC Framework |
| --- | --- | --- |
| **Defect Logging Speed** | Slow; manual notes + separate photos + manual grid lookup | One-tap capture with auto-location & timestamp |
| **Location Accuracy** | Prone to human error or missing grid references | Auto-mapped to nearest structural element / grid bay |
| **Multi-Engineer Sync** | Fragmented across individual phones and chat threads | Unified live Global Floor Snag List in the cloud |
| **Heatmap & Risk Visibility** | None; buried in spreadsheet rows | Real-time severity heatmap overlaid on 2D floor plan |
| **Snag Closure Efficiency** | Every defect tracked and closed line-by-line | Red criticals verified individually; non-criticals closed zone-wise |

---

## 2. System Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                     Mobile-First Client (PWA / React)                │
│                                                                      │
│  ┌────────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │
│  │ Onboarding &   │  │ Spatial Floor    │  │ Global Snag Register │  │
│  │ Project Setup  │  │ Plan + Heatmap   │  │ & Dual-Track Closure │  │
│  └───────┬────────┘  └────────┬─────────┘  └──────────┬───────────┘  │
│          │                    │                       │              │
│  ┌───────▼────────────────────▼───────────────────────▼───────────┐  │
│  │              Reactive State Store + Offline Queue              │  │
│  │      (v1: localStorage / IndexedDB-ready Sync Adapter)         │  │
│  └───────┬────────────────────────────────────────────┬───────────┘  │
└──────────┼────────────────────────────────────────────┼──────────────┘
           │ Auto-Location Sensor / QR-BLE Adapter      │ Cloud Sync
┌──────────▼────────────┐                    ┌──────────▼──────────────┐
│ Spatial Resolution    │                    │ Cloud Backend (v2)      │
│ Engine                │                    │ - Auth & RBAC           │
│ - Normalized (x, y)   │                    │ - Realtime Snag Stream  │
│ - Nearest Element     │                    │ - Object Storage Photos │
│ - Structural Zone     │                    │ - Audit & Sign-off Log  │
└───────────────────────┘                    └─────────────────────────┘
```

### Technology Stack (Prototype v1)
- **Frontend Framework:** React 19 + TypeScript + Vite
- **Styling & Mobile UX:** Tailwind CSS v4 + `lucide-react` icons, mobile-first viewport (`max-w-[430px]` centered preview on desktop, full-bleed on mobile) with bottom tab bar (`Home`, `Floor Plan`, `Snags`, `Closure`).
- **2D Plan & Heatmap Rendering:** SVG/Image structural plan base layer + HTML5 `<canvas>` Gaussian radial intensity heatmap overlay.
- **Persistence & Sync Simulation:** `localStorage` (`sitesnap_rcc_v1`) with an explicit Online/Offline toggle and queued-sync flush to demonstrate zero-connectivity resilience, plus a multi-engineer colleague sync simulator.

---

## 3. Core Data Model

```ts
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
  floorPlanDataUrl: string | null; // Custom uploaded 2D plan or built-in SVG RCC plan
  floorPlanName: string;
}

export interface InspectorProfile {
  name: string;
  designation: string;
  role: InspectorRole;
}

export interface StructuralZone {
  id: string;
  name: string;        // e.g. "Zone A"
  gridRange: string;   // e.g. "Grids A1–B2"
  bounds: { x1: number; y1: number; x2: number; y2: number }; // Normalized 0..1
}

export interface SnagItem {
  id: string;
  code: string;        // e.g. "NC-001"
  photoDataUrl: string;
  defectType: string;  // Honeycombing, Exposed Rebar, Cold Joint, etc.
  notes: string;
  x: number;           // Normalized 0..1 floor plan X
  y: number;           // Normalized 0..1 floor plan Y
  nearestLocation: string; // Auto-resolved e.g. "Col C2 · Grid C2"
  zoneId: string;
  zoneName: string;
  capturedAt: string;  // ISO timestamp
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
```

---

## 4. End-to-End 6-Step Application Flow

1. **Step 1 — Project & Inspector Onboarding:**
   - Part 1: Enter `Project Name`, `Tower/Wing`, `Floor/Level`, `Pour Zone`, and upload a 2D structural floor plan (or select the built-in sample RCC grid plan).
   - Part 2: Enter `Inspector Name`, `Designation`, and `Role` (`QA/QC Lead` or `Site Engineer`).
2. **Step 2 — Home Dashboard:**
   - Displays configured project context, active pour zone metrics (Total, Ungraded, Critical Open, Zone Health, Closed), and one-tap navigation to **Post-Pour Checking**.
3. **Step 3 — Post-Pour Checking & Floor Plan View:**
   - **Empty State:** Renders the clean 2D structural plan with zero heatmap overlay and an inline prompt to capture NCs.
   - **Active State:** Renders the criticality-weighted heatmap over affected bays (`critical = 1.0`, `moderate = 0.6`, `minor = 0.3`; `ungraded` shown as neutral capture markers without polluting risk heat).
4. **Step 4 — Auto-Located NC Capture (Zero Manual Pinning):**
   - Captures site photo (device camera / file picker or simulated defect snap in v1) while locking indoor spatial coordinates `(x, y)` automatically and resolving the nearest structural element and zone.
   - Saves immediately as `ungraded` to the cloud register—or to the local offline queue if connectivity is lost.
5. **Step 5 — Global Snag List & Criticality Grading:**
   - Unified filterable register displaying **Date Taken**, **Taken By (Name & Designation)**, **Nearest Location**, sync state, and photo thumbnail.
   - Supports multi-engineer collaboration (demonstrated via simulated colleague sync).
   - Grading an item (`Red / Critical`, `Moderate`, `Minor`) immediately recalculates and updates the floor plan heatmap.
6. **Step 6 — Dual-Track Rectification & Closure:**
   - **Track A — Red (Critical) Individual Verification:** Closed one by one; requires a 3-point physical re-inspection checklist, rectification proof photo, and sign-off note.
   - **Track B — Non-Critical (Minor / Moderate) Zone-Wise Closure:** Grouped by structural grid zone (`Zone A–D`). One action closes all open Minor/Moderate snags in a zone while strictly preserving any open Red or Ungraded items in that same zone.

---

## 5. Architectural Decisions for Open Product Questions (v1 Defaults & Production Path)

| Open Question | Prototype v1 Decision | Production (v2+) Path |
| --- | --- | --- |
| **1. Indoor Location Calibration** | Hybrid **QR Grid Anchor + Simulated BLE Lock** (`±0.3m–0.6m`) auto-resolving normalized `(x, y)` to nearest structural grid/element without manual pin-dropping. | Scan printed column/wall QR grid anchors to reset dead-reckoning drift, fused with BLE/UWB beacons or ARKit/ARCore VIO. |
| **2. Zone Boundary Rules** | **Pre-defined Structural Grid Bays** (`Zone A: A1–B2`, `Zone B: C1–E2`, `Zone C: A3–B4`, `Zone D: C3–E4`) mapped deterministically from `(x, y)`. | Import pour-strip polygons / bay boundaries directly from CAD/BIM metadata, with optional cluster radius fallback. |
| **3. Criticality Grading Permissions** | Configurable RBAC toggle in header: **QA/QC Lead-only grading** (default) or **Open grading**; Site Engineers can always capture NCs and verify their view. | Server-enforced RBAC per project role (`QA/QC Lead`, `Structural Consultant`, `Site Engineer`). |
| **4. Heatmap Behavior After Closure** | Closed items **immediately clear** from the active risk heatmap and move to a toggleable **"Cleared" layer** (emerald markers) so residual risk stays accurate. | Same behavior plus time-travel scrubber to compare pre-rectification vs post-rectification floor heatmaps for audits. |
| **5. Zero-Connectivity Handling** | Offline toggle queues captures locally (`syncStatus: 'queued'`) in persistent browser storage and **auto-flushes** to `'synced'` upon reconnect. | IndexedDB blob queue + Service Worker Background Sync API with deterministic conflict-free UUIDs and retry backoff. |

---

## 6. Phased Delivery Roadmap

- **Phase 1 — Prototype v1 (Current Deliverable):** Complete interactive mobile-first web app covering all 6 steps, dual-track closure, live canvas heatmap, offline queue simulation, and colleague sync simulation.
- **Phase 2 — Cloud & Field Trial:** Connect Supabase/Firebase (Auth, Postgres/Firestore realtime snag list, S3/Storage photo uploads), real QR code scanner (`html5-qrcode` / `BarcodeDetector`) for column anchors, and Service Worker offline PWA caching.
- **Phase 3 — BIM & ERP Integration:** Import structural grid coordinates directly from Revit/IFC (`Godrej BIM`), export PDF/Excel QA sign-off dossiers, and push closed snag metrics to project dashboards.
