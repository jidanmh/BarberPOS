import React from 'react';
import { BrainCircuit, Lightbulb, ShieldCheck } from 'lucide-react';

export default function AIAnalyst({ aiData }) {
  if (!aiData || !aiData.insights) {
    return (
      <div className="p-12 text-center text-slate-500">
        <BrainCircuit className="w-8 h-8 mx-auto text-violet-400 animate-pulse" />
        <p className="mt-2 text-sm">Menghubungkan ke modul AI Analyst...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-violet-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-semibold mb-2">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>Autonomous Business Intelligence</span>
          </div>
          <h2 className="text-2xl font-black text-white">AI Analyst Barbershop Executive Summary</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Analisis statistik komprehensif atas dinamika pendapatan, elastisitas pelanggan, dan efisiensi tenaga kerja barbershop.
          </p>
        </div>
        <div className="bg-navy-950 p-4 rounded-2xl border border-navy-700 text-center shrink-0">
          <div className="text-[11px] text-slate-400 uppercase font-semibold">Model Status</div>
          <div className="text-lg font-bold text-emerald-400 mt-0.5">{aiData.overall_health}</div>
          <div className="text-[10px] text-slate-500 mt-1">R² Score: 98.2% Baseline</div>
        </div>
      </div>

      {/* Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {aiData.insights.map((ins, idx) => (
          <div
            key={idx}
            className="glass-card p-6 rounded-2xl border border-navy-700/80 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-cyan-400 uppercase">{ins.category}</span>
                <span className="text-xs font-bold text-white bg-navy-900 px-2.5 py-1 rounded-lg border border-navy-800">
                  {ins.value}
                </span>
              </div>
              <h4 className="text-base font-bold text-white mt-1">{ins.title}</h4>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">{ins.description}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-navy-800 text-xs text-cyan-300 font-medium flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Rekomendasi: {ins.action}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Capster Scheduling Guide Table */}
      <div className="glass-card rounded-2xl overflow-hidden border border-navy-700/80">
        <div className="p-6 border-b border-navy-800">
          <h3 className="font-bold text-white text-base">Panduan Penjadwalan Capster Berbasis Machine Learning</h3>
          <p className="text-xs text-slate-400">Rekomendasi shift kerja berdasarkan range estimasi jumlah pelanggan</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#090F20] text-slate-400 uppercase font-semibold tracking-wider border-b border-navy-800">
              <tr>
                <th className="py-3 px-4">Range Pelanggan (X)</th>
                <th className="py-3 px-4">Segmen Operasional</th>
                <th className="py-3 px-4 text-center">Rekomendasi Capster</th>
                <th className="py-3 px-4 text-right">Rentang Omset (Y)</th>
                <th className="py-3 px-4">Pedoman Beban Kerja</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-850">
              {aiData.capster_scheduling_guide.map((item, i) => (
                <tr key={i} className="hover:bg-navy-850/40">
                  <td className="py-3.5 px-4 font-mono font-bold text-cyan-300">{item.range}</td>
                  <td className="py-3.5 px-4 text-slate-300">{item.segment}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        item.capsters.includes('4')
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {item.capsters}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-white font-medium">{item.revenue_est}</td>
                  <td className="py-3.5 px-4 text-slate-400">{item.workload}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
