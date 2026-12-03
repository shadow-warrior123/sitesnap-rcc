import React, { useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  FileUp,
  Layers,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { InspectorProfile, InspectorRole, ProjectConfig } from '../types/snap';

interface OnboardingFlowProps {
  initialProject: ProjectConfig;
  initialInspector: InspectorProfile;
  onComplete: (
    project: ProjectConfig,
    inspector: InspectorProfile,
    seedSampleData: boolean
  ) => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialProject,
  initialInspector,
  onComplete,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [project, setProject] = useState<ProjectConfig>(initialProject);
  const [inspector, setInspector] = useState<InspectorProfile>(initialInspector);
  const [seedDemo, setSeedDemo] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePlanUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProject((prev) => ({
          ...prev,
          floorPlanDataUrl: reader.result as string,
          floorPlanName: file.name,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const canProceedStep1 =
    project.projectName.trim() !== '' &&
    project.towerWing.trim() !== '' &&
    project.floorLevel.trim() !== '' &&
    project.pourZone.trim() !== '';

  const canSubmitStep2 =
    inspector.name.trim() !== '' && inspector.designation.trim() !== '';

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-[430px] min-h-screen sm:min-h-[844px] sm:max-h-[900px] bg-slate-50 sm:rounded-[32px] sm:border sm:border-slate-800 sm:shadow-2xl overflow-hidden flex flex-col">
        {/* Top Hero Banner */}
        <div className="bg-slate-900 text-white px-5 pt-7 pb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-base shadow">
                SR
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight">SiteSnap RCC</h1>
                <p className="text-[11px] text-slate-400">Post-Pour QA/QC Inspector</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-amber-400 border border-slate-700">
              Step {step} of 2
            </span>
          </div>

          {/* Step progress bar */}
          <div className="grid grid-cols-2 gap-2">
            <div
              className={`h-1.5 rounded-full transition-colors ${
                step >= 1 ? 'bg-amber-400' : 'bg-slate-700'
              }`}
            />
            <div
              className={`h-1.5 rounded-full transition-colors ${
                step >= 2 ? 'bg-amber-400' : 'bg-slate-700'
              }`}
            />
          </div>
          <p className="text-xs text-slate-300 mt-3">
            {step === 1
              ? 'Part 1: Configure Project, Pour Zone & 2D Structural Floor Plan'
              : 'Part 2: Enter Inspector Details for Cloud Attribution'}
          </p>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {step === 1 ? (
            <>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3.5">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
                  <Building2 className="w-4 h-4 text-amber-600" />
                  <span>Project & Pour Details</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={project.projectName}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, projectName: e.target.value }))
                    }
                    placeholder="e.g., Godrej Emerald Heights"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Tower / Wing
                    </label>
                    <input
                      type="text"
                      value={project.towerWing}
                      onChange={(e) =>
                        setProject((p) => ({ ...p, towerWing: e.target.value }))
                      }
                      placeholder="Tower B"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Floor / Level
                    </label>
                    <input
                      type="text"
                      value={project.floorLevel}
                      onChange={(e) =>
                        setProject((p) => ({ ...p, floorLevel: e.target.value }))
                      }
                      placeholder="Level 14 Slab"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Pour Zone
                  </label>
                  <input
                    type="text"
                    value={project.pourZone}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, pourZone: e.target.value }))
                    }
                    placeholder="Pour Strip P2 (Grids A1–E4)"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
                    <Layers className="w-4 h-4 text-amber-600" />
                    <span>2D Structural Floor Plan</span>
                  </div>
                  {project.floorPlanDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setProject((p) => ({
                          ...p,
                          floorPlanDataUrl: null,
                          floorPlanName:
                            'Built-in 2D RCC Structural Plan (Grids A–E × 1–4)',
                        }))
                      }
                      className="text-[11px] font-medium text-amber-700 hover:underline"
                    >
                      Use Built-in Plan
                    </button>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-3.5 text-center space-y-2.5">
                  <div className="text-xs font-medium text-slate-700 truncate">
                    {project.floorPlanName}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg py-1.5 px-2.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {project.floorPlanDataUrl
                        ? 'Custom 2D image loaded'
                        : 'Built-in CAD grid (A–E × 1–4) active'}
                    </span>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePlanUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 active:scale-[0.99] transition"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    Upload Custom 2D Plan (PNG / JPG)
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3.5">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
                  <UserCheck className="w-4 h-4 text-amber-600" />
                  <span>Inspector Profile</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Inspector Full Name
                  </label>
                  <input
                    type="text"
                    value={inspector.name}
                    onChange={(e) =>
                      setInspector((i) => ({ ...i, name: e.target.value }))
                    }
                    placeholder="e.g., Aarav Mehta"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={inspector.designation}
                    onChange={(e) =>
                      setInspector((i) => ({ ...i, designation: e.target.value }))
                    }
                    placeholder="e.g., Senior Executive – QA/QC"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Permission Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['QA/QC Lead', 'Site Engineer'] as InspectorRole[]).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setInspector((i) => ({ ...i, role }))}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                          inspector.role === role
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {role}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    QA/QC Leads can grade criticality in the Global Snag List; Site Engineers focus on fast capture & rectification.
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={seedDemo}
                  onChange={(e) => setSeedDemo(e.target.checked)}
                  className="mt-0.5 rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                />
                <div>
                  <div className="text-xs font-semibold text-slate-900">
                    Pre-load sample post-pour inspection NCs
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    Leave unchecked to see the clean Empty State floor plan first (you can load sample NCs anytime from Home).
                  </div>
                </div>
              </label>
            </>
          )}
        </div>

        {/* Footer CTA */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center gap-2.5">
          {step === 2 && (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back
            </button>
          )}
          {step === 1 ? (
            <button
              type="button"
              disabled={!canProceedStep1}
              onClick={() => setStep(2)}
              className="flex-1 py-3 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40 hover:bg-slate-800 transition"
            >
              Continue to Inspector Setup
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!canSubmitStep2}
              onClick={() => onComplete(project, inspector, seedDemo)}
              className="flex-1 py-3 px-4 rounded-xl bg-amber-500 text-slate-950 text-sm font-bold flex items-center justify-center gap-1.5 disabled:opacity-40 hover:bg-amber-400 transition shadow-sm"
            >
              Launch Inspection Workspace
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
