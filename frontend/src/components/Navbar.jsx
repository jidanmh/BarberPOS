import React from 'react';
import { RefreshCw, Download } from 'lucide-react';

export default function Navbar({ activeTab, onRefresh, loading }) {
  const titles = {
    dashboard: { title: 'Dashboard Analytics', desc: 'Real-time revenue realization vs ML regression performance' },
    input: { title: 'Input Transaksi POS', desc: 'Pencatatan data kasir harian dengan proteksi duplikasi tanggal' },
    simulator: { title: 'Simulator Prediksi & Capster', desc: 'Simulasi pendapatan interaktif & rekomendasi alokasi capster harian' },
    analyst: { title: 'AI Business Analyst', desc: 'Insight otomatis performa bisnis barbershop & unit economics' },
  };

  const API_BASE = import.meta.env.VITE_API_BASE || '';

  return (
    <header className="px-8 py-5 border-b border-navy-800 bg-[#090E1C]/80 backdrop-blur sticky top-0 z-20 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">{titles[activeTab]?.title}</h2>
        <p className="text-xs text-slate-400 mt-0.5">{titles[activeTab]?.desc}</p>
      </div>

      <div className="flex items-center space-x-3">
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 text-xs font-semibold text-slate-300 border border-navy-700 transition"
          title="Refresh Data"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Memuat...' : 'Refresh'}</span>
        </button>

        <a
          href={`${API_BASE}/api/export/csv`}
          download="barberpos_transactions.csv"
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 text-xs font-semibold border border-cyan-500/40 transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </a>
      </div>
    </header>
  );
}
