import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ProbingConsole from './components/ProbingConsole';
import ReportView from './components/ReportView';
import { ProbeSession } from './types';

export enum View {
  DASHBOARD = 'DASHBOARD',
  PROBING = 'PROBING',
  REPORTS = 'REPORTS'
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [sessions, setSessions] = useState<ProbeSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const handleSessionComplete = (session: ProbeSession) => {
    setSessions(prev => [session, ...prev]);
  };

  const renderContent = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return <Dashboard sessions={sessions} onViewSession={(id) => {
            setActiveSessionId(id);
            setCurrentView(View.REPORTS);
        }} onNewProbe={() => setCurrentView(View.PROBING)} />;
      case View.PROBING:
        return <ProbingConsole onComplete={handleSessionComplete} />;
      case View.REPORTS:
        return <ReportView sessions={sessions} activeId={activeSessionId} onBack={() => setCurrentView(View.DASHBOARD)} />;
      default:
        return <Dashboard sessions={sessions} onViewSession={() => {}} onNewProbe={() => {}} />;
    }
  };

  return (
    <div className="flex h-full bg-void text-ghost selection:bg-crimson selection:text-black overflow-hidden relative">
      <div className="scanline"></div>
      
      {/* Side Navigation */}
      <Sidebar currentView={currentView} setView={setCurrentView} />
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative z-10 overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-ash/10 via-void to-void">
        
        {/* Header HUD */}
        <header className="h-16 border-b border-ash/30 flex items-center justify-between px-8 bg-void/50 backdrop-blur-sm">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-display font-black tracking-[0.2em] text-white">
              <span className="text-crimson">RED</span>SENTRY
            </h1>
            <div className="h-4 w-px bg-ash"></div>
            <span className="text-xs font-mono text-ash tracking-widest">KAIZEN PROTOCOL V2.0</span>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex flex-col items-end">
               <span className="text-[10px] font-mono text-ash uppercase">System Status</span>
               <span className="text-xs font-bold text-crimson animate-pulse">OPTIMAL</span>
            </div>
            <div className="w-2 h-2 bg-crimson rounded-full shadow-[0_0_10px_#ff0f0f]"></div>
          </div>
        </header>

        {/* Content Container */}
        <div className="flex-1 overflow-auto p-6 scroll-smooth">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;