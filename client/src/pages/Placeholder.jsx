import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, Database, Layers, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Placeholder() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setHealth(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-3xl w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-8 space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-indigo-600/20 border border-indigo-500/30 rounded-xl text-indigo-400">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Dayflow HRMS</h1>
              <p className="text-sm text-slate-400">Intelligent HR Operations Platform</p>
            </div>
          </div>
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            Foundation Scaffolding Active
          </span>
        </div>

        {/* Backend Health Check Badge */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
              Express Backend Health Status
            </span>
            {loading && <span className="text-xs text-amber-400">Checking API status...</span>}
            {!loading && !error && (
              <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5" /> Operational
              </span>
            )}
            {!loading && error && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                Disconnected ({error})
              </span>
            )}
          </div>
          {health && (
            <div className="text-xs font-mono text-slate-400 bg-slate-900 p-3 rounded-lg border border-slate-800/80">
              <p><span className="text-slate-500">Endpoint:</span> GET /api/health</p>
              <p><span className="text-slate-500">Status:</span> {health.status}</p>
              <p><span className="text-slate-500">Message:</span> {health.message}</p>
              <p><span className="text-slate-500">Timestamp:</span> {health.timestamp}</p>
            </div>
          )}
        </div>

        {/* Architecture Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/60 space-y-1">
            <div className="flex items-center text-indigo-400 gap-2 text-sm font-semibold">
              <Layers className="w-4 h-4" /> Frontend Stack
            </div>
            <p className="text-xs text-slate-400">React, Vite, Tailwind CSS, React Router, Recharts</p>
          </div>
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/60 space-y-1">
            <div className="flex items-center text-emerald-400 gap-2 text-sm font-semibold">
              <ShieldCheck className="w-4 h-4" /> Backend Stack
            </div>
            <p className="text-xs text-slate-400">Node.js, Express, REST APIs, JWT & RBAC</p>
          </div>
          <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/60 space-y-1">
            <div className="flex items-center text-sky-400 gap-2 text-sm font-semibold">
              <Database className="w-4 h-4" /> Data Layer
            </div>
            <p className="text-xs text-slate-400">PostgreSQL, Prisma ORM (9 Core Entities)</p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 pt-2">
          Dayflow HRMS • Project foundation established • Next phase: Core data schema & authentication
        </p>

      </div>
    </div>
  );
}
