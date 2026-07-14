import React from "react";
import { Printer } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../context/ToastContext";
import { formatIDR } from "../../mockData";

export function ReceiptModal({ open, transaction, onClose }) {
  const toast = useToast();
  return <Modal open={open} title="Struk Transaksi" onClose={onClose} width="max-w-sm"><div className="mx-auto max-w-xs text-center"><div className="text-lg font-bold">▣ POS Kasir</div><div className="mt-1 text-[11px] text-slate-500">Outlet Utama • Jakarta</div><div className="my-4 border-t border-dashed"/><div className="flex justify-between text-[11px]"><span>{transaction?.invoice}</span><span>{transaction?.time}</span></div><div className="my-3 border-t border-dashed"/>{[["Kopi Susu Gula Aren",2,44000],["Croissant Butter",1,20000]].map(x=><div key={x[0]} className="mb-2 flex justify-between text-xs"><span className="text-left">{x[0]}<small className="block text-slate-400">{x[1]} item</small></span><b>{formatIDR(x[2])}</b></div>)}<div className="my-3 border-t border-dashed"/><div className="flex justify-between text-sm font-bold"><span>TOTAL</span><span>{formatIDR(transaction?.total||64000)}</span></div><p className="mt-5 text-[11px] text-slate-500">Terima kasih telah berbelanja</p></div><button className="btn-primary mt-5 w-full" onClick={()=>toast("Struk siap dicetak")}><Printer size={15}/> Cetak Struk</button></Modal>;
}
