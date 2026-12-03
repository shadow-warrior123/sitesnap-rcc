import { useEffect, useState } from 'react';
import {
  AppSettings,
  Criticality,
  InspectorProfile,
  InspectorRole,
  ProjectConfig,
  SnagItem,
} from '../types/snap';
import {
  createColleagueBatch,
  createDemoSnags,
  generateSampleDefectPhoto,
} from '../data/structuralGrid';

const STORAGE_KEY = 'sitesnap_rcc_v1';

interface PersistedState {
  isOnboarded: boolean;
  project: ProjectConfig;
  inspector: InspectorProfile;
  snags: SnagItem[];
  isOnline: boolean;
  settings: AppSettings;
}

const DEFAULT_STATE: PersistedState = {
  isOnboarded: false,
  project: {
    id: 'proj-1',
    projectName: 'Godrej Emerald Heights',
    towerWing: 'Tower B – Wing East',
    floorLevel: 'Level 14 Slab',
    pourZone: 'Pour Strip P2 (Grids A1–E4)',
    floorPlanDataUrl: null,
    floorPlanName: 'Built-in 2D RCC Structural Plan (Grids A–E × 1–4)',
  },
  inspector: {
    name: 'Aarav Mehta',
    designation: 'Senior Executive – QA/QC',
    role: 'QA/QC Lead',
  },
  snags: [],
  isOnline: true,
  settings: {
    restrictGradingToQaLead: true,
  },
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      project: { ...DEFAULT_STATE.project, ...(parsed.project ?? {}) },
      inspector: { ...DEFAULT_STATE.inspector, ...(parsed.inspector ?? {}) },
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings ?? {}) },
      snags: Array.isArray(parsed.snags) ? parsed.snags : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useSnapStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors if user uploads huge floor plans
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const completeOnboarding = (
    project: ProjectConfig,
    inspector: InspectorProfile,
    seedSampleData = false
  ) => {
    setState((prev) => ({
      ...prev,
      isOnboarded: true,
      project,
      inspector,
      snags: seedSampleData ? createDemoSnags(inspector.name, inspector.designation) : prev.snags,
    }));
    showToast(seedSampleData ? 'Workspace ready with sample NCs' : 'Project & inspector setup saved');
  };

  const updateProjectFloorPlan = (dataUrl: string | null, fileName: string) => {
    setState((prev) => ({
      ...prev,
      project: {
        ...prev.project,
        floorPlanDataUrl: dataUrl,
        floorPlanName: fileName,
      },
    }));
    showToast(`Floor plan updated: ${fileName}`);
  };

  const captureSnag = (payload: {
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
  }) => {
    setState((prev) => {
      const code = `NC-${String(prev.snags.length + 1).padStart(3, '0')}`;
      const newSnag: SnagItem = {
        id: `snag-${Date.now()}`,
        code,
        photoDataUrl: payload.photoDataUrl,
        defectType: payload.defectType,
        notes: payload.notes,
        x: payload.x,
        y: payload.y,
        accuracyMeters: payload.accuracyMeters,
        anchorSource: payload.anchorSource,
        nearestLocation: payload.nearestLocation,
        zoneId: payload.zoneId,
        zoneName: payload.zoneName,
        capturedAt: new Date().toISOString(),
        takenByName: prev.inspector.name,
        takenByDesignation: prev.inspector.designation,
        criticality: 'ungraded',
        status: 'open',
        syncStatus: prev.isOnline ? 'synced' : 'queued',
      };
      return {
        ...prev,
        snags: [newSnag, ...prev.snags],
      };
    });
    showToast(
      state.isOnline
        ? 'NC captured & synced to Global Cloud Register'
        : 'Offline mode: NC queued locally for auto-sync'
    );
  };

  const gradeSnag = (snagId: string, criticality: Criticality) => {
    if (
      state.settings.restrictGradingToQaLead &&
      state.inspector.role !== 'QA/QC Lead'
    ) {
      showToast('Grading locked: Switch role to QA/QC Lead or unlock in settings');
      return;
    }
    setState((prev) => ({
      ...prev,
      snags: prev.snags.map((s) => (s.id === snagId ? { ...s, criticality } : s)),
    }));
    const label =
      criticality === 'critical'
        ? 'Red / Critical'
        : criticality === 'moderate'
        ? 'Moderate'
        : criticality === 'minor'
        ? 'Minor'
        : 'Ungraded';
    showToast(`Marked ${label} — Floor heatmap updated`);
  };

  const closeCriticalSnagIndividually = (
    snagId: string,
    proofPhotoUrl: string,
    rectificationNote: string
  ) => {
    setState((prev) => ({
      ...prev,
      snags: prev.snags.map((s) =>
        s.id === snagId && s.criticality === 'critical'
          ? {
              ...s,
              status: 'closed',
              closedAt: new Date().toISOString(),
              closedBy: `${prev.inspector.name} (${prev.inspector.designation})`,
              closureMethod: 'individual',
              rectificationProofUrl:
                proofPhotoUrl || generateSampleDefectPhoto(s.defectType, s.nearestLocation, true),
              rectificationNote,
            }
          : s
      ),
    }));
    showToast('Red Critical NC verified individually & cleared from heatmap');
  };

  const closeZoneNonCriticals = (zoneId: string, rectificationNote: string) => {
    let closedCount = 0;
    const closedAt = new Date().toISOString();
    setState((prev) => {
      const nextSnags = prev.snags.map((s) => {
        const isNonCritical = s.criticality === 'moderate' || s.criticality === 'minor';
        if (s.zoneId === zoneId && s.status === 'open' && isNonCritical) {
          closedCount += 1;
          return {
            ...s,
            status: 'closed' as const,
            closedAt,
            closedBy: `${prev.inspector.name} (${prev.inspector.designation})`,
            closureMethod: 'zone-bulk' as const,
            rectificationNote,
          };
        }
        return s;
      });
      return { ...prev, snags: nextSnags };
    });
    showToast(
      closedCount > 0
        ? `Zone closure complete: ${closedCount} non-critical items closed`
        : 'No open non-critical items in this zone'
    );
  };

  const toggleOnline = () => {
    setState((prev) => {
      const nextOnline = !prev.isOnline;
      const queuedCount = prev.snags.filter((s) => s.syncStatus === 'queued').length;
      const nextSnags = nextOnline
        ? prev.snags.map((s) => (s.syncStatus === 'queued' ? { ...s, syncStatus: 'synced' as const } : s))
        : prev.snags;

      if (nextOnline && queuedCount > 0) {
        showToast(`Back online: Auto-synced ${queuedCount} queued NC(s) to cloud`);
      } else {
        showToast(nextOnline ? 'Online: Cloud sync active' : 'Offline mode: Captures will queue locally');
      }

      return {
        ...prev,
        isOnline: nextOnline,
        snags: nextSnags,
      };
    });
  };

  const simulateColleagueSync = () => {
    setState((prev) => {
      const incoming = createColleagueBatch(prev.snags.length);
      return {
        ...prev,
        snags: [...incoming, ...prev.snags],
      };
    });
    showToast('2 new NCs synced from colleagues into Global Snag List');
  };

  const loadSampleData = () => {
    setState((prev) => ({
      ...prev,
      snags: createDemoSnags(prev.inspector.name, prev.inspector.designation),
    }));
    showToast('Loaded sample post-pour inspection NCs');
  };

  const clearAllSnags = () => {
    setState((prev) => ({ ...prev, snags: [] }));
    showToast('Cleared snags — Floor plan reset to Empty State');
  };

  const setInspectorRole = (role: InspectorRole) => {
    setState((prev) => ({
      ...prev,
      inspector: { ...prev.inspector, role },
    }));
    showToast(`Active role switched to ${role}`);
  };

  const toggleQaGradingRestriction = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        restrictGradingToQaLead: !prev.settings.restrictGradingToQaLead,
      },
    }));
  };

  const resetOnboarding = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  };

  return {
    state,
    toast,
    completeOnboarding,
    updateProjectFloorPlan,
    captureSnag,
    gradeSnag,
    closeCriticalSnagIndividually,
    closeZoneNonCriticals,
    toggleOnline,
    simulateColleagueSync,
    loadSampleData,
    clearAllSnags,
    setInspectorRole,
    toggleQaGradingRestriction,
    resetOnboarding,
  };
}
