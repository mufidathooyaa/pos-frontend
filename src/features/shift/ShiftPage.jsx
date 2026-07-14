import React, { useState } from "react";
import { Clock3, ReceiptText, TrendingUp, Wallet } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { Kpi } from "../../components/ui/Kpi";
import { Status } from "../../components/ui/Status";
import { Modal } from "../../components/ui/Modal";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatIDR } from "../../mockData";

export function ShiftPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(() => localStorage.getItem(`shift_${user.id}`) === "open");
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");
  const handleOpen = (e) => { e.preventDefault(); localStorage.setItem(`shift_${user.id}`, "open"); setOpen(true); setModal(null); toast("Shift berhasil dibuka"); };
  const handleClose = (e) => {
    e.preventDefault(); const fd = new FormData(e.currentTarget); const counted = fd.get("counted"); const note = fd.get("note");
    if (!counted) return setError("Kas dihitung wajib diisi.");
    if (Number(counted) !== 1850000 && !note) return setError("Catatan wajib diisi jika terdapat selisih.");
    localStorage.setItem(`shift_${user.id}`, "closed"); setOpen(false); setModal(null); toast("Shift ditutup dan dicatat di audit");
  };
  return <>
    <PageHeader title="Shift" subtitle={user.role === "Admin" ? "Pantau seluruh shift outlet" : "Kelola shift kasir Anda"} actions={<button className={open ? "btn-danger" : "btn-primary"} onClick={() => { setError(""); setModal(open ? "close" : "open"); }}>{open ? "Tutup Shift" : "Buka Shift"}</button>} />
    <div className="grid grid-cols-4 gap-3"><Kpi icon={Clock3} label="Status Shift Saya" value={open ? "Aktif" : "Belum Dibuka"} note={open ? "Dibuka hari ini, 08:02" : "Buka shift untuk mulai transaksi"} tone={open ? "emerald" : "amber"}/><Kpi icon={Wallet} label="Kas Awal" value={open ? "Rp 500.000" : "—"} note="Modal tunai awal" tone="blue"/><Kpi icon={TrendingUp} label="Kas Diharapkan" value={open ? "Rp 1.850.000" : "—"} note="Berdasarkan transaksi tunai" tone="orange"/><Kpi icon={ReceiptText} label="Transaksi Shift" value={open ? "46" : "0"} note="Total Rp 1.925.000" tone="blue"/></div>
    <div className="card mt-3 overflow-hidden"><div className="p-4"><h3 className="text-sm font-bold">{user.role === "Admin" ? "Shift Hari Ini" : "Riwayat Shift Saya"}</h3></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">Kasir</th><th>Waktu</th><th>Kas Awal</th><th>Kas Diharapkan</th><th>Kas Dihitung</th><th>Selisih</th><th>Status</th></tr></thead><tbody>{[["Raka Saputra","08:02 – Sekarang",500000,1850000,"—","—","Aktif"],["Nisa Rahma","07:58 – 13:05",500000,2125000,2110000,"-Rp 15.000","Menunggu"],["Bayu Aji","08:10 – Sekarang",400000,1640000,"—","—","Aktif"]].filter(row => user.role === "Admin" || row[0] === user.name).map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j} className="table-cell">{j === 6 ? <Status value={c}/> : typeof c === "number" ? formatIDR(c) : c}</td>)}</tr>)}</tbody></table></div>
    <Modal open={modal === "open"} title="Buka Shift" onClose={() => setModal(null)}><form onSubmit={handleOpen}><div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-700">Pastikan kas awal sesuai dengan uang tunai di laci kasir.</div><div className="mt-4"><label className="label">Kas awal</label><input name="cash" type="number" required defaultValue="500000" className="input"/></div><div className="mt-5 flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={()=>setModal(null)}>Batal</button><button className="btn-primary">Buka Shift</button></div></form></Modal>
    <Modal open={modal === "close"} title="Tutup Shift" onClose={() => setModal(null)}><form onSubmit={handleClose}><div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs"><div><span className="text-slate-500">Kas diharapkan</span><div className="mt-1 font-bold">{formatIDR(1850000)}</div></div><div><span className="text-slate-500">Transaksi</span><div className="mt-1 font-bold">46 transaksi</div></div></div><div className="mt-4"><label className="label">Kas dihitung</label><input name="counted" type="number" className="input" onChange={()=>setError("")}/></div><div className="mt-4"><label className="label">Catatan selisih</label><textarea name="note" rows="3" className="input h-auto py-2" placeholder="Wajib jika terdapat selisih..."/></div>{error&&<p className="mt-3 text-xs font-semibold text-red-500">{error}</p>}<div className="mt-5 flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={()=>setModal(null)}>Batal</button><button className="btn-danger">Tutup Shift</button></div></form></Modal>
  </>;
}
