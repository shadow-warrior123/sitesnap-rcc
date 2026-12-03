import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardList,
  Database,
  Flame,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import { STRUCTURAL_ZONES } from '../data/structuralGrid';
import { AppTab, InspectorProfile, ProjectConfig, SnagItem } from '../types/snap';

interface HomeDashboardProps {
  project: ProjectConfig;
  inspector: InspectorProfile;
  snags: SnagItem[];
  onNavigate: (tab: AppTab) => void;
  onOpenCapture: () => void;
  onSimulateColleagueSync: () => void;
  onLoadSampleData: () => void;
  onClearAllSnags: () => void;
  onResetOnboarding: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  project,
  inspector,
  snags,
  onNavigate,
  onOpenCapture,
  onSimulateColleagueSync,
  onLoadSampleData,
  onClearAllSnags,
  onResetOnboarding,
}) => {
  const openSnags = snags.filter((s) => s.status === 'open');
  const ungradedCount = openSnags.filter((s) => s.criticality === 'ungraded').length;
  const criticalOpen = openSnags.filter((s) => s.criticality === 'critical').length;
  const nonCriticalOpen = openSnags.filter(
    (s) => s.criticality === 'moderate' || s.criticality === 'minor'
  ).length;
  const closedCount = snags.filter((s) => s.status === 'closed').length;

  return (
    <div className="p-4 space-y-4 pb-24">
      {/* Project Summary Card */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-md relative overflow-hidden">
        <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-amber-500/15 pointer-events-none" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-400 uppercase tracking-wider mb-1">
              <Building2 className="w-3.5 h-3.5" />
              Active Pour Zone
            </div>
            <h2 className="text-base font-bold leading-snug">{project.projectName}</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              {project.towerWing} · {project.floorLevel}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">{project.pourZone}</p>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200 shrink-0">
            {inspector.role}
          </span>
        </div>

        <div className="mt-3.5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-400">Inspector: </span>
            <span className="font-semibold text-white">{inspector.name}</span>
            <span className="text-slate-400"> ({inspector.designation})</span>
          </div>
        </div>
      </div>

      {/* Primary Action Card: Post-Pour Checking */}
      <div className="grid grid-cols-1 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('floorplan')}
          className="w-full bg-amber-500 hover:bg-amber-400 active:scale-[0.99] transition text-slate-950 rounded-2xl p-4 flex items-center justify-between shadow-sm"
        >
          <div className="flex items-center gap-3 text-left">
            <div className="w-11 h-11 rounded-xl bg-slate-950/10 flex items-center justify-center">
              <Flame className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="text-sm font-extrabold">Post-Pour Checking</div>
              <div className="text-xs font-medium text-slate-800">
                Open 2D Structural Plan & Severity Heatmap
              </div>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 shrink-0" />
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenCapture}
            className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-3.5 flex items-center gap-2.5 text-left shadow-xs active:scale-[0.99] transition"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Capture NC</div>
              <div className="text-[11px] text-slate-500">Auto-location lock</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('snags')}
            className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-3.5 flex items-center gap-2.5 text-left shadow-xs active:scale-[0.99] transition"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <ClipboardList className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Snag List</div>
              <div className="text-[11px] text-slate-500">
                {ungradedCount > 0 ? `${ungradedCount} need grading` : `${snags.length} total NCs`}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Live Inspection KPIs */}
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-white rounded-xl p-2.5 border border-slate-200 text-center">
          <div className="text-lg font-extrabold text-slate-900">{snags.length}</div>
          <div className="text-[10px] font-medium text-slate-500">Total NCs</div>
        </div>
        <div className="bg-white rounded-xl p-2.5 border border-slate-200 text-center">
          <div className="text-lg font-extrabold text-slate-700">{ungradedCount}</div>
          <div className="text-[10px] font-medium text-slate-500">Ungraded</div>
        </div>
        <div className="bg-red-50 rounded-xl p-2.5 border border-red-200 text-center">
          <div className="text-lg font-extrabold text-red-600">{criticalOpen}</div>
          <div className="text-[10px] font-medium text-red-700">Red Open</div>
        </div>
        <div className="bg-emerald-50 rounded-xl p-2.5 border border-emerald-200 text-center">
          <div className="text-lg font-extrabold text-emerald-600">{closedCount}</div>
          <div className="text-[10px] font-medium text-emerald-700">Closed</div>
        </div>
      </div>

      {/* Zone Health Breakdown */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Structural Zone Status
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('closure')}
            className="text-xs font-semibold text-amber-700 hover:underline"
          >
            Dual-Track Closure ({criticalOpen + nonCriticalOpen} open)
          </button>
        </div>

        <div className="space-y-2">
          {STRUCTURAL_ZONES.map((zone) => {
            const zOpen = openSnags.filter((s) => s.zoneId === zone.id);
            const zCrit = zOpen.filter((s) => s.criticality === 'critical').length;
            const zNonCrit = zOpen.filter(
              (s) => s.criticality === 'moderate' || s.criticality === 'minor'
            ).length;
            const zUngraded = zOpen.filter((s) => s.criticality === 'ungraded').length;

            return (
              <div
                key={zone.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 border border-slate-100"
              >
                <div>
                  <div className="text-xs font-bold text-slate-800">{zone.name}</div>
                  <div className="text-[11px] text-slate-500">{zone.gridRange}</div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  {zOpen.length === 0 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Clear
                    </span>
                  ) : (
                    <>
                      {zCrit > 0 && (
                        <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                          <AlertTriangle className="w-3 h-3" />
                          {zCrit} Red
                        </span>
                      )}
                      {zNonCrit > 0 && (
                        <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                          {zNonCrit} Minor/Mod
                        </span>
                      )}
                      {zUngraded > 0 && (
                        <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                          {zUngraded} New
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Prototype v1 Demo & Simulation Controls */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Multi-Engineer & Prototype Controls
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSimulateColleagueSync}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <Users className="w-3.5 h-3.5 text-blue-600" />
            Sync Colleague NCs
          </button>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <Database className="w-3.5 h-3.5 text-amber-600" />
            Load Sample NCs
          </button>
          <button
            type="button"
            onClick={onClearAllSnags}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-500" />
            Test Empty State
          </button>
          <button
            type="button"
            onClick={onResetOnboarding}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            Reset Setup
          </button>
        </div>
      </div>
    </div>
  );
};
