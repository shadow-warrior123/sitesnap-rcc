import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  LocateFixed,
  RefreshCw,
  UploadCloud,
  WifiOff,
  X,
} from 'lucide-react';
import {
  DEFECT_TYPES,
  STRUCTURAL_ZONES,
  generateSampleDefectPhoto,
  simulateAutoLocation,
} from '../data/structuralGrid';

interface CaptureNCModalProps {
  isOnline: boolean;
  inspectorName: string;
  inspectorDesignation: string;
  onClose: () => void;
  onCapture: (payload: {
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
  }) => void;
}

export const CaptureNCModal: React.FC<CaptureNCModalProps> = ({
  isOnline,
  inspectorName,
  inspectorDesignation,
  onClose,
  onCapture,
}) => {
  const [location, setLocation] = useState(() => simulateAutoLocation());
  const [defectType, setDefectType] = useState<string>(DEFECT_TYPES[0]);
  const [notes, setNotes] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [selectedZoneHint, setSelectedZoneHint] = useState<string>('');
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const handleRelock = (zoneId?: string) => {
    setLocation(simulateAutoLocation(zoneId || undefined));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSimulatedSnap = () => {
    const url = generateSampleDefectPhoto(defectType, location.nearestLocation);
    setPhotoDataUrl(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPhoto =
      photoDataUrl || generateSampleDefectPhoto(defectType, location.nearestLocation);
    onCapture({
      photoDataUrl: finalPhoto,
      defectType,
      notes: notes.trim() || `${defectType} observed at ${location.nearestLocation}`,
      x: location.x,
      y: location.y,
      accuracyMeters: location.accuracyMeters,
      anchorSource: location.anchorSource,
      nearestLocation: location.nearestLocation,
      zoneId: location.zoneId,
      zoneName: location.zoneName,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-[430px] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold">Auto-Located NC Capture</h3>
            <p className="text-[11px] text-slate-400">
              Zero manual pinning · Fast field capture
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* Auto-Location Lock Banner */}
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-900">
                <LocateFixed className="w-4 h-4 text-sky-600 animate-pulse" />
                <span>Spatial Lock Active ({location.anchorSource})</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-200/70 text-sky-900">
                ±{location.accuracyMeters}m
              </span>
            </div>

            <div className="bg-white rounded-xl p-2.5 border border-sky-100">
              <div className="text-[11px] text-slate-500">Auto-Resolved Nearest Element</div>
              <div className="text-xs font-extrabold text-slate-900 mt-0.5">
                {location.nearestLocation}
              </div>
              <div className="text-[11px] font-semibold text-sky-700 mt-0.5">
                {location.zoneName} · Coords ({(location.x * 100).toFixed(0)}%,{' '}
                {(location.y * 100).toFixed(0)}%)
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedZoneHint}
                onChange={(e) => {
                  setSelectedZoneHint(e.target.value);
                  handleRelock(e.target.value);
                }}
                className="flex-1 rounded-xl border border-sky-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700"
              >
                <option value="">Walk anywhere (All Zones)</option>
                {STRUCTURAL_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    Simulate near {z.name} ({z.gridRange})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleRelock(selectedZoneHint)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-600 text-white text-[11px] font-semibold hover:bg-sky-700"
              >
                <RefreshCw className="w-3 h-3" />
                Re-lock
              </button>
            </div>
          </div>

          {/* Defect Category */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Observed Defect Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DEFECT_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setDefectType(type);
                    if (photoDataUrl && photoDataUrl.startsWith('data:image/svg+xml')) {
                      setPhotoDataUrl(generateSampleDefectPhoto(type, location.nearestLocation));
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition ${
                    defectType === type
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Photo Capture */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Site Defect Photo
            </label>

            {photoDataUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200">
                <img
                  src={photoDataUrl}
                  alt="Captured defect preview"
                  className="w-full h-44 object-cover"
                />
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  Photo Ready
                </span>
                <button
                  type="button"
                  onClick={() => setPhotoDataUrl(null)}
                  className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-slate-900/80 text-white text-[10px] font-semibold"
                >
                  Retake
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="py-5 px-3 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 flex flex-col items-center justify-center gap-1.5 text-slate-700"
                >
                  <Camera className="w-5 h-5 text-slate-800" />
                  <span className="text-xs font-bold">Device Camera / File</span>
                </button>

                <button
                  type="button"
                  onClick={handleSimulatedSnap}
                  className="py-5 px-3 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50 hover:bg-amber-100 flex flex-col items-center justify-center gap-1.5 text-amber-950"
                >
                  <Camera className="w-5 h-5 text-amber-600" />
                  <span className="text-xs font-bold">Snap Sample Site Photo</span>
                </button>
              </div>
            )}
          </div>

          {/* Field Note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Quick Field Note (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Aggregate pocket near beam soffit, needs non-shrink grout..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Attribution preview */}
          <div className="text-[11px] text-slate-500 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200">
            Auto-attributed to <span className="font-semibold text-slate-800">{inspectorName}</span>{' '}
            ({inspectorDesignation}) · Timestamp locked on save
          </div>

          {/* Submit */}
          <button
            type="submit"
            className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition ${
              isOnline
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-white'
            }`}
          >
            {isOnline ? (
              <>
                <UploadCloud className="w-4 h-4" />
                Save & Sync to Global Snag List
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-amber-400" />
                Save to Offline Queue (Auto-Sync Later)
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
