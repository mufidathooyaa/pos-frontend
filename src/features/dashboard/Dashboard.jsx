import React from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, CircleDollarSign, ClipboardCheck, Clock3, History, Package, ReceiptText } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "../../components/ui/PageHeader";
import { Kpi } from "../../components/ui/Kpi";
import { Status } from "../../components/ui/Status";
import { AUDITS, PRODUCTS, SALES_TREND, formatIDR } from "../../mockData";

export function Dashboard() {
  const navigate = useNavigate();
  return <>
    <PageHeader title="Dashboard" subtitle="Ringkasan operasional hari ini" actions={<button className="btn-primary" onClick={() => navigate("/audit-log")}><ClipboardCheck size={16} /> Setujui Aksi Tertunda (7)</button>} />
    <div className="grid grid-cols-4 gap-3">
      <Kpi icon={CircleDollarSign} label="Penjualan Hari Ini" value="Rp 4.250.000" note="↑ 12,5% dari kemarin" tone="orange" />
      <Kpi icon={ReceiptText} label="Transaksi" value="128" note="Rata-rata Rp 33.203" tone="blue" />
      <Kpi icon={AlertTriangle} label="Stok Rendah" value="12" note="3 produk hampir habis" tone="amber" />
      <Kpi icon={Clock3} label="Shift Aktif" value="3" note="2 kasir • 1 operator" tone="emerald" />
    </div>
    <div className="mt-3 grid grid-cols-12 gap-3">
      <div className="card col-span-8 p-4">
        <div className="flex items-center justify-between"><div><h3 className="text-sm font-bold">Tren Penjualan 7 Hari</h3><p className="mt-1 text-xs text-slate-500">Total penjualan kotor per hari</p></div><span className="badge bg-emerald-50 text-emerald-700">+8,4%</span></div>
        <div className="mt-3 h-52"><ResponsiveContainer width="100%" height="100%"><AreaChart data={SALES_TREND}><defs><linearGradient id="sales" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#F97316" stopOpacity={0.25}/><stop offset="95%" stopColor="#F97316" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" /><XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis hide /><Tooltip formatter={(v) => formatIDR(v)} /><Area type="monotone" dataKey="sales" stroke="#F97316" strokeWidth={2} fill="url(#sales)" /></AreaChart></ResponsiveContainer></div>
      </div>
      <div className="card col-span-4 p-4"><h3 className="text-sm font-bold">Produk Terlaris</h3><p className="mt-1 text-xs text-slate-500">Berdasarkan jumlah terjual</p><div className="mt-4 space-y-4">{[["Kopi Susu Gula Aren", 76, 92], ["Nasi Ayam Sambal Matah", 54, 70], ["Americano", 48, 61], ["French Fries", 36, 48]].map(([name, sold, w]) => <div key={name}><div className="mb-1.5 flex justify-between text-xs"><span className="font-medium">{name}</span><span className="text-slate-500">{sold}</span></div><div className="h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-orange" style={{ width: `${w}%` }} /></div></div>)}</div></div>
      <div className="card col-span-7 p-4"><div className="flex items-center justify-between"><h3 className="text-sm font-bold">Aktivitas Sensitif Terbaru</h3><button className="text-xs font-semibold text-orange" onClick={() => navigate("/audit-log")}>Lihat semua</button></div><div className="mt-2">{AUDITS.slice(0, 3).map((a) => <div key={a.id} className="flex items-center gap-3 border-b py-2.5 last:border-0"><span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-600"><History size={15}/></span><div className="min-w-0 flex-1"><div className="text-xs font-semibold">{a.action}</div><div className="truncate text-[11px] text-slate-500">{a.actor} • {a.detail}</div></div><Status value={a.status}/><span className="text-[11px] text-slate-400">{a.time}</span></div>)}</div></div>
      <div className="card col-span-5 p-4"><h3 className="text-sm font-bold">Peringatan Stok</h3><div className="mt-2">{PRODUCTS.filter(p => p.stock <= 12).map(p => <div key={p.id} className="flex items-center gap-3 border-b py-2.5 last:border-0"><span className={`grid h-8 w-8 place-items-center rounded-lg ${p.color}`}><Package size={15}/></span><div className="flex-1"><div className="text-xs font-semibold">{p.name}</div><div className="text-[11px] text-slate-500">{p.sku}</div></div><span className="text-xs font-bold text-amber-600">{p.stock} {p.unit}</span></div>)}</div></div>
    </div>
  </>;
}
