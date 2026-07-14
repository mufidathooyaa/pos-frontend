import React, { useState } from "react";
import {
  Archive,
  Boxes,
  Check,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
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

  const getRoleName = (roleId) => {
    // Memastikan angka yang masuk diterjemahkan dengan benar
    if (roleId === 1 || roleId === "1") return "Admin";
    if (roleId === 2 || roleId === "2") return "Kasir";
    if (roleId === 3 || roleId === "3") return "Operator Inventaris";
    return "Unknown";
  };

  const save = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    const data = {
      id: editing?.id || Date.now(),
      name: fd.get("name"),
      username: fd.get("username"),
      email: fd.get("email"),
      password: fd.get("password") || editing?.password,
      role_id: Number(fd.get("role_id")),
      status: editing ? editing.status : true,
    };

    setUsers(editing ? users.map(u => u.id === editing.id ? { ...u, ...data } : u) : [...users, data]);
    
    setModal(false);
    setEditing(null);
    toast(editing ? "Data pengguna diperbarui" : "Pengguna baru ditambahkan");
  };

  return (
    <>
      <PageHeader
        title="Pengguna & Role"
        subtitle="Kelola akun dan izin akses sistem"
        actions={
          <button className="btn-primary" onClick={() => setModal(true)}>
            <Plus size={16} /> Tambah User
          </button>
        }
      />
      
      <div className="mb-3 grid grid-cols-3 gap-3">
        {[
          ["Admin", "Akses penuh, approval, konfigurasi", ShieldCheck, "bg-blue-50 text-blue-600"],
          ["Kasir", "Transaksi kasir dan shift sendiri", ShoppingCart, "bg-orange-50 text-orange"],
          ["Operator Inventaris", "Operasional stok dan pengajuan", Boxes, "bg-emerald-50 text-emerald-600"],
        ].map(([role, desc, Icon, color]) => (
          <div className="card flex items-center gap-3 p-4" key={role}>
            <span className={`grid h-10 w-10 place-items-center rounded-lg ${color}`}>
              <Icon size={18} />
            </span>
            <div>
              <div className="text-sm font-bold">{role}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">{desc}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-4">
          <div>
            <h3 className="text-sm font-bold">Daftar Pengguna</h3>
            <p className="mt-1 text-xs text-slate-500">{users.length} akun terdaftar</p>
          </div>
          <div className="relative w-64">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input className="input pl-8" placeholder="Cari pengguna..." />
          </div>
        </div>
        
        <table className="w-full">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">Pengguna</th>
              <th>Role</th>
              <th>Status</th>
              <th>Terakhir aktif</th>
              <th className="pr-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td className="table-cell">
                  <div className="font-semibold">{u.name}</div>
                  <div className="text-[11px] text-slate-500">
                    @{u.username} • {u.email}
                  </div>
                </td>
                <td className="table-cell">{getRoleName(u.role_id)}</td>
                <td className="table-cell">
                  <Status value={u.status ? "Aktif" : "Nonaktif"} />
                </td>
                <td className="table-cell">Hari ini, 13:42</td>
                <td className="table-cell text-right">
                  <button
                    className="mr-2 rounded-md border p-2 hover:bg-slate-50"
                    onClick={() => {
                      setEditing(u);
                      setModal(true);
                    }}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    className={`rounded-md border p-2 ${u.status ? "text-red-500" : "text-emerald-600"}`}
                    onClick={() =>
                      setUsers(users.map((x) => x.id === u.id ? { ...x, status: !x.status } : x))
                    }
                  >
                    {u.status ? <Archive size={14} /> : <Check size={14} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={modal}
        title={editing ? "Edit Pengguna" : "Tambah Pengguna"}
        onClose={() => {
          setModal(false);
          setEditing(null);
        }}
      >
        <form className="space-y-4" onSubmit={save}>
          <div>
            <label className="label">Nama lengkap</label>
            <input name="name" required className="input" defaultValue={editing?.name} />
          </div>
          <div>
            <label className="label">Username</label>
            <input name="username" required className="input" defaultValue={editing?.username} />
          </div>
          <div>
            <label className="label">Email</label>
            <input name="email" required type="email" className="input" defaultValue={editing?.email} />
          </div>
          
          {!editing && (
            <div>
              <label className="label">Password</label>
              <input name="password" required type="password" className="input" />
            </div>
          )}

          <div>
            <label className="label">Role</label>
            {/* Perhatikan name dan value di sini */}
            <select name="role_id" className="input" defaultValue={editing?.role_id || 2}>
              <option value={1}>Admin</option>
              <option value={2}>Kasir</option>
              <option value={3}>Operator Inventaris</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setModal(false);
                setEditing(null);
              }}
            >
              Batal
            </button>
            <button className="btn-primary">Simpan Pengguna</button>
          </div>
        </form>
      </Modal>
    </>
  );
}