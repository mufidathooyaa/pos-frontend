import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { roleHome } from "../../config/permissions";

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  if (user) return <Navigate to={roleHome(user.role)} replace />;
  const submit = (e) => {
    e.preventDefault();
    const found = login(email.trim(), password, remember);
    if (!found) return setError("Email atau password salah.");
    navigate(roleHome(found.role), { replace: true });
  };
  return (
    <main className="flex min-h-screen bg-slate-100">
      <section className="hidden w-[46%] flex-col justify-between overflow-hidden bg-navy p-12 text-white lg:flex">
        <div className="flex items-center gap-3 text-lg font-bold"><span className="grid h-9 w-9 place-items-center rounded-lg bg-orange">▣</span> POS Kasir</div>
        <div className="max-w-md">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[.25em] text-orange-400">Operasional dalam satu tempat</p>
          <h1 className="text-4xl font-bold leading-tight">Kasir lebih cepat.<br />Stok lebih terkendali.</h1>
          <p className="mt-5 text-sm leading-6 text-slate-300">Kelola transaksi, shift, inventaris, dan approval dengan alur yang aman untuk setiap role.</p>
          <div className="mt-9 grid grid-cols-3 gap-3">
            {[["128", "Transaksi"], ["99,8%", "Akurat"], ["3", "Shift aktif"]].map(([a, b]) => (
              <div key={b} className="rounded-lg border border-white/10 bg-white/5 p-4"><div className="font-bold">{a}</div><div className="mt-1 text-[11px] text-slate-400">{b}</div></div>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-500">© 2026 POS Kasir • Outlet Utama</p>
      </section>
      <section className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-7 lg:hidden"><span className="font-bold text-navy">▣ POS Kasir</span></div>
          <div className="card p-7">
            <h2 className="text-2xl font-bold">Masuk ke POS Kasir</h2>
            <p className="mt-2 text-sm text-slate-500">Gunakan akun sesuai role untuk mengakses sistem.</p>
            <form className="mt-6 space-y-4" onSubmit={submit}>
              <div><label className="label">Email</label><input className="input" type="email" placeholder="nama@poskasir.id" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} /></div>
              <div><label className="label">Password</label><input className="input" type="password" placeholder="Masukkan password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} /></div>
              {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">{error}</div>}
              <label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-orange" /> Ingat saya</label>
              <button className="btn-primary w-full">Masuk <ArrowRight size={16} /></button>
            </form>
          </div>
          <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50/70 p-4 text-xs text-slate-600">
            <div className="mb-2 font-bold text-slate-800">Contoh akun</div>
            <div className="space-y-1.5">
              <button className="block w-full text-left hover:text-blue-700" onClick={() => { setEmail("admin@poskasir.id"); setPassword("admin123"); }}><b>Admin:</b> admin@poskasir.id / admin123</button>
              <button className="block w-full text-left hover:text-blue-700" onClick={() => { setEmail("kasir@poskasir.id"); setPassword("kasir123"); }}><b>Kasir:</b> kasir@poskasir.id / kasir123</button>
              <button className="block w-full text-left hover:text-blue-700" onClick={() => { setEmail("operator@poskasir.id"); setPassword("operator123"); }}><b>Operator:</b> operator@poskasir.id / operator123</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
