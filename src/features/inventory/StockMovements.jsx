import React from "react";
import { Download } from "lucide-react";

export function StockMovements() {
  const rows=[["MOV-8701","Kopi Susu Gula Aren","Penerimaan","+24","34","Dina Maharani","13:12"],["MOV-8700","Croissant Butter","Penyesuaian","-2","8","Alya Pratama","12:48"],["MOV-8699","Matcha Latte","Penjualan","-1","12","Sistem","12:42"],["MOV-8698","Mineral Water","Penerimaan","+48","62","Alya Pratama","10:30"]];
  return <div className="card overflow-hidden"><div className="flex items-center justify-between p-4"><h3 className="text-sm font-bold">Pergerakan Stok</h3><button className="btn-secondary"><Download size={15}/>Ekspor</button></div><table className="w-full"><thead className="table-head"><tr><th className="px-4 py-3">ID</th><th>Produk</th><th>Tipe</th><th>Perubahan</th><th>Saldo</th><th>Oleh</th><th>Waktu</th></tr></thead><tbody>{rows.map(r=><tr key={r[0]}>{r.map((x,i)=><td key={i} className={`table-cell ${i===3?(x.startsWith("+")?"font-bold text-emerald-600":"font-bold text-red-500"):""}`}>{x}</td>)}</tr>)}</tbody></table></div>;
}
