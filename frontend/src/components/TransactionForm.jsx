import React, { useState, useMemo } from 'react';
import { Save, Calendar, Users, DollarSign, FileText } from 'lucide-react';
import { formatIDR, createTransaction } from '../api';

export default function TransactionForm({ onReload, showToast }) {
  const today = new Date().toISOString().slice(0, 10);
  const [formData, setFormData] = useState({
    date: today,
    customers: 15,
    actual_revenue: 650000,
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Live ML prediction: Y = -21857 + (45276 * X)
  const predictedRevenue = useMemo(() => {
    if (!formData.customers || formData.customers <= 0) return 0;
    return Math.round(-21857 + 45276 * Number(formData.customers));
  }, [formData.customers]);

  const variance = useMemo(() => {
    const actual = Number(formData.actual_revenue) || 0;
    return actual - predictedRevenue;
  }, [formData.actual_revenue, predictedRevenue]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createTransaction({
        date: formData.date,
        customers: Number(formData.customers),
        actual_revenue: Number(formData.actual_revenue),
        notes: formData.notes,
      });

      showToast(`Transaksi ${formData.date} sukses disimpan ke database!`);
      onReload();
      setFormData((prev) => ({
        ...prev,
        customers: 15,
        actual_revenue: 650000,
        notes: '',
      }));
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan transaksi.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Input Form */}
      <div className="lg:col-span-7 glass-card p-6 md:p-8 rounded-2xl">
        <div className="mb-6 pb-4 border-b border-navy-800">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Save className="w-5 h-5 text-cyan-400" /> Formulir Transaksi Kasir Harian
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Input data realisasi harian untuk update otomatis database SQLite dan kalibrasi metrik akurasi.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Date Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>Tanggal Transaksi (YYYY-MM-DD)</span>
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full bg-navy-950 border border-navy-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 font-mono"
            />
            <p className="text-[11px] text-slate-500 mt-1.5">
              Proteksi duplikasi aktif: Sistem akan menolak tanggal yang sudah tercatat di database.
            </p>
          </div>

          {/* Customer Count (X) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                <span>Total Pelanggan Harian (X)</span>
              </label>
              <span className="text-xs text-cyan-400 font-mono">
                Model: Y = -21857 + (45276 * {formData.customers || 0})
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, customers: Math.max(1, prev.customers - 1) }))}
                className="w-12 h-11 rounded-xl bg-navy-800 hover:bg-navy-700 text-lg font-bold text-slate-300 border border-navy-700 flex items-center justify-center"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max="100"
                required
                value={formData.customers}
                onChange={(e) => setFormData({ ...formData, customers: parseInt(e.target.value) || 0 })}
                className="flex-1 bg-navy-950 border border-navy-700 rounded-xl px-4 py-3 text-base font-bold text-center text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, customers: prev.customers + 1 }))}
                className="w-12 h-11 rounded-xl bg-navy-800 hover:bg-navy-700 text-lg font-bold text-slate-300 border border-navy-700 flex items-center justify-center"
              >
                +
              </button>
            </div>
          </div>

          {/* Actual Revenue (Y) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
              <span>Total Realisasi Omset Harian (Y) dalam Rupiah (IDR)</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-sm font-semibold text-slate-500">Rp</span>
              <input
                type="number"
                min="0"
                step="1000"
                required
                value={formData.actual_revenue}
                onChange={(e) => setFormData({ ...formData, actual_revenue: parseFloat(e.target.value) || 0 })}
                className="w-full bg-navy-950 border border-navy-700 rounded-xl pl-12 pr-4 py-3 text-base font-bold text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>
            <p className="text-xs text-slate-400 mt-1.5 font-mono">
              Display: {formatIDR(formData.actual_revenue)}
            </p>
          </div>

          {/* Operational Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>Catatan Operasional (Opsional)</span>
            </label>
            <input
              type="text"
              placeholder="Contoh: Promo akhir pekan, ramai pomade, hujan sore..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-navy-950 border border-navy-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-600/30 transition flex items-center justify-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? 'Menyimpan ke SQLite...' : 'Simpan Data Transaksi POS'}</span>
          </button>
        </form>
      </div>

      {/* Live ML Evaluation Preview */}
      <div className="lg:col-span-5 space-y-6">
        <div className="glass-card p-6 rounded-2xl border border-cyan-500/30">
          <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">
            ⚡ Instant Real-Time Preview
          </div>
          <h4 className="font-bold text-white text-base">Evaluasi Machine Learning Otomatis</h4>
          <p className="text-xs text-slate-400 mt-1">
            Estimasi langsung saat form diisi sebelum data di-submit ke database:
          </p>

          <div className="mt-5 space-y-3.5">
            <div className="bg-navy-950 p-3.5 rounded-xl border border-navy-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Prediksi Model (Ŷ)</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">{formatIDR(predictedRevenue)}</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-navy-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Realisasi Kasir (Y)</span>
              <span className="font-mono font-bold text-white text-sm">{formatIDR(formData.actual_revenue)}</span>
            </div>

            <div className="bg-navy-950 p-3.5 rounded-xl border border-navy-800 flex justify-between items-center">
              <span className="text-xs text-slate-400">Varians Selisih (Y - Ŷ)</span>
              <span
                className={`font-mono font-bold text-sm ${
                  variance >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {variance >= 0 ? '+' : ''}
                {formatIDR(variance)}
              </span>
            </div>
          </div>

          {/* Capster Allocation Preview */}
          <div className="mt-5 p-4 rounded-xl bg-navy-900 border border-navy-800">
            <div className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
              <span>✂️</span> Alokasi Capster untuk {formData.customers || 0} Pelanggan:
            </div>
            <div className="text-sm font-bold mt-2">
              {formData.customers <= 15 ? (
                <span className="text-emerald-400">🟢 Normal Weekday — Recommend 2 Capsters</span>
              ) : (
                <span className="text-amber-400">🟡 Peak Day / Weekend — Recommend 3-4 Capsters</span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              {formData.customers <= 15
                ? 'Beban kerja ideal untuk 2 pemangkas rambut tanpa antrean panjang.'
                : 'Kepadatan tinggi! Wajib minimal 3-4 capster untuk menjaga SLA waktu tunggu.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
