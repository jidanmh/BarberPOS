import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { formatIDR } from '../api';

export default function ScatterTrendChart({ scatterData }) {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !scatterData) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const points = (scatterData.points || []).map((p) => ({
      x: p.customers,
      y: p.actual_revenue,
      date: p.date,
    }));

    const trendline = (scatterData.trendline || []).map((t) => ({
      x: t.customers,
      y: t.revenue,
    }));

    const ctx = canvasRef.current.getContext('2d');
    chartInstanceRef.current = new Chart(ctx, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: 'Data Aktual Harian',
            data: points,
            backgroundColor: '#10B981',
            borderColor: '#059669',
            pointRadius: 5,
            pointHoverRadius: 8,
          },
          {
            type: 'line',
            label: 'Trendline Y = -21857 + 45276*X',
            data: trendline,
            borderColor: '#F59E0B',
            borderWidth: 2.5,
            fill: false,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            labels: { color: '#94A3B8', font: { size: 11 }, boxWidth: 12 },
          },
          tooltip: {
            backgroundColor: '#0F172A',
            titleColor: '#E2E8F0',
            bodyColor: '#94A3B8',
            borderColor: '#334155',
            borderWidth: 1,
            callbacks: {
              label: function (context) {
                if (context.datasetIndex === 0) {
                  const pt = context.raw;
                  return `[${pt.date}] ${pt.x} Cust → ${formatIDR(pt.y)}`;
                }
                return `Trendline: ${formatIDR(context.parsed.y)}`;
              },
            },
          },
        },
        scales: {
          x: {
            title: { display: true, text: 'Jumlah Pelanggan (X)', color: '#64748B', font: { size: 11 } },
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#64748B' },
          },
          y: {
            title: { display: true, text: 'Pendapatan (Y)', color: '#64748B', font: { size: 11 } },
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: {
              color: '#64748B',
              callback: function (v) {
                return 'Rp ' + v / 1000 + 'k';
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) chartInstanceRef.current.destroy();
    };
  }, [scatterData]);

  return (
    <div className="glass-card p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-white text-base">Volume Pelanggan (X) vs Pendapatan (Y)</h3>
          <p className="text-xs text-slate-400">Scatter plot data historis beserta Regression Trend Line</p>
        </div>
        <div className="text-xs font-mono bg-navy-900 border border-navy-700 text-cyan-300 px-2 py-1 rounded">
          Slope: +Rp 45.276/cust
        </div>
      </div>
      <div className="h-72">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
