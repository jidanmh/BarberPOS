/**
 * API Service for BarberPOS Frontend
 */

const API_BASE = import.meta.env.VITE_API_BASE || '';

export const formatIDR = (val) => {
  if (val === undefined || val === null || isNaN(val)) return 'Rp 0';
  return 'Rp ' + Math.round(val).toLocaleString('id-ID');
};

export const fetchTransactions = async (orderBy = 'date DESC') => {
  const res = await fetch(`${API_BASE}/api/transactions?order_by=${encodeURIComponent(orderBy)}`);
  if (!res.ok) throw new Error('Gagal mengambil data transaksi');
  return res.json();
};

export const createTransaction = async (data) => {
  const res = await fetch(`${API_BASE}/api/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.detail || 'Gagal menyimpan transaksi');
  return json;
};

export const deleteTransaction = async (id) => {
  const res = await fetch(`${API_BASE}/api/transactions/${id}`, { method: 'DELETE' });
  const json = await res.json();
  if (!res.ok) throw new Error(json.detail || 'Gagal menghapus transaksi');
  return json;
};

export const fetchKPIs = async () => {
  const res = await fetch(`${API_BASE}/api/analytics/kpis`);
  if (!res.ok) throw new Error('Gagal mengambil KPI');
  return res.json();
};

export const fetchTrendData = async () => {
  const res = await fetch(`${API_BASE}/api/analytics/trend`);
  if (!res.ok) throw new Error('Gagal mengambil data tren');
  return res.json();
};

export const fetchScatterData = async () => {
  const res = await fetch(`${API_BASE}/api/analytics/scatter`);
  if (!res.ok) throw new Error('Gagal mengambil data scatter');
  return res.json();
};

export const predictRevenue = async (customers) => {
  const res = await fetch(`${API_BASE}/api/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customers }),
  });
  if (!res.ok) throw new Error('Gagal melakukan prediksi');
  return res.json();
};

export const fetchAIAnalyst = async () => {
  const res = await fetch(`${API_BASE}/api/analytics/ai-analyst`);
  if (!res.ok) throw new Error('Gagal mengambil insight AI Analyst');
  return res.json();
};

export const resetSeedData = async () => {
  const res = await fetch(`${API_BASE}/api/reset-seed`, { method: 'POST' });
  if (!res.ok) throw new Error('Gagal reset seed data');
  return res.json();
};
