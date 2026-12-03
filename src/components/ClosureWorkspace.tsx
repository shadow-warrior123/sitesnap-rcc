import React, { useRef, useState } from 'react';
import {
  AlertOctagon,
  Camera,
  CheckCircle2,
  Layers,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { STRUCTURAL_ZONES, generateSampleDefectPhoto } from '../data/structuralGrid';
import { SnagItem } from '../types/snap';

interface ClosureWorkspaceProps {
  snags: SnagItem[];
  onCloseCriticalIndividually: (
    snagId: string,
    proofPhotoUrl: string,
    rectificationNote: string
  ) => void;
  onCloseZoneNonCriticals: (zoneId: string, rectificationNote: string) => void;
}

export const ClosureWorkspace: React.FC<ClosureWorkspaceProps> = ({
  snags,
  onCloseCriticalIndividually,
  onCloseZoneNonCriticals,
}) => {
  const [activeTrack, setActiveTrack] = useState<'critical' | 'zone'>('critical');
  const [verifyingSnag, setVerifyingSnag] = useState<SnagItem | null>(null);
  const [checks, setChecks] = useState([false, false, false]);
  const [proofUrl, setProofUrl] = useState<string>('');
  const [verifyNote, setVerifyNote] = useState<string>('');
  const [zoneNotes, setZoneNotes] = useState<Record<string, string>>({});
  const proofInputRef = useRef<HTMLInputElement | null>(null);

  const openCriticals = snags.filter(
    (s) => s.status === 'open' && s.criticality === 'critical'
  );
  const openNonCriticals = snags.filter(
    (s) =>
      s.status === 'open' && (s.criticality === 'moderate' || s.criticality === 'minor')
  );
  const closedSnags = snags.filter((s) => s.status === 'closed');

  const startVerification = (snag: SnagItem) => {
    setVerifyingSnag(snag);
    setChecks([false, false, false]);
    setProofUrl('');
    setVerifyNote('');
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setProofUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const allChecked = checks.every(Boolean);

  return (
    <div className="p-4 space-y-4 pb-24">
      <div>
        <h2 className="text-sm font-bold text-slate-900">Dual-Track Rectification & Closure</h2>
        <p className="text-[11px] text-slate-500">
          Red items verified individually · Minor & Moderate closed zone-wise
        </p>
      </div>

      {/* Track Switcher */}
      <div className="grid grid-cols-2 gap-2 bg-slate-200/70 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveTrack('critical')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
            activeTrack === 'critical'
              ? 'bg-red-600 text-white shadow-sm'
              : 'text-slate-700 hover:bg-white/60'
          }`}
        >
          <AlertOctagon className="w-3.5 h-3.5" />
          Red Individual ({openCriticals.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTrack('zone')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
            activeTrack === 'zone'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-700 hover:bg-white/60'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Zone Non-Critical ({openNonCriticals.length})
        </button>
      </div>

      {/* Track A: Red (Critical) Individual Verification */}
      {activeTrack === 'critical' ? (
        <div className="space-y-3">
          <div className="rounded-2xl bg-red-50 border border-red-200 p-3 flex items-start gap-2.5 text-xs text-red-950">
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Strict 1-by-1 Sign-Off: </span>
              Critical structural defects cannot be bulk-closed. Each point requires physical re-inspection and rectification photo proof.
            </div>
          </div>

          {openCriticals.length === 0 ? (
            <div className="bg-white rounded-2xl border border-emerald-200 p-6 text-center space-y-1.5">
              <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
              <div className="text-xs font-bold text-slate-900">
                Zero Open Red Critical NCs
              </div>
              <div className="text-[11px] text-slate-500">
                All critical structural items are verified and cleared from the risk heatmap.
              </div>
            </div>
          ) : (
            openCriticals.map((snag) => (
              <div
                key={snag.id}
                className="bg-white rounded-2xl border border-red-200 p-3.5 shadow-xs space-y-3"
              >
                <div className="flex gap-3">
                  <img
                    src={snag.photoDataUrl}
                    alt={snag.defectType}
                    className="w-18 h-18 rounded-xl object-cover shrink-0 border border-red-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-red-700">
                        {snag.code} · {snag.defectType}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                        CRITICAL
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800 mt-0.5 truncate">
                      {snag.nearestLocation}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{snag.zoneName}</p>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                      {snag.notes}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startVerification(snag)}
                  className="w-full py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Verify & Close Individually
                </button>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Track B: Zone-Wise Closure for Non-Criticals */
        <div className="space-y-3">
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2.5 text-xs text-amber-950">
            <Layers className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Zone-Wise Bulk Closure: </span>
              Closes all open Minor & Moderate defects within a structural zone in one tap. Open Red criticals in the same zone remain untouched.
            </div>
          </div>

          {STRUCTURAL_ZONES.map((zone) => {
            const zNonCrit = openNonCriticals.filter((s) => s.zoneId === zone.id);
            const zCritCount = openCriticals.filter((s) => s.zoneId === zone.id).length;

            return (
              <div
                key={zone.id}
                className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">
                      {zone.name} · {zone.gridRange}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {zNonCrit.length} open Minor/Moderate item(s)
                    </div>
                  </div>
                  {zCritCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                      {zCritCount} Red Excluded
                    </span>
                  )}
                </div>

                {zNonCrit.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-emerald-700 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    No open non-critical snags in this zone
                  </div>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      {zNonCrit.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-xl bg-slate-50 px-2.5 py-2 border border-slate-100 text-[11px]"
                        >
                          <div className="min-w-0">
                            <span className="font-bold text-slate-800">{item.code}</span>{' '}
                            <span className="text-slate-600">
                              · {item.defectType} ({item.nearestLocation})
                            </span>
                          </div>
                          <span
                            className={`shrink-0 ml-2 px-1.5 py-0.5 rounded font-bold text-[10px] ${
                              item.criticality === 'moderate'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-yellow-100 text-yellow-900'
                            }`}
                          >
                            {item.criticality.toUpperCase()}
                          </span>
                        </div>
                      ))}
                    </div>

                    <input
                      type="text"
                      value={zoneNotes[zone.id] ?? ''}
                      onChange={(e) =>
                        setZoneNotes((prev) => ({ ...prev, [zone.id]: e.target.value }))
                      }
                      placeholder="Zone rectification remark (e.g., Polymer mortar & tie-holes grouted)"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[11px] focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        onCloseZoneNonCriticals(
                          zone.id,
                          zoneNotes[zone.id]?.trim() ||
                            `Zone-wise rectification verified for ${zone.name}`
                        )
                      }
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
                    >
                      Close All {zNonCrit.length} Non-Critical Items in {zone.name}
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Recently Closed Audit Summary */}
      {closedSnags.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Cleared & Verified Audit Log ({closedSnags.length})
          </div>
          <div className="space-y-1.5">
            {closedSnags.slice(0, 5).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between text-[11px] bg-emerald-50/70 rounded-xl px-2.5 py-2 border border-emerald-100"
              >
                <div className="min-w-0">
                  <span className="font-bold text-emerald-900">{s.code}</span> ·{' '}
                  <span className="text-slate-700">{s.nearestLocation}</span>
                </div>
                <span className="shrink-0 text-[10px] font-bold text-emerald-700">
                  {s.closureMethod === 'individual' ? '1-by-1 Proof' : 'Zone Bulk'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Individual Red Verification Modal */}
      {verifyingSnag && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[430px] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="bg-red-600 text-white px-4 py-3.5 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">
                  Verify {verifyingSnag.code} · {verifyingSnag.defectType}
                </h3>
                <p className="text-[11px] text-red-100">{verifyingSnag.nearestLocation}</p>
              </div>
              <button
                type="button"
                onClick={() => setVerifyingSnag(null)}
                className="w-8 h-8 rounded-full bg-red-700 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3.5 overflow-y-auto">
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800">
                  Physical Re-Inspection Checklist
                </div>
                {[
                  'Loose concrete chipped & substrate cleaned',
                  'Bonding agent / anti-corrosion rebar primer applied',
                  'Non-shrink polymer mortar / micro-concrete cured',
                ].map((label, idx) => (
                  <label
                    key={label}
                    className="flex items-start gap-2.5 bg-slate-50 rounded-xl p-2.5 border border-slate-200 text-xs text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checks[idx]}
                      onChange={() =>
                        setChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                      }
                      className="mt-0.5 rounded border-slate-400 text-red-600 focus:ring-red-500"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-800">
                  Rectification Proof Photo
                </div>
                {proofUrl ? (
                  <div className="relative rounded-xl overflow-hidden border border-emerald-300">
                    <img src={proofUrl} alt="Rectification proof" className="w-full h-36 object-cover" />
                    <button
                      type="button"
                      onClick={() => setProofUrl('')}
                      className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-slate-900/80 text-white text-[10px] font-semibold"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      ref={proofInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleProofUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => proofInputRef.current?.click()}
                      className="py-3.5 px-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[11px] font-bold text-slate-700 flex flex-col items-center gap-1"
                    >
                      <Camera className="w-4 h-4" />
                      Upload Proof Photo
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProofUrl(
                          generateSampleDefectPhoto(
                            verifyingSnag.defectType,
                            verifyingSnag.nearestLocation,
                            true
                          )
                        )
                      }
                      className="py-3.5 px-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50 text-[11px] font-bold text-emerald-900 flex flex-col items-center gap-1"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Snap Sample Proof
                    </button>
                  </div>
                )}
              </div>

              <textarea
                rows={2}
                value={verifyNote}
                onChange={(e) => setVerifyNote(e.target.value)}
                placeholder="QA/QC sign-off remark..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-red-500"
              />

              <button
                type="button"
                disabled={!allChecked || !proofUrl}
                onClick={() => {
                  onCloseCriticalIndividually(
                    verifyingSnag.id,
                    proofUrl,
                    verifyNote.trim() || 'Physical re-inspection passed and grouted'
                  );
                  setVerifyingSnag(null);
                }}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold transition"
              >
                Confirm Individual Closure & Clear Heatmap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
