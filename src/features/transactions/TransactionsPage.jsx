import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  CircleDollarSign,
  Eye,
  Printer,
  ReceiptText,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { Kpi } from "../../components/ui/Kpi";
import { Status } from "../../components/ui/Status";
import { Drawer } from "../../components/ui/Drawer";
import { Modal } from "../../components/ui/Modal";
import { Plus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { TRANSACTIONS, formatIDR } from "../../mockData";
import { ReceiptModal } from "./ReceiptModal";

export function TransactionsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [selected, setSelected] = useState(null);
  const [refund, setRefund] = useState(false);
  const [receipt, setReceipt] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const data =
    user.role === "Kasir"
      ? TRANSACTIONS.filter((t) => t.cashier === user.name)
      : TRANSACTIONS;
  const sync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      toast("Sinkronisasi berhasil, tidak ada duplikasi");
    }, 1100);
  };
  const getStatusTranslate = (statusEnum) => {
    if (statusEnum === "paid") return "Berhasil";
    if (statusEnum === "hold") return "Menunggu Sinkronisasi";
    if (statusEnum === "cancelled") return "Dibatalkan / Refund";
    return statusEnum;
  };

  return (
    <>
      <PageHeader
        title="Transaksi"
        subtitle={
          user.role === "Admin"
            ? "Riwayat seluruh transaksi outlet"
            : "Riwayat transaksi milik Anda"
        }
        actions={
          <>
            <button className="btn-secondary" onClick={sync} disabled={syncing}>
              <RefreshCw size={15} className={syncing ? "animate-spin" : ""} />
              {syncing ? "Menyinkronkan..." : "Sinkronisasi"}
            </button>
            {user.role === "Kasir" && (
              <NavLink to="/transaksi/kasir" className="btn-primary">
                <Plus size={15} /> Transaksi Baru
              </NavLink>
            )}
          </>
        }
      />
      <div className="grid grid-cols-4 gap-3">
        <Kpi
          icon={ReceiptText}
          label="Total Transaksi"
          value="128"
          note="Hari ini"
          tone="blue"
        />
        <Kpi
          icon={CircleDollarSign}
          label="Nilai Transaksi"
          value="Rp 4.250.000"
          note="Sebelum refund"
          tone="orange"
        />
        <Kpi
          icon={RefreshCw}
          label="Tertunda Sinkronisasi"
          value="1"
          note="ID lokal tersimpan aman"
          tone="amber"
        />
        <Kpi
          icon={XCircle}
          label="Refund"
          value="2"
          note="Rp 123.000"
          tone="emerald"
        />
      </div>
      <div className="card mt-3 overflow-hidden">
        <div className="flex items-center gap-3 p-4">
          <div className="relative max-w-sm flex-1">
            <Search
              size={14}
              className="absolute left-3 top-2.5 text-slate-400"
            />
            <input
              className="input pl-8"
              placeholder="Cari invoice atau kasir..."
            />
          </div>
          <select className="input w-44">
            <option>Semua status</option>
            <option>Berhasil</option>
            <option>Refund</option>
          </select>
          <select className="input w-44">
            <option>Hari ini</option>
            <option>7 hari terakhir</option>
          </select>
        </div>
        <table className="w-full">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th>Waktu</th>
              <th>Kasir</th>
              <th>Metode</th>
              <th>Total</th>
              <th>Status</th>
              <th className="pr-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.map(t => (
              <tr key={t.invoice_number}>
                <td className="table-cell font-semibold">{t.invoice_number}</td>
                <td className="table-cell">{t.time}</td>
                <td className="table-cell">{t.cashier}</td>
                <td className="table-cell">{t.method}</td>
                <td className="table-cell font-semibold">{formatIDR(t.total)}</td>
                <td className="table-cell">
                  {/* Terjemahkan status dari backend ke bahasa UI */}
                  <Status value={getStatusTranslate(t.status)} />
                </td>
                <td className="table-cell text-right">
                  <button className="btn-secondary h-8 px-2" onClick={() => setSelected(t)}>
                    <Eye size={14} /> Detail
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Drawer
        open={!!selected}
        title="Detail Transaksi"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <>
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="flex justify-between">
                <div>
                  <div className="text-[11px] text-slate-500">
                    Nomor invoice
                  </div>
                  <div className="mt-1 text-sm font-bold">
                    {selected.invoice}
                  </div>
                </div>
                <Status value={selected.status} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Kasir</span>
                  <div className="mt-1 font-semibold">{selected.cashier}</div>
                </div>
                <div>
                  <span className="text-slate-500">Pembayaran</span>
                  <div className="mt-1 font-semibold">{selected.method}</div>
                </div>
              </div>
            </div>
            <div className="mt-5">
              <h4 className="text-xs font-bold">Item transaksi</h4>
              {[
                ["Kopi Susu Gula Aren", 2, 22000],
                ["Croissant Butter", 1, 20000],
              ].map((x) => (
                <div
                  className="flex justify-between border-b py-3 text-xs"
                  key={x[0]}
                >
                  <div>
                    <div className="font-semibold">{x[0]}</div>
                    <div className="mt-1 text-slate-500">
                      {x[1]} × {formatIDR(x[2])}
                    </div>
                  </div>
                  <span className="font-semibold">
                    {formatIDR(x[1] * x[2])}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between text-sm font-bold">
              <span>Total</span>
              <span>{formatIDR(selected.total)}</span>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <button
                className="btn-secondary"
                onClick={() => setReceipt(true)}
              >
                <Printer size={15} /> Cetak Struk
              </button>
              <button
                className="btn-danger"
                disabled={selected.status === "Refund"}
                onClick={() => setRefund(true)}
              >
                <RefreshCw size={15} /> Refund
              </button>
            </div>
          </>
        )}
      </Drawer>
      <Modal
        open={refund}
        title="Ajukan Refund"
        onClose={() => setRefund(false)}
      >
        <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
          Refund merupakan aksi sensitif dan memerlukan approval Admin.
        </div>
        <div className="mt-4">
          <label className="label">Alasan refund</label>
          <textarea
            className="input h-auto py-2"
            rows="3"
            placeholder="Jelaskan alasan refund..."
          />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-secondary" onClick={() => setRefund(false)}>
            Batal
          </button>
          <button
            className="btn-danger"
            onClick={() => {
              setRefund(false);
              toast("Refund diajukan untuk approval Admin");
            }}
          >
            Ajukan Refund
          </button>
        </div>
      </Modal>
      <ReceiptModal
        open={receipt}
        transaction={selected}
        onClose={() => setReceipt(false)}
      />
    </>
  );
}
