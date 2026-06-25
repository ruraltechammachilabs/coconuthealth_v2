import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Palmtree, HeartPulse } from 'lucide-react';

const CoconutIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {/* Palm leaf backing */}
    <path d="M3 20c8-2 13-8 15-16" strokeWidth="1.5" opacity="0.4" />
    <path d="M7 16c3-1.5 6-3 8-5.5M10 13c3-1 6-2 7.5-4M13 10.5c2.5-.5 5-1.5 6-3" strokeWidth="1.2" opacity="0.4" />
    
    {/* Whole Coconut */}
    <circle cx="8.5" cy="13.5" r="5" fill="currentColor" fillOpacity="0.15" />
    <circle cx="8.5" cy="13.5" r="5" />
    {/* Germination pores */}
    <circle cx="7" cy="12" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="8.5" cy="11.5" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="7.5" cy="13" r="0.5" fill="currentColor" stroke="none" />

    {/* Half Coconut */}
    <circle cx="15.5" cy="9.5" r="4.5" fill="currentColor" fillOpacity="0.1" />
    <circle cx="15.5" cy="9.5" r="4.5" />
    {/* Inner white meat */}
    <circle cx="15.5" cy="9.5" r="3.2" strokeWidth="1.5" fill="currentColor" fillOpacity="0.25" />
    {/* Liquid highlight */}
    <path d="M14 9a1.5 1.5 0 0 0 3 0" strokeWidth="1" opacity="0.6" />
  </svg>
);

interface StatsPanelProps {
  totalTrees: number;
  totalCoconuts: number;
  healthStatus: string;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ totalTrees, totalCoconuts, healthStatus }) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Mount bounce-in animation using GSAP for the stats cards
    if (panelRef.current) {
      gsap.fromTo(
        panelRef.current.children,
        { opacity: 0, y: 15, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.1, ease: 'back.out(1.2)' }
      );
    }
  }, []); // Run only on mount

  // Map health statuses to styling classes
  const getHealthStyle = (status: string) => {
    const statLower = (status || '').toLowerCase();
    if (statLower === 'healthy') {
      return {
        text: 'text-emerald-600 dark:text-emerald-400 font-bold',
        bg: 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-500/30 shadow-emerald-950/20',
        glow: 'shadow-[0_0_15px_rgba(52,211,153,0.15)]',
      };
    } else if (statLower === 'intermediate' || statLower === 'warning') {
      return {
        text: 'text-amber-600 dark:text-amber-400 font-bold',
        bg: 'bg-amber-50 dark:bg-amber-950/25 border-amber-200 dark:border-amber-500/30 shadow-amber-950/20',
        glow: 'shadow-[0_0_15px_rgba(251,191,36,0.15)]',
      };
    } else if (statLower === 'unhealthy' || statLower === 'critical') {
      return {
        text: 'text-rose-600 dark:text-rose-400 font-bold',
        bg: 'bg-rose-50 dark:bg-rose-950/25 border-rose-200 dark:border-rose-500/30 shadow-rose-950/20',
        glow: 'shadow-[0_0_15px_rgba(251,113,133,0.15)]',
      };
    }
    // Default slate style for "Awaiting Data"
    return {
      text: 'text-slate-600 dark:text-slate-400 font-semibold',
      bg: 'bg-slate-50 dark:bg-slate-900/20 border-slate-200 dark:border-slate-800 shadow-slate-900/20',
      glow: 'shadow-none',
    };
  };

  const healthStyle = getHealthStyle(healthStatus);

  const isUnknown = !healthStatus || healthStatus === 'Unknown' || healthStatus === 'N/A';

  return (
    <div ref={panelRef} className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {/* Total Trees Card */}
      <div className="bg-white dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-cyan-500/30 transition-all duration-300 transform hover:scale-[1.02] shadow-lg flex items-center justify-between group">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
            Trees Processed
          </span>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight transition-all">
            {totalTrees}
          </div>
        </div>
        <div className="p-3 bg-cyan-100/60 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-500/20 rounded-xl text-cyan-600 dark:text-cyan-400 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all duration-300">
          <Palmtree className="h-6 w-6" />
        </div>
      </div>

      {/* Total Coconuts Card */}
      <div className="bg-white dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-sky-500/30 transition-all duration-300 transform hover:scale-[1.02] shadow-lg flex items-center justify-between group">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
            Coconuts Tracked
          </span>
          <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight transition-all">
            {totalCoconuts}
          </div>
        </div>
        <div className="p-3 bg-sky-100/60 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-500/20 rounded-xl text-sky-600 dark:text-sky-400 group-hover:bg-sky-500 group-hover:text-slate-950 transition-all duration-300">
          <CoconutIcon className="h-6 w-6" />
        </div>
      </div>

      {/* Orchard Health Card */}
      <div
        className={`bg-white dark:bg-slate-900/40 p-5 rounded-2xl border transition-all duration-300 transform hover:scale-[1.02] shadow-lg flex items-center justify-between ${healthStyle.bg} ${healthStyle.glow}`}
      >
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
            Orchard Health
          </span>
          <div className={`text-2xl font-extrabold tracking-tight uppercase ${healthStyle.text}`}>
            {isUnknown ? 'Awaiting Data' : healthStatus}
          </div>
        </div>
        <div className={`p-3 rounded-xl border border-current text-current`}>
          <HeartPulse className="h-6 w-6 animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;
