import React, { useState } from "react";
import { Archive, Boxes, Check, Pencil, Plus, Search, ShieldCheck, ShoppingCart } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { Status } from "../../components/ui/Status";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../context/ToastContext";
import { USERS } from "../../mockData";

export function UsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState(USERS);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const save = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = { id: editing?.id || Date.now(), name: fd.get("name"), email: fd.get("email"), role: fd.get("role"), active: true };
    setUsers(editing ? users.map(u => u.id === editing.id ? { ...u, ...data } : u) : [...users, data]);
    setModal(false); setEditing(null); toast(editing ? "Data pengguna diperbarui" : "Pengguna baru ditambahkan");
  };
  return <>
    <PageHeader title="Pengguna & Role" subtitle="Kelola akun dan izin akses sistem" actions={<button className="btn-primary" onClick={() => setModal(true)}><Plus size={16}/> Tambah User</button>} />
    <div className="mb-3 grid grid-cols-3 gap-3">{[
      ["Admin", "Akses penuh, approval, konfigurasi", ShieldCheck, "bg-blue-50 text-blue-600"],
      ["Kasir", "Transaksi kasir dan shift sendiri", ShoppingCart, "bg-orange-50 text-orange"],
      ["Operator Inventaris", "Operasional stok dan pengajuan", Boxes, "bg-emerald-50 text-emerald-600"],
    ].map(([role, desc, Icon, color]) => <div className="card flex items-center gap-3 p-4" key={role}><span className={`grid h-10 w-10 place-items-center rounded-lg ${color}`}><Icon size={18}/></span><div><div className="text-sm font-bold">{role}</div><div className="mt-0.5 text-[11px] text-slate-500">{desc}</div></div></div>)}</div>
    <div className="card overflow-hidden"><div className="flex items-center justify-between p-4"><div><h3 className="text-sm font-bold">Daftar Pengguna</h3><p className="mt-1 text-xs text-slate-500">{users.length} akun terdaftar</p></div><div className="relative w-64"><Search size={14} className="absolute left-3 top-2.5 text-slate-400"/><input className="input pl-8" placeholder="Cari pengguna..."/></div></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">Pengguna</th><th>Role</th><th>Status</th><th>Terakhir aktif</th><th className="pr-4 text-right">Aksi</th></tr></thead><tbody>{users.map(u => <tr key={u.id}><td className="table-cell"><div className="font-semibold">{u.name}</div><div className="text-[11px] text-slate-500">{u.email}</div></td><td className="table-cell">{u.role}</td><td className="table-cell"><Status value={u.active ? "Aktif" : "Nonaktif"}/></td><td className="table-cell">Hari ini, 13:42</td><td className="table-cell text-right"><button className="mr-2 rounded-md border p-2 hover:bg-slate-50" onClick={() => { setEditing(u); setModal(true); }}><Pencil size={14}/></button><button className={`rounded-md border p-2 ${u.active ? "text-red-500" : "text-emerald-600"}`} onClick={() => setUsers(users.map(x => x.id === u.id ? {...x, active: !x.active} : x))}>{u.active ? <Archive size={14}/> : <Check size={14}/>}</button></td></tr>)}</tbody></table></div>
    <Modal open={modal} title={editing ? "Edit Pengguna" : "Tambah Pengguna"} onClose={() => { setModal(false); setEditing(null); }}><form className="space-y-4" onSubmit={save}><div><label className="label">Nama lengkap</label><input name="name" required className="input" defaultValue={editing?.name}/></div><div><label className="label">Email</label><input name="email" required type="email" className="input" defaultValue={editing?.email}/></div><div><label className="label">Role</label><select name="role" className="input" defaultValue={editing?.role}><option>Admin</option><option>Kasir</option><option>Operator Inventaris</option></select></div><div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-secondary" onClick={() => setModal(false)}>Batal</button><button className="btn-primary">Simpan Pengguna</button></div></form></Modal>
  </>;
}
