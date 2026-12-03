import React from 'react';
import { LayoutDashboard, Receipt, Sparkles, BrainCircuit, Scissors } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard Analytics', icon: LayoutDashboard, sub: 'Overview & Metrik' },
    { id: 'input', label: 'Input Transaksi', icon: Receipt, sub: 'POS Harian & CRUD' },
    { id: 'simulator', label: 'Simulator Prediksi', icon: Sparkles, sub: 'Alokasi Capster ML' },
    { id: 'analyst', label: 'AI Analyst', icon: BrainCircuit, sub: 'Business Intelligence' },
  ];

  return (
    <aside className="w-72 bg-[#0A0F1E] border-r border-navy-800 flex flex-col justify-between shrink-0 select-none">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-navy-800/80 flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-2xl shadow-lg shadow-cyan-500/20">
            💈
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-wide text-white flex items-center gap-2">
              BarberPOS
              <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded font-mono font-medium">PRO</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">Smart POS & ML Revenue</p>
          </div>
        </div>

        {/* Model Formula Banner */}
        <div className="mx-4 mt-5 p-3 rounded-xl bg-navy-850/90 border border-navy-700/70">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Linear Regression</span>
            <span className="text-emerald-400 font-mono text-[10px]">R² ~98.2%</span>
          </div>
          <div className="font-mono text-xs text-cyan-300 font-medium bg-navy-900/90 px-2 py-1.5 rounded border border-navy-800">
            Y = -21857 + (45276 * X)
          </div>
        </div>

        {/* Nav Menu */}
        <nav className="p-4 space-y-1.5 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-300 border border-cyan-500/30 shadow-md shadow-cyan-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-navy-850/60'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <div className="flex-1">
                  <div className="leading-tight">{item.label}</div>
                  <div className="text-[10px] text-slate-500 font-normal">{item.sub}</div>
                </div>
                {isActive && (
                  <span className="w-1.5 h-6 rounded-full bg-cyan-400"></span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Staffing Rule Summary Card */}
      <div className="p-4 m-4 rounded-xl bg-gradient-to-br from-navy-900 to-navy-850 border border-navy-700/60">
        <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
          <Scissors className="w-3.5 h-3.5 text-cyan-400" />
          <span>Smart Capster Rule:</span>
        </div>
        <div className="space-y-1 text-[11px] text-slate-400">
          <div className="flex justify-between items-center bg-navy-950/60 px-2 py-1 rounded">
            <span>X ≤ 15 cust</span>
            <span className="text-emerald-400 font-medium">2 Capsters</span>
          </div>
          <div className="flex justify-between items-center bg-navy-950/60 px-2 py-1 rounded">
            <span>X &gt; 15 cust</span>
            <span className="text-amber-400 font-medium">3-4 Capsters</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
