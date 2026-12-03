import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import KPICards from './components/KPICards';
import RevenueChart from './components/RevenueChart';
import ScatterTrendChart from './components/ScatterTrendChart';
import TransactionTable from './components/TransactionTable';
import TransactionForm from './components/TransactionForm';
import PredictionSimulator from './components/PredictionSimulator';
import AIAnalyst from './components/AIAnalyst';
import {
  fetchTransactions,
  fetchKPIs,
  fetchTrendData,
  fetchScatterData,
  fetchAIAnalyst,
  resetSeedData,
} from './api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [scatterData, setScatterData] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4500);
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [txs, kpi, trend, scatter, ai] = await Promise.all([
        fetchTransactions(),
        fetchKPIs(),
        fetchTrendData(),
        fetchScatterData(),
        fetchAIAnalyst(),
      ]);

      setTransactions(txs);
      setKpis(kpi);
      setTrendData(trend);
      setScatterData(scatter);
      setAiData(ai);
    } catch (err) {
      console.error('API load error:', err);
      showToast('Gagal memuat data dari server backend', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSeed = async () => {
    if (!window.confirm('Reset database ke 25 data historis terkalibrasi (~98.2% R²)?')) return;
    try {
      await resetSeedData();
      showToast('Database berhasil di-reset dengan 25 data terkalibrasi.');
      loadAllData();
    } catch (err) {
      showToast(err.message || 'Gagal reset data', 'error');
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-[#070B14]">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center space-x-3 px-5 py-3.5 rounded-xl border shadow-2xl transition-all duration-300 ${
            toast.type === 'error'
              ? 'bg-rose-950/90 border-rose-600 text-rose-200'
              : 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
          }`}
        >
          <span className="text-xl">{toast.type === 'error' ? '⚠️' : '✅'}</span>
          <span className="text-sm font-medium">{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-2 hover:opacity-75">
            ✕
          </button>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto custom-scrollbar">
        <Navbar activeTab={activeTab} onRefresh={loadAllData} loading={loading} />

        <main className="p-6 md:p-8 space-y-8 flex-1">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <KPICards kpis={kpis} />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <RevenueChart trendData={trendData} />
                <ScatterTrendChart scatterData={scatterData} />
              </div>

              <div className="glass-card rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-navy-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-white text-base">Riwayat Transaksi & Evaluasi Varians</h3>
                    <p className="text-xs text-slate-400">
                      Daftar transaksi harian, perbandingan prediksi, dan margin error
                    </p>
                  </div>
                  <button
                    onClick={handleResetSeed}
                    className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-300 border border-navy-700 transition"
                  >
                    🔄 Reset Data Terkalibrasi
                  </button>
                </div>
                <TransactionTable
                  transactions={transactions}
                  onReload={loadAllData}
                  showToast={showToast}
                />
              </div>
            </div>
          )}

          {activeTab === 'input' && (
            <TransactionForm onReload={loadAllData} showToast={showToast} />
          )}

          {activeTab === 'simulator' && <PredictionSimulator />}

          {activeTab === 'analyst' && <AIAnalyst aiData={aiData} />}
        </main>

        {/* Footer */}
        <footer className="px-8 py-4 border-t border-navy-800 text-xs text-slate-500 flex flex-col md:flex-row items-center justify-between gap-2 bg-[#090E1B]">
          <div className="flex items-center space-x-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>
              BarberPOS Machine Learning Engine • Active Model: <code>Y = -21857 + 45276*X</code> (Target: ~98.2%)
            </span>
          </div>
          <div>© 2026 BarberPOS Enterprise • Modern Dark Navy Barbershop System</div>
        </footer>
      </div>
    </div>
  );
}
