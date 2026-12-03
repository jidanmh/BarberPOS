import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { formatIDR } from '../api';

export default function RevenueChart({ trendData }) {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !trendData || trendData.length === 0) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const labels = trendData.map((d) => d.date.slice(5)); // '10-01'
    const actuals = trendData.map((d) => d.actual_revenue);
    const predicteds = trendData.map((d) => d.predicted_revenue);

    const ctx = canvasRef.current.getContext('2d');
    chartInstanceRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Realisasi (Y)',
            data: actuals,
            borderColor: '#06B6D4',
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            borderWidth: 2.5,
            tension: 0.3,
            fill: true,
            pointBackgroundColor: '#06B6D4',
            pointRadius: 3,
            pointHoverRadius: 6,
          },
          {
            label: 'Prediksi Model (Ŷ)',
            data: predicteds,
            borderColor: '#8B5CF6',
            borderWidth: 2,
            borderDash: [5, 5],
            tension: 0.2,
            pointBackgroundColor: '#8B5CF6',
            pointRadius: 2,
            pointHoverRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0F172A',
            titleColor: '#E2E8F0',
            bodyColor: '#94A3B8',
            borderColor: '#334155',
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: function (context) {
                return `${context.dataset.label}: ${formatIDR(context.parsed.y)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#64748B', font: { size: 10 } },
          },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              color: '#64748B',
              font: { size: 10 },
              callback: function (value) {
                return 'Rp ' + value / 1000 + 'k';
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) chartInstanceRef.current.destroy();
    };
  }, [trendData]);

  return (
    <div className="glass-card p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-white text-base">Realisasi Pendapatan vs Prediksi Model</h3>
          <p className="text-xs text-slate-400">Perbandingan harian nilai aktual (Y) vs estimasi formula ML</p>
        </div>
        <div className="flex items-center space-x-3 text-xs">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-cyan-400"></span>
            <span className="text-slate-300">Realisasi (Y)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-violet-400"></span>
            <span className="text-slate-300">Prediksi Model</span>
          </div>
        </div>
      </div>
      <div className="h-72">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
