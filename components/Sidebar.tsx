import React from 'react';
import { Aperture, Crosshair, Database, Fingerprint } from 'lucide-react';
import { View } from '../App';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const menuItems = [
    { id: View.DASHBOARD, label: 'OVERVIEW', sub: '概要', icon: Aperture },
    { id: View.PROBING, label: 'ASSAULT', sub: '攻撃', icon: Crosshair },
    { id: View.REPORTS, label: 'INTEL', sub: '情報', icon: Database },
  ];

  return (
    <div className="w-20 bg-panel border-r border-ash/20 flex flex-col items-center py-8 z-20">
      <div className="mb-12 text-crimson">
        <Fingerprint className="w-10 h-10" strokeWidth={1} />
      </div>
      
      <nav className="flex-1 w-full space-y-12">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className="w-full relative group flex flex-col items-center justify-center outline-none"
          >
            {/* Active Indicator */}
            {currentView === item.id && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0.5 h-12 bg-crimson shadow-[0_0_15px_#ff0f0f]"></div>
            )}
            
            <div className={`p-3 transition-all duration-300 ${currentView === item.id ? 'text-crimson scale-110' : 'text-ash group-hover:text-white'}`}>
              <item.icon className="w-6 h-6" strokeWidth={1.5} />
            </div>
            
            <div className="absolute left-full ml-4 bg-crimson text-black font-bold text-xs px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none tracking-widest">
              {item.label}
            </div>
          </button>
        ))}
      </nav>

      <div className="mt-auto writing-vertical-lr text-[10px] text-ash/30 font-mono tracking-[0.3em] select-none pointer-events-none">
        PROJECT.ZERO
      </div>
    </div>
  );
};

export default Sidebar;