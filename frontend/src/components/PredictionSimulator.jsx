import React, { useState, useMemo } from 'react';
import { Sparkles, Users, Clock, DollarSign, AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatIDR } from '../api';

export default function PredictionSimulator() {
  const [customerCount, setCustomerCount] = useState(20);

  // Model calculation: Y = -21857 + (45276 * X)
  const predictedRevenue = useMemo(() => {
    if (!customerCount || customerCount <= 0) return 0;
    return Math.round(-21857 + 45276 * Number(customerCount));
  }, [customerCount]);

  // Smart Operational Recommendation (Capster Allocation)
  const capsterInfo = useMemo(() => {
    if (customerCount <= 15) {
      return {
        title: 'Normal Weekday - Recommend 2 Capsters',
        badge: 'NORMAL WEEKDAY',
        capsters: 2,
        badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        cardGlow: 'glow-emerald',
        color: 'emerald',
        icon: CheckCircle2,
        desc: 'Alokasi 2 Capster sangat optimal untuk menangani volume pelanggan ini. Ritme kerja seimbang dengan waktu tunggu pelanggan rata-rata di bawah 15 menit.',
        avgPerCapster: predictedRevenue / 2,
      };
    } else {
      return {
        title: 'Peak Day / Weekend - Recommend 3-4 Capsters',
        badge: 'PEAK DAY / WEEKEND',
        capsters: 3.5,
        badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        cardGlow: 'glow-amber',
        color: 'amber',
        icon: AlertCircle,
        desc: 'Lonjakan antrean pelanggan terdeteksi! Wajib mengerahkan 3 hingga 4 capster agar antrean tidak menumpuk melebihi 25 menit dan menghindari kehilangan pelanggan walk-in.',
        avgPerCapster: predictedRevenue / 3.5,
      };
    }
  }, [customerCount, predictedRevenue]);

  const presets = [
    { label: 'Hari Kerja Santai', count: 9 },
    { label: 'Batas Normal Shift', count: 15 },
    { label: 'Jumat Sore', count: 18 },
    { label: 'Sabtu Malam Ramai', count: 26 },
    { label: 'Minggu Full Booked', count: 32 },
  ];

  const CapsterIcon = capsterInfo.icon;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header Card */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-cyan-500/30 text-center relative overflow-hidden">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Real-Time Prediction Simulator</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          Simulator Pendapatan & Alokasi Capster
        </h2>
        <p className="text-xs md:text-sm text-slate-400 mt-2 max-w-xl mx-auto">
          Geser slider jumlah pelanggan untuk menghitung estimasi pendapatan secara instan berdasarkan model regresi linear dan dapatkan rekomendasi staf capster.
        </p>

        {/* Formula Pill */}
        <div className="mt-5 inline-block bg-navy-950/90 border border-navy-700/80 rounded-2xl px-5 py-2.5 font-mono text-cyan-300 text-sm md:text-base font-bold shadow-lg">
          Y = -21857 + (45276 * X)
        </div>
      </div>

      {/* Interactive Controls & Prediction Result */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left: Slider & Presets */}
        <div className="md:col-span-6 glass-card p-6 md:p-8 rounded-3xl space-y-6">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-slate-200">
              Jumlah Pelanggan Harian (X)
            </label>
            <div className="font-mono text-2xl font-black text-cyan-400 bg-navy-950 px-4 py-1 rounded-xl border border-navy-700">
              {customerCount} <span className="text-xs text-slate-400 font-sans font-medium">Orang</span>
            </div>
          </div>

          {/* Slider */}
          <div className="space-y-2">
            <input
              type="range"
              min="1"
              max="50"
              value={customerCount}
              onChange={(e) => setCustomerCount(Number(e.target.value))}
              className="w-full h-3 bg-navy-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[11px] text-slate-500 font-mono">
              <span>1 Orang</span>
              <span className="text-emerald-400">15 (Threshold)</span>
              <span>50 Orang</span>
            </div>
          </div>

          {/* Scenario Presets */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
              Skenario Operasional Cepat:
            </label>
            <div className="flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  key={p.count}
                  onClick={() => setCustomerCount(p.count)}
                  className={`text-xs px-3 py-1.5 rounded-xl border transition font-medium ${
                    customerCount === p.count
                      ? 'bg-cyan-500 text-navy-950 border-cyan-400 font-bold'
                      : 'bg-navy-900 text-slate-300 border-navy-700 hover:bg-navy-800'
                  }`}
                >
                  {p.label} ({p.count})
                </button>
              ))}
            </div>
          </div>

          {/* Breakdown metrics */}
          <div className="pt-4 border-t border-navy-800 space-y-2.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Estimasi Total Waktu Pangkas (~30 min/cust)</span>
              </span>
              <span className="font-mono text-white font-semibold">
                {((customerCount * 30) / 60).toFixed(1)} Jam Kerja
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span className="flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                <span>Rata-rata Tarif / Pelanggan (Slope)</span>
              </span>
              <span className="font-mono text-cyan-300 font-semibold">Rp 45.276</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Fixed Opening Offset (Intercept)</span>
              <span className="font-mono text-slate-400">- Rp 21.857</span>
            </div>
          </div>
        </div>

        {/* Right: Revenue & Capster Allocation Card */}
        <div className="md:col-span-6 space-y-6">
          {/* Predicted Revenue Display */}
          <div className="glass-card p-6 md:p-8 rounded-3xl border border-cyan-500/40 glow-cyan">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              Hasil Perhitungan Model ML
            </span>
            <p className="text-xs text-slate-400 mt-1">Estimasi Total Pendapatan Harian (Y):</p>
            <h3 className="text-3xl md:text-4xl font-black text-white mt-3 font-mono tracking-tight">
              {formatIDR(predictedRevenue)}
            </h3>
            <div className="mt-4 pt-3 border-t border-navy-800 flex items-center justify-between text-xs text-slate-400">
              <span>Pendapatan per Capster:</span>
              <span className="font-mono font-bold text-emerald-400">
                {formatIDR(capsterInfo.avgPerCapster)}
              </span>
            </div>
          </div>

          {/* Smart Operational Recommendation (Capster Allocation) */}
          <div
            className={`glass-card p-6 md:p-8 rounded-3xl border ${
              capsterInfo.color === 'emerald'
                ? 'border-emerald-500/40 glow-emerald'
                : 'border-amber-500/40 glow-amber'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${capsterInfo.badgeBg}`}>
                {capsterInfo.badge}
              </span>
              <CapsterIcon
                className={`w-6 h-6 ${capsterInfo.color === 'emerald' ? 'text-emerald-400' : 'text-amber-400'}`}
              />
            </div>

            <h4 className="text-xl font-extrabold text-white mt-3">{capsterInfo.title}</h4>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">{capsterInfo.desc}</p>

            <div className="mt-4 pt-4 border-t border-navy-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">Status Alokasi Shift:</span>
              <span className="font-bold text-white">
                {customerCount <= 15 ? 'Shift Normal (2 Orang)' : 'Shift Ekstra Siaga (3-4 Orang)'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
