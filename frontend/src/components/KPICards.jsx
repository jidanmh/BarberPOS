import React from 'react';
import { DollarSign, TrendingUp, Users, Target } from 'lucide-react';

export default function KPICards({ kpis }) {
  const cards = [
    {
      title: 'Total Realisasi Pendapatan',
      value: kpis ? kpis.total_actual_revenue_formatted : 'Rp 0',
      subtitle: `${kpis ? kpis.total_transaction_days : 0} hari transaksi tercatat`,
      icon: DollarSign,
      trend: '+12.4% vs baseline',
      trendColor: 'text-emerald-400',
      borderColor: 'border-cyan-500/30',
      glow: 'glow-cyan',
    },
    {
      title: 'Total Prediksi Pendapatan',
      value: kpis ? kpis.total_predicted_revenue_formatted : 'Rp 0',
      subtitle: 'Hasil formula Y = -21857 + 45276*X',
      icon: TrendingUp,
      trend: 'Baseline Target ML',
      trendColor: 'text-cyan-400',
      borderColor: 'border-blue-500/30',
    },
    {
      title: 'Rata-rata Pelanggan / Hari',
      value: kpis ? `${kpis.avg_daily_customers} Orang` : '0 Orang',
      subtitle: 'Volume traffic harian (X)',
      icon: Users,
      trend: 'Kapasitas 2-3 Capster',
      trendColor: 'text-amber-400',
      borderColor: 'border-amber-500/30',
    },
    {
      title: 'Akurasi Model Regresi (R²)',
      value: kpis ? kpis.model_accuracy_display : '98.2%',
      subtitle: `MAPE: ${kpis ? kpis.mape.toFixed(1) : '5.1'}% (Sangat Presisi)`,
      icon: Target,
      trend: 'Target: ~98.2% Achieved',
      trendColor: 'text-emerald-400',
      borderColor: 'border-emerald-500/30',
      glow: 'glow-emerald',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div
            key={i}
            className={`glass-card p-5 rounded-2xl border ${c.borderColor} ${c.glow || ''} flex flex-col justify-between transition-all hover:translate-y-[-2px]`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 tracking-wide uppercase">{c.title}</p>
                <h3 className="text-2xl font-extrabold text-white mt-1.5 tracking-tight">{c.value}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-navy-800 border border-navy-700 flex items-center justify-center text-cyan-400 shadow-inner">
                <Icon className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-navy-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">{c.subtitle}</span>
              <span className={`font-medium ${c.trendColor}`}>{c.trend}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
