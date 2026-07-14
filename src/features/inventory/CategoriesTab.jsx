import React, { useState } from "react";
import { Check, Plus, SlidersHorizontal, X } from "lucide-react";
import { Status } from "../../components/ui/Status";

export function CategoriesTab({ toast }) {
  const [cats,setCats]=useState([{name:"Minuman",count:31,active:true},{name:"Makanan",count:28,active:true},{name:"Merchandise",count:5,active:true}]);
  const [name,setName]=useState("");
  return <div className="grid grid-cols-12 gap-3"><div className="card col-span-8 overflow-hidden"><div className="p-4"><h3 className="text-sm font-bold">Daftar Kategori</h3></div>{cats.map((c,i)=><div key={c.name} className="flex items-center gap-3 border-t p-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-600"><SlidersHorizontal size={16}/></span><div className="flex-1"><div className="text-xs font-bold">{c.name}</div><div className="mt-1 text-[10px] text-slate-500">{c.count} produk</div></div><Status value={c.active?"Aktif":"Nonaktif"}/><button className="rounded-md border p-2" onClick={()=>{setCats(cats.map((x,j)=>j===i?{...x,active:!x.active}:x));toast("Status kategori diperbarui")}}>{c.active?<X size={14}/>:<Check size={14}/>}</button></div>)}</div><div className="card col-span-4 p-4"><h3 className="text-sm font-bold">Tambah Kategori</h3><div className="mt-4"><label className="label">Nama kategori</label><input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="Contoh: Paket Hemat"/></div><button className="btn-primary mt-4 w-full" onClick={()=>{if(!name)return;setCats([...cats,{name,count:0,active:true}]);setName("");toast("Kategori ditambahkan")}}><Plus size={15}/>Tambah Kategori</button></div></div>;
}
