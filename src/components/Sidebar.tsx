import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Cpu } from 'lucide-react';

const Sidebar: React.FC = () => {
  const { logout } = useAuth();

  return (
    <aside className="w-64 shrink-0 bg-white/95 dark:bg-slate-900/60 backdrop-blur-md border-r border-white dark:border-slate-800/80 min-h-screen flex flex-col justify-between p-6 z-10 shadow-sm">
      <div className="space-y-8">
        {/* Branding header */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-200 dark:border-cyan-500/25 rounded-lg text-cyan-600 dark:text-cyan-400">
            <Cpu className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-slate-800 dark:text-slate-100 text-sm tracking-wide">COCO-HEALTH</h2>
            <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400/70 font-semibold tracking-widest uppercase">
              Orchard AI v2.0
            </span>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="space-y-1.5">
          <div className="px-4 py-2 text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-widest bg-cyan-50 dark:bg-cyan-950/20 border border-cyan-200 dark:border-cyan-800/30 rounded-xl">
            Console Active
          </div>
        </nav>
      </div>

      {/* Operator session and log out button */}
      <div className="space-y-4">
        <div className="p-3 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Active Operator
          </div>
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
            ruraltechnologies@ammachilabs.org
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Exit Session</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
