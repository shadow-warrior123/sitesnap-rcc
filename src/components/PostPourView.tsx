import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Eye,
  FileUp,
  Flame,
  Layers,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { FloorPlanCanvas } from './FloorPlanCanvas';
import { AppTab, ProjectConfig, SnagItem } from '../types/snap';

interface PostPourViewProps {
  project: ProjectConfig;
  snags: SnagItem[];
  onOpenCapture: () => void;
  onUpdateFloorPlan: (dataUrl: string | null, fileName: string) => void;
  onNavigate: (tab: AppTab) => void;
}

export const PostPourView: React.FC<PostPourViewProps> = ({
  project,
  snags,
  onOpenCapture,
  onUpdateFloorPlan,
  onNavigate,
}) => {
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [showClearedLayer, setShowClearedLayer] = useState(false);
  const [selectedSnag, setSelectedSnag] = useState<SnagItem | null>(null);
  const uploadRef = useRef<HTMLInputElement | null>(null);

  const gradedOpenCount = snags.filter(
    (s) => s.status === 'open' && s.criticality !== 'ungraded'
  ).length;
  const ungradedCount = snags.filter(
    (s) => s.status === 'open' && s.criticality === 'ungraded'
  ).length;
  const closedCount = snags.filter((s) => s.status === 'closed').length;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateFloorPlan(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-4 space-y-3.5 pb-24">
      {/* Header Info & Floor Plan Switcher */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Post-Pour Floor Plan</h2>
          <p className="text-[11px] text-slate-500 truncate max-w-[230px]">
            {project.floorLevel} · {project.floorPlanName}
          </p>
        </div>
        <div>
          <input
            ref={uploadRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => uploadRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileUp className="w-3.5 h-3.5" />
            Change Plan
          </button>
        </div>
      </div>

      {/* Empty State / Active State Status Banner */}
      {gradedOpenCount === 0 ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-xs text-emerald-950">
            <span className="font-bold">Empty Heatmap State: </span>
            {ungradedCount > 0 ? (
              <>
                {ungradedCount} newly captured NC(s) awaiting grading.{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('snags')}
                  className="underline font-bold text-emerald-800"
                >
                  Grade in Snag List
                </button>{' '}
                to render the severity heatmap.
              </>
            ) : (
              'Floor plan is clean with zero active defects. Tap Capture NC below during your site walk.'
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3 py-2 flex items-center justify-between text-xs text-amber-950">
          <div className="flex items-center gap-1.5 font-semibold">
            <Flame className="w-4 h-4 text-red-600" />
            <span>Active Severity Heatmap ({gradedOpenCount} graded NCs)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold">
            <span className="px-1.5 py-0.5 rounded bg-red-600 text-white">Red</span>
            <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white">Mod</span>
            <span className="px-1.5 py-0.5 rounded bg-yellow-400 text-slate-950">Min</span>
          </div>
        </div>
      )}

      {/* Layer Controls */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setShowHeatmap((v) => !v)}
          className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition ${
            showHeatmap
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-300'
          }`}
        >
          <Flame className="w-3 h-3" />
          Heatmap
        </button>
        <button
          type="button"
          onClick={() => setShowPins((v) => !v)}
          className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition ${
            showPins
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-300'
          }`}
        >
          <MapPin className="w-3 h-3" />
          Pins
        </button>
        <button
          type="button"
          onClick={() => setShowZones((v) => !v)}
          className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition ${
            showZones
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-300'
          }`}
        >
          <Layers className="w-3 h-3" />
          Zones
        </button>
        <button
          type="button"
          onClick={() => setShowClearedLayer((v) => !v)}
          className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition ${
            showClearedLayer
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-slate-600 border-slate-300'
          }`}
        >
          <CheckCircle2 className="w-3 h-3" />
          Cleared ({closedCount})
        </button>
      </div>

      {/* Interactive 2D Floor Plan + Live Heatmap */}
      <FloorPlanCanvas
        floorPlanDataUrl={project.floorPlanDataUrl}
        snags={snags}
        showHeatmap={showHeatmap}
        showPins={showPins}
        showZones={showZones}
        showClearedLayer={showClearedLayer}
        selectedSnagId={selectedSnag?.id ?? null}
        onSelectSnag={(snag) => setSelectedSnag(snag)}
      />

      {/* Selected Pin Quick Drawer */}
      {selectedSnag && (
        <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex items-center gap-3">
          <img
            src={selectedSnag.photoDataUrl}
            alt={selectedSnag.defectType}
            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-900">
                {selectedSnag.code} · {selectedSnag.defectType}
              </span>
              <button
                type="button"
                onClick={() => setSelectedSnag(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] font-medium text-slate-700 truncate">
              {selectedSnag.nearestLocation}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              By {selectedSnag.takenByName} · {selectedSnag.zoneName}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('snags')}
              className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:underline"
            >
              <Eye className="w-3 h-3" />
              Inspect & Grade in Snag List
            </button>
          </div>
        </div>
      )}

      {/* Primary Zero-Pinning Capture CTA */}
      <button
        type="button"
        onClick={onOpenCapture}
        className="w-full py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition"
      >
        <Camera className="w-5 h-5 text-amber-400" />
        Capture NC Photo (Auto-Locate & Sync)
      </button>
    </div>
  );
};
