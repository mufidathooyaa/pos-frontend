import React, { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Archive,
  CheckCircle2,
  CreditCard,
  History,
  Minus,
  Package,
  Plus,
  Printer,
  RefreshCw,
  ScanBarcode,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { Status } from "../../components/ui/Status";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { PRODUCTS, formatIDR } from "../../mockData";
import { Html5Qrcode } from "html5-qrcode";

export function CashierPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [cart, setCart] = useState([]);
  const [query, setQuery] = useState("");
  const [payment, setPayment] = useState("Tunai");
  const [cash, setCash] = useState("");
  const [manual, setManual] = useState(false);
  const [manualTotal, setManualTotal] = useState("");
  const [reason, setReason] = useState("");
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [hold, setHold] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pos_hold")) || [];
    } catch {
      return [];
    }
  });
  const [cancel, setCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [online, setOnline] = useState(
    () => localStorage.getItem("pos_offline") !== "1",
  );
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("idle");
  const [cameraError, setCameraError] = useState("");
  
  const [scanner, setScanner] = useState(null);
  //const videoRef = useRef(null);
  //const streamRef = useRef(null);
  useEffect(() => {
    const fn = () => setOnline(localStorage.getItem("pos_offline") !== "1");
    window.addEventListener("pos-connectivity", fn);
    return () => window.removeEventListener("pos-connectivity", fn);
  }, []);
  //useEffect(() => {
    //if (
      //cameraOpen &&
      //cameraStatus === "active" &&
      //videoRef.current &&
      //streamRef.current
    //) {
      //videoRef.current.srcObject = streamRef.current;
      //videoRef.current.play().catch(() => {});
    //}
  //}, [cameraOpen, cameraStatus]);
  //useEffect(
    //() => () => streamRef.current?.getTracks().forEach((track) => track.stop()),
    //[],
  //);
  const shiftOpen =
    user.role === "Admin" ||
    localStorage.getItem(`shift_${user.id}`) === "open";
  const add = (p) =>
    setCart((c) =>
      c.some((x) => x.id === p.id)
        ? c.map((x) => (x.id === p.id ? { ...x, qty: x.qty + 1 } : x))
        : [...c, { ...p, qty: 1 }],
    );
  const qty = (id, d) =>
    setCart((c) =>
      c
        .map((x) => (x.id === id ? { ...x, qty: x.qty + d } : x))
        .filter((x) => x.qty > 0),
    );
  const subtotal = cart.reduce((s, p) => s + p.price * p.qty, 0);
  const discount = subtotal >= 100000 ? Math.round(subtotal * 0.05) : 0;
  const tax = Math.round((subtotal - discount) * 0.11);
  const systemTotal = subtotal - discount + tax;
  const finalTotal = manual ? Number(manualTotal || 0) : systemTotal;
  const validate = () => {
    if (!shiftOpen) return "Buka shift sebelum memulai transaksi.";
    if (!cart.length) return "Keranjang masih kosong.";
    if (manual && !reason.trim())
      return "Alasan penyesuaian total wajib diisi.";
    if (payment === "Tunai" && Number(cash) < finalTotal)
      return "Pembayaran kurang";
    return "";
  };
  const pay = () => {
    const error = validate();
    if (error) return toast(error, "danger");

    setProcessing(true);

    // UUID untuk mencegah duplikasi (Idempotency) saat offline sync
    const key = crypto.randomUUID();
    localStorage.setItem("pos_last_idempotency", key);

    // --- MULAI PEMBENTUKAN PAYLOAD TRANSAKSI ---
    // Generate Invoice lokal sementara
    const dateStr = new Date()
      .toISOString()
      .replace(/[-:T.]/g, "")
      .slice(0, 14);
    const generatedInvoice = online ? `INV-${dateStr}` : `LOCAL-${dateStr}`;

    const checkoutPayload = {
      invoice_number: generatedInvoice,
      shift_id: 1, // CATATAN: Ini ID shift dummy. Nanti ambil dari response API saat Buka Shift.
      cashier_id: user.id,
      status: "paid", // Sesuai enum di tabel transactions
      subtotal: subtotal,
      discount: discount, // Diskon global
      tax: tax,
      total: finalTotal,

      // Data yang akan masuk ke tabel 'payments'
      payment: {
        amount_paid: payment === "Tunai" ? Number(cash) : finalTotal,
        change: payment === "Tunai" ? Number(cash) - finalTotal : 0,
        method: payment, // Catatan: Ingatkan Reihan untuk nambahin kolom 'method' di tabel payments
        paid_at: new Date().toISOString(),
      },

      // Data yang akan masuk ke tabel 'transaction_items'
      items: cart.map((item) => ({
        product_id: item.id, // Relasi ke tabel produk Tegar
        product_name_snapshot: item.name,
        product_sku_snapshot: item.sku,
        product_unit_snapshot: item.unit,
        qty: item.qty,
        unit_price: item.price,
        discount: 0, // Diskon per item (sementara 0)
        tax: Math.round(item.price * item.qty * 0.11),
        subtotal: item.price * item.qty,
      })),
    };

    console.log("Payload Checkout siap kirim ke API Backend:", checkoutPayload);
    // TODO NANTI: await axios.post('/api/transactions', checkoutPayload);
    // --- AKHIR PEMBENTUKAN PAYLOAD ---

    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);

      if (!online) {
        // Simpan ke pending sync jika sedang mode offline
        localStorage.setItem(
          "pos_pending",
          JSON.stringify([{ id: generatedInvoice, key, total: finalTotal }]),
        );
      }
    }, 1200);
  };

  const holdCart = () => {
    if (!cart.length) return toast("Keranjang masih kosong", "danger");
    localStorage.setItem("pos_hold", JSON.stringify(cart));
    setHold(cart);
    setCart([]);
    toast("Keranjang disimpan sementara");
  };
  const resume = () => {
    setCart(hold);
    setHold([]);
    localStorage.removeItem("pos_hold");
    toast("Keranjang dilanjutkan");
  };
  const confirmCancel = () => {
    if (!cancelReason.trim())
      return toast("Alasan pembatalan wajib diisi", "danger");
    setCart([]);
    setCancel(false);
    setCancelReason("");
    toast("Keranjang dibatalkan dan dicatat di audit");
  };
  const stopCamera = () => {
    if (scanner) {
      // Matikan proses scanning dengan aman
      scanner.stop().then(() => {
        scanner.clear();
        setScanner(null);
      }).catch(err => console.error("Gagal mematikan scanner", err));
    }
    setCameraOpen(false);
    setCameraStatus("idle");
    setCameraError("");
  };

  const openCamera = () => {
    setCameraOpen(true);
    setCameraStatus("requesting");
    setCameraError("");

    // Kita butuh jeda waktu (setTimeout) sedikit agar elemen HTML <div id="reader"> 
    // sempat di-render oleh React ke layar sebelum library mulai menyuntikkan video.
    setTimeout(() => {
      const html5QrCode = new Html5Qrcode("reader");
      setScanner(html5QrCode);

      html5QrCode.start(
        { facingMode: "environment" }, // Pakai kamera belakang (jika di HP)
        {
          fps: 10, // Scan 10 frame per detik (biar nggak berat)
          qrbox: { width: 250, height: 150 }, // Area fokus bentuk persegi panjang (cocok untuk barcode)
        },
        (decodedText) => {
          // --- KODE INI JALAN KALAU BARCODE BERHASIL TERBACA ---
          
          // 1. Matikan kamera
          html5QrCode.stop().then(() => html5QrCode.clear());
          setCameraOpen(false);
          setCameraStatus("idle");
          setScanner(null);
          
          // 2. Cari produk yang SKU atau Barcode-nya cocok dengan hasil scan
          const scannedProduct = PRODUCTS.find(
            p => p.sku.toLowerCase() === decodedText.toLowerCase() || 
                 (p.barcode && p.barcode === decodedText)
          );

          // 3. Masukkan ke keranjang kalau ketemu
          if (scannedProduct) {
            add(scannedProduct); // Fungsi add() bawaanmu
            toast(`${scannedProduct.name} berhasil dipindai!`);
          } else {
            toast(`Produk dengan kode ${decodedText} tidak ditemukan`, "danger");
          }
        },
        (errorMessage) => {
          // Error saat proses baca frame (abaikan saja, wajar karena kamera sering blur bergerak)
        }
      ).then(() => {
        setCameraStatus("active");
      }).catch((err) => {
        setCameraStatus("error");
        setCameraError("Izin ditolak atau kamera tidak tersedia.");
      });
    }, 150); 
  };
  const simulateBarcode = () => {
    const product = PRODUCTS[0];
    setQuery(product.sku);
    add(product);
    stopCamera();
    toast(`${product.name} berhasil dipindai dan masuk keranjang`);
  };
  return (
    <div className="-m-5 flex h-[calc(100vh-64px)] overflow-hidden">
      <section className="flex min-w-0 flex-1 flex-col border-r bg-canvas p-4">
        <div className="mb-3 flex items-start justify-between">
          <div>
            <h1 className="page-title">Kasir</h1>
            <p className="page-subtitle">Pilih produk atau scan barcode</p>
          </div>
          <span
            className={`badge ${shiftOpen ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}
          >
            {shiftOpen ? "Shift Aktif" : "Shift Belum Dibuka"}
          </span>
        </div>
        {!shiftOpen && (
          <div className="mb-3 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            <span>
              <b>Transaksi dinonaktifkan.</b> Anda harus membuka shift terlebih
              dahulu.
            </span>
            <NavLink to="/shift" className="font-bold underline">
              Buka shift
            </NavLink>
          </div>
        )}
        <div className="mb-3 flex gap-2">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />
            <input
              className="input h-11 pl-10"
              placeholder="Cari nama produk, SKU, atau scan barcode..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button
            className="btn-secondary h-11 shrink-0 border-orange text-orange hover:bg-orange-50"
            onClick={openCamera}
          >
            <ScanBarcode size={18} /> Scan Barcode
          </button>
        </div>
        <div className="mb-3 flex gap-2">
          <button className="badge bg-navy px-3 py-2 text-white">Semua</button>
          <button className="badge border bg-white px-3 py-2 text-slate-600">
            Minuman
          </button>
          <button className="badge border bg-white px-3 py-2 text-slate-600">
            Makanan
          </button>
        </div>
        <div className="grid flex-1 grid-cols-4 content-start gap-2 overflow-auto pr-1">
          {PRODUCTS.filter(p => 
            p.name.toLowerCase().includes(query.toLowerCase()) || 
            p.sku.toLowerCase().includes(query.toLowerCase()) ||
            (p.barcode && p.barcode.includes(query)) // <-- INI TAMBAHANNYA BRO
          ).map(p => (
            <button key={p.id} onClick={() => add(p)} className="card min-h-32 p-3 text-left flex flex-col hover:border-orange hover:shadow-md">
              <span className={`grid h-9 w-9 place-items-center rounded-lg ${p.color}`}>
                <Package size={17}/>
              </span>
              <div className="mt-3 line-clamp-2 text-xs font-bold">{p.name}</div>
              {/* Tambahkan tampilan info barcode jika ada */}
              <div className="mt-1 text-[10px] text-slate-400">
                {p.sku} {p.barcode ? `• ${p.barcode}` : ""}
              </div>
              <div className="mt-auto pt-2 text-xs font-bold text-orange">{formatIDR(p.price)}</div>
            </button>
          ))}
        </div>
      </section>
      <aside className="flex w-[390px] shrink-0 flex-col bg-white">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <h2 className="text-sm font-bold">Keranjang</h2>
            <p className="text-[11px] text-slate-500">
              {cart.reduce((s, x) => s + x.qty, 0)} item
            </p>
          </div>
          <div className="flex gap-1">
            <button
              title="Hold keranjang"
              className="rounded-lg border p-2 text-slate-500 hover:bg-slate-50"
              onClick={holdCart}
            >
              <Archive size={15} />
            </button>
            <button
              title="Resume keranjang"
              disabled={!hold.length}
              className="rounded-lg border p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
              onClick={resume}
            >
              <History size={15} />
            </button>
            <button
              title="Batalkan keranjang"
              disabled={!cart.length}
              className="rounded-lg border p-2 text-red-500 hover:bg-red-50 disabled:opacity-30"
              onClick={() => setCancel(true)}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-auto p-4">
          {!cart.length ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
                  <ShoppingCart size={22} />
                </span>
                <p className="mt-3 text-sm font-semibold">Keranjang kosong</p>
                <p className="mt-1 text-xs text-slate-400">
                  Klik produk untuk menambahkan
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((p) => (
                <div key={p.id} className="rounded-lg border p-3">
                  <div className="flex justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold">{p.name}</div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {formatIDR(p.price)}
                      </div>
                    </div>
                    <button
                      className="text-slate-400 hover:text-red-500"
                      onClick={() =>
                        setCart((c) => c.filter((x) => x.id !== p.id))
                      }
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center rounded-lg border">
                      <button className="p-1.5" onClick={() => qty(p.id, -1)}>
                        <Minus size={13} />
                      </button>
                      <span className="w-8 text-center text-xs font-bold">
                        {p.qty}
                      </span>
                      <button className="p-1.5" onClick={() => qty(p.id, 1)}>
                        <Plus size={13} />
                      </button>
                    </div>
                    <span className="text-xs font-bold">
                      {formatIDR(p.price * p.qty)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="border-t bg-slate-50 p-4">
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{formatIDR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-600">
              <span>Diskon Otomatis</span>
              <span>-{formatIDR(discount)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Pajak Otomatis (11%)</span>
              <span>{formatIDR(tax)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-sm font-bold">
              <span>Total Sistem</span>
              <span>{formatIDR(systemTotal)}</span>
            </div>
          </div>
          <label className="mt-3 flex items-center justify-between rounded-lg border bg-white p-2.5 text-xs font-semibold">
            <span>Input Total Manual</span>
            <input
              type="checkbox"
              className="accent-orange"
              checked={manual}
              onChange={(e) => setManual(e.target.checked)}
            />
          </label>
          {manual && (
            <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Total manual</label>
                  <input
                    type="number"
                    className="input"
                    value={manualTotal}
                    onChange={(e) => setManualTotal(e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Selisih</label>
                  <div className="input flex items-center bg-white">
                    {formatIDR(Number(manualTotal || 0) - systemTotal)}
                  </div>
                </div>
              </div>
              <div className="mt-2">
                <label className="label">Alasan penyesuaian *</label>
                <input
                  className="input"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Wajib diisi"
                />
              </div>
              <Status value="Menunggu Admin" />
            </div>
          )}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {["Tunai", "QRIS Manual", "Transfer Manual"].map((m) => (
              <button
                key={m}
                onClick={() => setPayment(m)}
                className={`rounded-lg border p-2 text-[10px] font-semibold ${payment === m ? "border-orange bg-orange-50 text-orange" : "bg-white text-slate-600"}`}
              >
                {m}
              </button>
            ))}
          </div>
          {payment === "Tunai" && (
            <div className="mt-2">
              <label className="label">Uang Diterima</label>
              <input
                type="number"
                className="input"
                placeholder="0"
                value={cash}
                onChange={(e) => setCash(e.target.value)}
              />
              {Number(cash) > 0 && (
                <div
                  className={`mt-1.5 text-right text-xs font-semibold ${Number(cash) < finalTotal ? "text-red-500" : "text-emerald-600"}`}
                >
                  {Number(cash) < finalTotal
                    ? "Pembayaran kurang"
                    : `Kembalian ${formatIDR(Number(cash) - finalTotal)}`}
                </div>
              )}
            </div>
          )}
          <button
            className="btn-primary mt-3 h-11 w-full"
            disabled={processing || !shiftOpen}
            onClick={pay}
          >
            {processing ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                <CreditCard size={17} />
                Bayar Sekarang • {formatIDR(finalTotal)}
              </>
            )}
          </button>
        </div>
      </aside>
      <Modal
        open={success}
        title="Transaksi Berhasil"
        onClose={() => setSuccess(false)}
        width="max-w-sm"
      >
        <div className="text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={32} />
          </span>
          <h3 className="mt-4 text-lg font-bold">Transaksi Berhasil</h3>
          <p className="mt-1 text-xs text-slate-500">
            {online
              ? "Pembayaran berhasil dicatat"
              : "Transaksi tersimpan lokal dan menunggu sinkronisasi"}
          </p>
          <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm font-bold">
            {online ? "INV-2026-0709-0129" : "LOCAL-2026-07-00002"}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              className="btn-secondary"
              onClick={() => toast("Struk siap dicetak")}
            >
              <Printer size={15} /> Cetak Struk
            </button>
            <button
              className="btn-primary"
              onClick={() => {
                setCart([]);
                setCash("");
                setSuccess(false);
              }}
            >
              Transaksi Baru
            </button>
          </div>
        </div>
      </Modal>
      <Modal
        open={cancel}
        title="Batalkan Keranjang"
        onClose={() => setCancel(false)}
      >
        <p className="text-xs text-slate-500">
          Pembatalan keranjang akan dicatat sebagai aktivitas sensitif.
        </p>
        <div className="mt-4">
          <label className="label">Alasan pembatalan *</label>
          <textarea
            className="input h-auto py-2"
            rows="3"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Masukkan alasan..."
          />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-secondary" onClick={() => setCancel(false)}>
            Kembali
          </button>
          <button className="btn-danger" onClick={confirmCancel}>
            Batalkan Keranjang
          </button>
        </div>
      </Modal>
      <Modal
        open={cameraOpen}
        title="Scan Barcode Produk"
        onClose={stopCamera}
        width="max-w-xl"
      >
        <div className="relative overflow-hidden rounded-lg bg-slate-950">
          {/* INI WADAH KOSONGNYA. Library akan menyuntikkan <video> secara otomatis ke dalam div ini nanti */}
          <div id="reader" className="w-full"></div>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-700">
          <ScanBarcode size={20} className="shrink-0" />
          <span>
            Arahkan barcode ke dalam bingkai. Pastikan pencahayaan cukup.
          </span>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-primary" onClick={simulateBarcode}>
            <ScanBarcode size={16} /> Simulasikan Barcode Produk
          </button>
        </div>
      </Modal>
    </div>
  );
}
