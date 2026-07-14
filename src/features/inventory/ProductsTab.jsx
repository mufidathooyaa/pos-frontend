import React, { useState } from "react";
import { Archive, Pencil, Plus } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { Status } from "../../components/ui/Status";
import { formatIDR } from "../../mockData";

export function ProductsTab({ products, setProducts, toast }) {
  const [modal, setModal] = useState(null);

  const save = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);

    // Payload data disesuaikan untuk menampung 'barcode' terpisah dari 'sku'
    const p = {
      id: modal?.id || Date.now(),
      name: fd.get("name"),
      sku: fd.get("sku"),
      barcode: fd.get("barcode") || "", // Menangkap input barcode opsional
      category: fd.get("category"),
      unit: fd.get("unit"),
      price: Number(fd.get("price")),
      stock: Number(fd.get("stock")),
      color: modal?.color || "bg-blue-100 text-blue-700",
    };

    setProducts(
      modal?.id
        ? products.map((x) => (x.id === modal.id ? p : x))
        : [...products, p],
    );
    setModal(null);
    toast("Produk disimpan dan perubahan dicatat di audit");
  };

  return (
    <>
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-4">
          <div>
            <h3 className="text-sm font-bold">Manajemen Produk</h3>
            <p className="mt-1 text-xs text-slate-500">
              {products.length} produk aktif
            </p>
          </div>
          <button className="btn-primary" onClick={() => setModal({})}>
            <Plus size={15} />
            Tambah Produk
          </button>
        </div>
        <table className="w-full">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-3">Produk</th>
              <th>Kategori</th>
              <th>Unit</th>
              <th>Harga</th>
              <th>Stok</th>
              <th>Status</th>
              <th className="pr-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td className="table-cell">
                  <div className="font-semibold">{p.name}</div>
                  {/* Tampilkan SKU dan Barcode (jika ada) di baris tabel */}
                  <div className="text-[10px] text-slate-400">
                    {p.sku} {p.barcode ? `• ${p.barcode}` : ""}
                  </div>
                </td>
                <td className="table-cell">{p.category}</td>
                <td className="table-cell">{p.unit}</td>
                <td className="table-cell font-semibold">
                  {formatIDR(p.price)}
                </td>
                <td className="table-cell">{p.stock}</td>
                <td className="table-cell">
                  <Status value="Aktif" />
                </td>
                <td className="table-cell text-right">
                  <button
                    className="mr-2 rounded-md border p-2 hover:bg-slate-50"
                    onClick={() => setModal(p)}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    className="rounded-md border p-2 text-red-500 hover:bg-red-50"
                    onClick={() => {
                      setProducts(products.filter((x) => x.id !== p.id));
                      toast("Produk diarsipkan");
                    }}
                  >
                    <Archive size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={!!modal}
        title={modal?.id ? "Edit Produk" : "Tambah Produk"}
        onClose={() => setModal(null)}
      >
        <form onSubmit={save} className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label">Nama produk</label>
            <input
              name="name"
              required
              className="input"
              defaultValue={modal?.name}
            />
          </div>

          {/* Input dipisah: SKU untuk kode internal */}
          <div>
            <label className="label">SKU Internal</label>
            <input
              name="sku"
              required
              className="input"
              defaultValue={modal?.sku}
              placeholder="Contoh: MNM-005"
            />
          </div>

          {/* Input dipisah: Barcode untuk pabrikan (Opsional) */}
          <div>
            <label className="label">Barcode (Pabrik / Opsional)</label>
            <input
              name="barcode"
              className="input"
              defaultValue={modal?.barcode}
              placeholder="Angka dari alat scan"
            />
          </div>

          <div>
            <label className="label">Kategori</label>
            <select
              name="category"
              className="input"
              defaultValue={modal?.category}
            >
              <option>Minuman</option>
              <option>Makanan</option>
            </select>
          </div>
          <div>
            <label className="label">Unit</label>
            <input
              name="unit"
              required
              className="input"
              defaultValue={modal?.unit || "Pcs"}
            />
          </div>
          <div>
            <label className="label">Harga</label>
            <input
              name="price"
              required
              type="number"
              className="input"
              defaultValue={modal?.price}
            />
          </div>
          <div>
            <label className="label">Stok awal</label>
            <input
              name="stock"
              required
              type="number"
              className="input"
              defaultValue={modal?.stock || 0}
            />
          </div>
          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModal(null)}
            >
              Batal
            </button>
            <button className="btn-primary">Simpan Produk</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
