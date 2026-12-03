import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Clock,
  Cloud,
  CloudOff,
  Lock,
  MapPin,
  Unlock,
  User,
  Users,
} from 'lucide-react';
import { STRUCTURAL_ZONES } from '../data/structuralGrid';
import { Criticality, InspectorRole, SnagItem } from '../types/snap';

interface GlobalSnagListProps {
  snags: SnagItem[];
  inspectorRole: InspectorRole;
  restrictGradingToQaLead: boolean;
  onGradeSnag: (snagId: string, criticality: Criticality) => void;
  onSimulateColleagueSync: () => void;
  onToggleGradingRestriction: () => void;
}

type FilterKey = 'all' | 'ungraded' | 'critical' | 'moderate' | 'minor' | 'closed';

export const GlobalSnagList: React.FC<GlobalSnagListProps> = ({
  snags,
  inspectorRole,
  restrictGradingToQaLead,
  onGradeSnag,
  onSimulateColleagueSync,
  onToggleGradingRestriction,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [zoneFilter, setZoneFilter] = useState<string>('all');

  const gradingLocked = restrictGradingToQaLead && inspectorRole !== 'QA/QC Lead';

  const filteredSnags = useMemo(() => {
    return snags.filter((s) => {
      if (zoneFilter !== 'all' && s.zoneId !== zoneFilter) return false;
      if (filter === 'all') return true;
      if (filter === 'closed') return s.status === 'closed';
      return s.status === 'open' && s.criticality === filter;
    });
  }, [snags, filter, zoneFilter]);

  const ungradedCount = snags.filter(
    (s) => s.status === 'open' && s.criticality === 'ungraded'
  ).length;

  return (
    <div className="p-4 space-y-3.5 pb-24">
      {/* Header + Multi-Engineer Sync */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Global Cloud Snag List</h2>
          <p className="text-[11px] text-slate-500">
            Unified multi-engineer register · {snags.length} total NCs
          </p>
        </div>
        <button
          type="button"
          onClick={onSimulateColleagueSync}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-semibold hover:bg-slate-800 active:scale-[0.98] transition"
        >
          <Users className="w-3.5 h-3.5 text-amber-400" />
          + Colleague Sync
        </button>
      </div>

      {/* Grading Permission Governance Banner */}
      <div
        className={`rounded-2xl p-2.5 border flex items-center justify-between gap-2 text-[11px] ${
          gradingLocked
            ? 'bg-amber-50 border-amber-200 text-amber-950'
            : 'bg-slate-100 border-slate-200 text-slate-700'
        }`}
      >
        <div className="flex items-center gap-2">
          {gradingLocked ? (
            <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          ) : (
            <Unlock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          )}
          <span>
            {gradingLocked
              ? 'Criticality grading restricted to QA/QC Lead (switch role in top bar or unlock).'
              : `Criticality grading enabled (${inspectorRole}).`}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleGradingRestriction}
          className="shrink-0 font-bold underline text-slate-800"
        >
          {restrictGradingToQaLead ? 'Allow All' : 'QA Only'}
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'all', label: `All (${snags.length})` },
            { id: 'ungraded', label: `Ungraded (${ungradedCount})` },
            { id: 'critical', label: 'Red · Critical' },
            { id: 'moderate', label: 'Moderate' },
            { id: 'minor', label: 'Minor' },
            { id: 'closed', label: 'Closed' },
          ] as Array<{ id: FilterKey; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition ${
              filter === tab.id
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Zone Filter */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-slate-500">Filter by Structural Zone:</span>
        <select
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700"
        >
          <option value="all">All Zones (A–D)</option>
          {STRUCTURAL_ZONES.map((z) => (
            <option key={z.id} value={z.id}>
              {z.name} ({z.gridRange})
            </option>
          ))}
        </select>
      </div>

      {/* Snag Cards */}
      {filteredSnags.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-1.5">
          <div className="text-xs font-bold text-slate-700">No snags match this view</div>
          <div className="text-[11px] text-slate-500">
            Capture an NC from the Floor Plan or click "+ Colleague Sync" above.
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSnags.map((snag) => {
            const dateStr = new Date(snag.capturedAt).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={snag.id}
                className={`bg-white rounded-2xl border p-3.5 shadow-xs space-y-3 ${
                  snag.status === 'closed'
                    ? 'border-emerald-200 bg-emerald-50/30'
                    : snag.criticality === 'critical'
                    ? 'border-red-200'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex gap-3">
                  <img
                    src={snag.photoDataUrl}
                    alt={snag.defectType}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-extrabold text-slate-900 truncate">
                        {snag.code} · {snag.defectType}
                      </span>
                      {snag.syncStatus === 'queued' ? (
                        <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          <CloudOff className="w-3 h-3" />
                          Queued
                        </span>
                      ) : (
                        <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[10px] font-semibold">
                          <Cloud className="w-3 h-3" />
                          Synced
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-800">
                      <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                      <span className="truncate">{snag.nearestLocation}</span>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
                      <User className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {snag.takenByName} · {snag.takenByDesignation}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {dateStr}
                      </span>
                      <span className="font-semibold text-slate-700">
                        {snag.zoneName.split(' (')[0]}
                      </span>
                    </div>
                  </div>
                </div>

                {snag.notes && (
                  <p className="text-[11px] text-slate-600 bg-slate-50 rounded-xl px-2.5 py-1.5 border border-slate-100">
                    {snag.notes}
                  </p>
                )}

                {/* Criticality Grading Row or Closed Badge */}
                {snag.status === 'closed' ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Closed ({snag.closureMethod === 'individual' ? 'Individual Verification' : 'Zone-Wise'})
                    </span>
                    <span className="text-emerald-700 font-medium">
                      {snag.criticality.toUpperCase()}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Assign Criticality (Updates Floor Heatmap)
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        disabled={gradingLocked}
                        onClick={() => onGradeSnag(snag.id, 'critical')}
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 transition disabled:opacity-50 ${
                          snag.criticality === 'critical'
                            ? 'bg-red-600 text-white border-red-600 shadow-xs'
                            : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                        }`}
                      >
                        <AlertOctagon className="w-3 h-3" />
                        Red · Critical
                      </button>

                      <button
                        type="button"
                        disabled={gradingLocked}
                        onClick={() => onGradeSnag(snag.id, 'moderate')}
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition disabled:opacity-50 ${
                          snag.criticality === 'moderate'
                            ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                            : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        Moderate
                      </button>

                      <button
                        type="button"
                        disabled={gradingLocked}
                        onClick={() => onGradeSnag(snag.id, 'minor')}
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition disabled:opacity-50 ${
                          snag.criticality === 'minor'
                            ? 'bg-yellow-400 text-slate-950 border-yellow-500 shadow-xs'
                            : 'bg-yellow-50 text-yellow-900 border-yellow-200 hover:bg-yellow-100'
                        }`}
                      >
                        Minor
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
