import React, { useState } from "react";
import { Activity, Check, CheckCircle2, Download, Eye, FileClock, Search, X, XCircle } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { Kpi } from "../../components/ui/Kpi";
import { Status } from "../../components/ui/Status";
import { Drawer } from "../../components/ui/Drawer";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../context/ToastContext";
import { AUDITS } from "../../mockData";

export function AuditLogPage() {
  const toast=useToast();
  const [audits,setAudits]=useState(AUDITS);
  const [selected,setSelected]=useState(null);
  const [reject,setReject]=useState(false);
  const [reason,setReason]=useState("");
  const decide=(status)=>{setAudits(audits.map(a=>a.id===selected.id?{...a,status}:a));setSelected(null);setReject(false);setReason("");toast(`Aksi ${status.toLowerCase()} dan dicatat di audit`)};
  return <><PageHeader title="Audit Log" subtitle="Pantau dan putuskan aktivitas sensitif" actions={<button className="btn-secondary"><Download size={15}/>Ekspor Log</button>}/>
    <div className="grid grid-cols-4 gap-3"><Kpi icon={FileClock} label="Menunggu Approval" value="7" note="Perlu keputusan Admin" tone="amber"/><Kpi icon={CheckCircle2} label="Disetujui Hari Ini" value="14" note="Dari 4 jenis aksi" tone="emerald"/><Kpi icon={XCircle} label="Ditolak Hari Ini" value="3" note="Alasan tercatat" tone="orange"/><Kpi icon={Activity} label="Total Aktivitas" value="86" note="Hari ini" tone="blue"/></div>
    <div className="card mt-3 overflow-hidden"><div className="flex items-center gap-2 p-4"><div className="relative max-w-sm flex-1"><Search size={14} className="absolute left-3 top-2.5 text-slate-400"/><input className="input pl-8" placeholder="Cari ID, aksi, atau pengguna..."/></div><select className="input w-44"><option>Semua aksi</option><option>Refund</option><option>Penyesuaian stok</option><option>Selisih shift</option></select></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">ID</th><th>Aksi Sensitif</th><th>Pelaku</th><th>Detail</th><th>Waktu</th><th>Status</th><th className="pr-4 text-right">Keputusan</th></tr></thead><tbody>{audits.map(a=><tr key={a.id}><td className="table-cell font-semibold">{a.id}</td><td className="table-cell">{a.action}</td><td className="table-cell">{a.actor}</td><td className="table-cell">{a.detail}</td><td className="table-cell">{a.time}</td><td className="table-cell"><Status value={a.status}/></td><td className="table-cell text-right">{a.status==="Menunggu"?<button className="btn-primary h-8 px-2" onClick={()=>setSelected(a)}>Review</button>:<button className="btn-secondary h-8 px-2" onClick={()=>setSelected(a)}><Eye size={14}/>Detail</button>}</td></tr>)}</tbody></table></div>
    <Drawer open={!!selected} title="Review Approval" onClose={()=>setSelected(null)}>{selected&&<><div className="rounded-lg bg-slate-50 p-4"><div className="flex justify-between"><span className="text-xs font-bold">{selected.id}</span><Status value={selected.status}/></div><h3 className="mt-4 text-base font-bold">{selected.action}</h3><p className="mt-1 text-xs text-slate-500">{selected.detail}</p></div><div className="mt-5 space-y-4 text-xs"><div><span className="text-slate-500">Diajukan oleh</span><div className="mt-1 font-semibold">{selected.actor}</div></div><div><span className="text-slate-500">Waktu</span><div className="mt-1 font-semibold">9 Juli 2026, {selected.time} WIB</div></div><div><span className="text-slate-500">Catatan pengaju</span><div className="mt-1 rounded-lg border p-3 leading-5">Data telah diperiksa sesuai kondisi operasional dan bukti terlampir.</div></div></div>{selected.status==="Menunggu"&&<div className="mt-6 grid grid-cols-2 gap-2"><button className="btn-danger" onClick={()=>setReject(true)}><X size={15}/>Tolak</button><button className="btn-primary bg-emerald-600 hover:bg-emerald-700" onClick={()=>decide("Disetujui")}><Check size={15}/>Setujui</button></div>}</>}</Drawer>
    <Modal open={reject} title="Tolak Approval" onClose={()=>setReject(false)}><p className="text-xs text-slate-500">Alasan penolakan wajib diisi dan akan terlihat oleh pengaju.</p><div className="mt-4"><label className="label">Alasan penolakan *</label><textarea rows="3" className="input h-auto py-2" value={reason} onChange={e=>setReason(e.target.value)} placeholder="Masukkan alasan yang jelas..."/></div><div className="mt-5 flex justify-end gap-2"><button className="btn-secondary" onClick={()=>setReject(false)}>Batal</button><button className="btn-danger" onClick={()=>reason.trim()?decide("Ditolak"):toast("Alasan penolakan wajib diisi","danger")}>Tolak Approval</button></div></Modal>
  </>;
}
