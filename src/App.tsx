import { useState } from 'react';
import {
  Camera,
  CheckSquare,
  ClipboardList,
  Home,
  Map,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { CaptureNCModal } from './components/CaptureNCModal';
import { ClosureWorkspace } from './components/ClosureWorkspace';
import { GlobalSnagList } from './components/GlobalSnagList';
import { HomeDashboard } from './components/HomeDashboard';
import { OnboardingFlow } from './components/OnboardingFlow';
import { PostPourView } from './components/PostPourView';
import { useSnapStore } from './store/useSnapStore';
import { AppTab } from './types/snap';

export function App() {
  const {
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
  } = useSnapStore();

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [isCaptureOpen, setIsCaptureOpen] = useState(false);

  if (!state.isOnboarded) {
    return (
      <OnboardingFlow
        initialProject={state.project}
        initialInspector={state.inspector}
        onComplete={completeOnboarding}
      />
    );
  }

  const queuedCount = state.snags.filter((s) => s.syncStatus === 'queued').length;
  const openCount = state.snags.filter((s) => s.status === 'open').length;
  const ungradedCount = state.snags.filter(
    (s) => s.status === 'open' && s.criticality === 'ungraded'
  ).length;

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-0 sm:p-4">
      {/* Mobile-first Viewport Shell */}
      <div className="relative w-full max-w-[430px] min-h-screen sm:min-h-[844px] sm:h-[860px] bg-slate-100 sm:rounded-[32px] sm:border sm:border-slate-800 sm:shadow-2xl overflow-hidden flex flex-col">
        {/* Top App Bar */}
        <header className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shrink-0">
              SR
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold tracking-tight truncate">
                SiteSnap RCC
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                {state.project.towerWing} · {state.project.floorLevel}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Quick Role Switcher for Testing Permissions */}
            <button
              type="button"
              onClick={() =>
                setInspectorRole(
                  state.inspector.role === 'QA/QC Lead' ? 'Site Engineer' : 'QA/QC Lead'
                )
              }
              title="Tap to toggle role between QA/QC Lead and Site Engineer"
              className="px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[10px] font-semibold text-slate-200 hover:bg-slate-700"
            >
              {state.inspector.role === 'QA/QC Lead' ? 'QA Lead' : 'Site Eng'}
            </button>

            {/* Online / Offline Queue Toggle */}
            <button
              type="button"
              onClick={toggleOnline}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition ${
                state.isOnline
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}
            >
              {state.isOnline ? (
                <>
                  <Wifi className="w-3 h-3" />
                  Cloud
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3" />
                  Offline {queuedCount > 0 ? `(${queuedCount})` : ''}
                </>
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 overflow-y-auto no-scrollbar">
          {activeTab === 'home' && (
            <HomeDashboard
              project={state.project}
              inspector={state.inspector}
              snags={state.snags}
              onNavigate={setActiveTab}
              onOpenCapture={() => setIsCaptureOpen(true)}
              onSimulateColleagueSync={simulateColleagueSync}
              onLoadSampleData={loadSampleData}
              onClearAllSnags={clearAllSnags}
              onResetOnboarding={resetOnboarding}
            />
          )}

          {activeTab === 'floorplan' && (
            <PostPourView
              project={state.project}
              snags={state.snags}
              onOpenCapture={() => setIsCaptureOpen(true)}
              onUpdateFloorPlan={updateProjectFloorPlan}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'snags' && (
            <GlobalSnagList
              snags={state.snags}
              inspectorRole={state.inspector.role}
              restrictGradingToQaLead={state.settings.restrictGradingToQaLead}
              onGradeSnag={gradeSnag}
              onSimulateColleagueSync={simulateColleagueSync}
              onToggleGradingRestriction={toggleQaGradingRestriction}
            />
          )}

          {activeTab === 'closure' && (
            <ClosureWorkspace
              snags={state.snags}
              onCloseCriticalIndividually={closeCriticalSnagIndividually}
              onCloseZoneNonCriticals={closeZoneNonCriticals}
            />
          )}
        </main>

        {/* Toast Notification */}
        {toast && (
          <div className="absolute bottom-20 left-4 right-4 z-40 bg-slate-900 text-white text-xs font-semibold px-3.5 py-2.5 rounded-2xl shadow-lg border border-slate-700 text-center">
            {toast}
          </div>
        )}

        {/* Bottom Mobile Tab Navigation */}
        <nav className="bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shrink-0 relative z-30">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-bold transition ${
              activeTab === 'home' ? 'text-slate-950' : 'text-slate-400'
            }`}
          >
            <Home className="w-5 h-5" />
            Home
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('floorplan')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-bold transition ${
              activeTab === 'floorplan' ? 'text-slate-950' : 'text-slate-400'
            }`}
          >
            <Map className="w-5 h-5" />
            Floor Plan
          </button>

          {/* Center Floating Camera Capture Button */}
          <button
            type="button"
            onClick={() => setIsCaptureOpen(true)}
            title="Capture Auto-Located NC"
            className="-mt-6 w-12 h-12 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg border-4 border-slate-100 flex items-center justify-center active:scale-95 transition"
          >
            <Camera className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('snags')}
            className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-bold transition ${
              activeTab === 'snags' ? 'text-slate-950' : 'text-slate-400'
            }`}
          >
            <ClipboardList className="w-5 h-5" />
            Snags
            {ungradedCount > 0 && (
              <span className="absolute top-0.5 right-2 w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[9px] font-black flex items-center justify-center">
                {ungradedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('closure')}
            className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-bold transition ${
              activeTab === 'closure' ? 'text-slate-950' : 'text-slate-400'
            }`}
          >
            <CheckSquare className="w-5 h-5" />
            Closure
            {openCount > 0 && (
              <span className="absolute top-0.5 right-2 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-black flex items-center justify-center">
                {openCount}
              </span>
            )}
          </button>
        </nav>

        {/* Capture Modal */}
        {isCaptureOpen && (
          <CaptureNCModal
            isOnline={state.isOnline}
            inspectorName={state.inspector.name}
            inspectorDesignation={state.inspector.designation}
            onClose={() => setIsCaptureOpen(false)}
            onCapture={captureSnag}
          />
        )}
      </div>
    </div>
  );
}

export default App;
