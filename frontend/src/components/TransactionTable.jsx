import React, { useState, useMemo } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { deleteTransaction } from '../api';

export default function TransactionTable({ transactions, onReload, showToast }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const filtered = useMemo(() => {
    if (!searchTerm.trim()) return transactions;
    const term = searchTerm.toLowerCase();
    return transactions.filter(
      (t) => t.date.includes(term) || (t.notes && t.notes.toLowerCase().includes(term))
    );
  }, [transactions, searchTerm]);

  const handleDelete = async (id, date) => {
    if (!window.confirm(`Hapus transaksi tanggal ${date} (ID: #${id})?`)) return;
    setDeletingId(id);
    try {
      await deleteTransaction(id);
      showToast(`Transaksi ${date} berhasil dihapus.`);
      onReload();
    } catch (e) {
      showToast(e.message || 'Gagal menghapus', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      {/* Table Search & Filter Bar */}
      <div className="p-4 bg-navy-900/60 border-b border-navy-800 flex items-center justify-between">
        <div className="relative w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari tanggal atau catatan..."
            className="w-full bg-navy-950 border border-navy-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Menampilkan <span className="font-semibold text-white">{filtered.length}</span> transaksi
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#090F20] text-slate-400 uppercase font-semibold tracking-wider border-b border-navy-800">
            <tr>
              <th className="py-3.5 px-4">Tanggal</th>
              <th className="py-3.5 px-4 text-center">Pelanggan (X)</th>
              <th className="py-3.5 px-4 text-right">Realisasi (Y)</th>
              <th className="py-3.5 px-4 text-right">Prediksi Model</th>
              <th className="py-3.5 px-4 text-right">Varians (Selisih)</th>
              <th className="py-3.5 px-4 text-center">Akurasi</th>
              <th className="py-3.5 px-4">Catatan Operasional</th>
              <th className="py-3.5 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy-850">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-8 text-center text-slate-500">
                  Tidak ada transaksi ditemukan.
                </td>
              </tr>
            ) : (
              filtered.map((tx) => {
                const isPositive = tx.error_variance >= 0;
                const accuracyPct = Math.max(0, 100 - tx.error_percentage);
                return (
                  <tr key={tx.id} className="hover:bg-navy-850/50 transition">
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-300">{tx.date}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block font-bold px-2 py-0.5 rounded-full text-[11px] ${
                          tx.customers > 15
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {tx.customers} orang
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-white">
                      {tx.actual_revenue_formatted}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-300 font-mono">
                      {tx.predicted_revenue_formatted}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono">
                      <span className={isPositive ? 'text-emerald-400' : 'text-rose-400'}>
                        {tx.variance_formatted}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-mono text-[11px] text-cyan-300 font-medium">
                        {accuracyPct.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">{tx.notes || '-'}</td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleDelete(tx.id, tx.date)}
                        disabled={deletingId === tx.id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition"
                        title="Hapus Transaksi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
