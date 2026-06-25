import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import Sidebar from '../components/Sidebar';
import StatsPanel from '../components/StatsPanel';
import LeafletMap from '../components/LeafletMap';
import ImageUploader from '../components/ImageUploader';
import { ShieldAlert, Cpu, CheckCircle2, PlayCircle, Sun, Moon, RefreshCw } from 'lucide-react';

const Dashboard: React.FC = () => {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('coco-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('coco-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Telemetry metric states
  const [status, setStatus] = useState<string>('Idle');
  const [totalTrees, setTotalTrees] = useState<number>(0);
  const [totalCoconuts, setTotalCoconuts] = useState<number>(0);
  const [healthStatus, setHealthStatus] = useState<string>('N/A');
  const [trees, setTrees] = useState<any[]>([]);
  


  // Telemetry page loading states
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Helper to parse status API responses
  const handleStatusUpdate = (statusData: any) => {
    if (statusData) {
      setStatus(statusData.status || 'Idle');
      setTotalTrees(statusData.total_trees || 0);
      setTotalCoconuts(statusData.total_coconuts || 0);
      setHealthStatus(statusData.health_status || 'N/A');
      setTrees(statusData.tree_locations || []);
    }
  };

  // Status fetch on load
  const fetchStatus = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    setError(null);

    try {
      const response = await api.get('/coconut/get_status');
      handleStatusUpdate(response.data);
    } catch (err: any) {
      if (err.response && err.response.status === 401) {
        return; // Silent catch - AuthContext interceptor will redirect to login
      }
      console.error('Failed to retrieve status:', err);
      setError(
        'Failed to sync with neural backend. Ensure FastAPI server is listening at https://originalsapling.ruraltech.co.in.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Manual Sync handler
  const handleManualSync = async () => {
    setIsSyncing(true);
    setError(null);
    try {
      const response = await api.get('/coconut/get_status');
      handleStatusUpdate(response.data);
    } catch (err: any) {
      console.error('Manual sync failed:', err);
      setError(
        'Failed to sync with neural backend. Ensure FastAPI server is listening at https://originalsapling.ruraltech.co.in.'
      );
    } finally {
      // Small visual spin delay for premium feedback feel
      setTimeout(() => {
        setIsSyncing(false);
      }, 600);
    }
  };

  // Background silent polling helper
  const pollStatus = async () => {
    try {
      const response = await api.get('/coconut/get_status');
      handleStatusUpdate(response.data);
    } catch (err: any) {
      if (err.response && err.response.status === 401) {
        return;
      }
      console.error('Failed to poll status:', err);
    }
  };

  // 3-Second Background Polling Loop: active when status is 'Processing'
  useEffect(() => {
    let intervalId: any = null;

    if (status === 'Processing') {
      // Immediate poll
      pollStatus();

      // Poll every 3000ms
      intervalId = setInterval(() => {
        pollStatus();
      }, 3000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [status]);

  // Initial fetch on mount
  useEffect(() => {
    fetchStatus(true);
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617]">
        <div className="text-center space-y-4">
          <div className="relative h-16 w-16 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20"></div>
            <div className="absolute inset-0 rounded-full border-t-4 border-cyan-400 animate-spin"></div>
          </div>
          <p className="text-slate-400 text-xs font-semibold tracking-widest uppercase animate-pulse">
            Accessing Neural telemetry...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-[#020617] dark:text-slate-100 flex overflow-hidden">
      {/* Side-Navigation panel */}
      <Sidebar />

      {/* Main Workspace */}
      <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
        {/* Workspace Title & Sync Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800/60">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-slate-800 via-slate-900 to-slate-950 dark:from-slate-100 dark:via-white dark:to-slate-200 bg-clip-text text-transparent">
              Telemetry Command Center
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Real-time coconut orchard health monitoring via autonomous AI drones
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Manual Sync Button */}
            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 dark:bg-slate-900/40 dark:hover:bg-slate-800/60 dark:border-slate-800 dark:text-slate-400 rounded-xl transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 shadow-md disabled:opacity-60 text-xs font-semibold px-3 py-2"
              title="Synchronize metrics and map markers"
            >
              <RefreshCw className={`h-4 w-4 text-cyan-600 dark:text-cyan-400 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 dark:bg-slate-900/40 dark:hover:bg-slate-800/60 dark:border-slate-800 dark:text-slate-400 rounded-xl transition-all duration-300 active:scale-95 flex items-center justify-center shadow-md"
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-500" />
              )}
            </button>

            {/* Telemetry Status Badge */}
            <div className={`flex items-center gap-2 text-[10px] font-mono border px-3 py-1.5 rounded-xl transition-all duration-300 ${
              status === 'Processing'
                ? 'bg-cyan-50 border-cyan-200 text-cyan-600 shadow-[0_0_8px_rgba(6,182,212,0.1)] animate-pulse dark:bg-cyan-950/40 dark:border-cyan-500/30 dark:text-cyan-400 dark:shadow-[0_0_8px_rgba(6,182,212,0.15)]'
                : status === 'Completed'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600 shadow-[0_0_8px_rgba(52,211,153,0.1)] dark:bg-emerald-950/40 dark:border-emerald-500/30 dark:text-emerald-400 dark:shadow-[0_0_8px_rgba(52,211,153,0.15)]'
                : 'bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-900/40 dark:border-slate-800 dark:text-slate-400'
            }`}>
              {status === 'Processing' ? (
                <>
                  <Cpu className="h-3.5 w-3.5 animate-spin text-cyan-500 dark:text-cyan-400" />
                  <span>Neural Net Active...</span>
                </>
              ) : status === 'Completed' ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                  <span>Analysis Completed</span>
                </>
              ) : (
                <>
                  <PlayCircle className="h-3.5 w-3.5 text-slate-500" />
                  <span>System Idle</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Neural backend connection failure notice */}
        {error && (
          <div className="flex items-start gap-3 bg-rose-950/20 border border-rose-500/30 text-rose-300 p-4 rounded-2xl text-xs leading-relaxed shadow-lg">
            <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold uppercase tracking-wider block mb-1">Link Sync Error</span>
              <p className="text-slate-400 font-medium">{error}</p>
              <button
                onClick={() => fetchStatus(false)}
                className="mt-2 text-cyan-400 underline font-bold"
              >
                Attempt Reconnect
              </button>
            </div>
          </div>
        )}

        {/* Telemetry Metrics cards */}
        <StatsPanel
          totalTrees={totalTrees}
          totalCoconuts={totalCoconuts}
          healthStatus={healthStatus}
        />

        {/* Dashboard Grid Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Map & Processing trigger */}
          <div className="xl:col-span-2 space-y-6">
            {/* Interactive satellite map */}
            <LeafletMap trees={trees} />
          </div>

          {/* Batch Image Uploader panel */}
          <div className="xl:col-span-1">
            <ImageUploader onUploadSuccess={() => fetchStatus(false)} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
