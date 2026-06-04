import React, { useState } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Truck, 
  Phone, 
  MapPin, 
  X,
  Boxes
} from 'lucide-react';
import { Supplier } from '../types';

interface SuppliersProps {
  suppliers: Supplier[];
  onAddSupplier: (supplierData: Omit<Supplier, 'id'>) => Promise<void>;
  onEditSupplier: (id: string, supplierData: Omit<Supplier, 'id'>) => Promise<void>;
  onDeleteSupplier: (id: string) => Promise<void>;
}

export default function Suppliers({
  suppliers,
  onAddSupplier,
  onEditSupplier,
  onDeleteSupplier
}: SuppliersProps) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [address, setAddress] = useState('');
  const [suppliedProducts, setSuppliedProducts] = useState('');

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.contact.toLowerCase().includes(search.toLowerCase()) ||
    s.suppliedProducts.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setIsEdit(false);
    setCurrentId('');
    setName('');
    setContact('');
    setAddress('');
    setSuppliedProducts('');
    setModalOpen(true);
  };

  const openEditModal = (s: Supplier) => {
    setIsEdit(true);
    setCurrentId(s.id);
    setName(s.name);
    setContact(s.contact);
    setAddress(s.address);
    setSuppliedProducts(s.suppliedProducts);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const dataPayload = { name, contact, address, suppliedProducts };

    if (isEdit) {
      await onEditSupplier(currentId, dataPayload);
    } else {
      await onAddSupplier(dataPayload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Manajemen Supplier</h2>
          <p className="text-xs text-slate-500">Kelola daftar kontak produsen bahan baku grosir, barang jadi fashion, dan logistik penyuplai.</p>
        </div>
        <button
          id="add-supplier-btn"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium text-sm transition-all duration-200 shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Supplier</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        {/* Search bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="search-supplier"
              type="text"
              placeholder="Cari supplier berdasarkan nama, kontak, jenis barang penyuplai..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
            />
          </div>
        </div>

        {/* Suppliers List Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/40 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                <th className="py-3.5 px-6">Informasi Supplier</th>
                <th className="py-3.5 px-6">Kontak / HP</th>
                <th className="py-3.5 px-6">Alamat Kantor</th>
                <th className="py-3.5 px-6">Produk Yang Disuplai</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs md:text-sm">
              {filteredSuppliers.length > 0 ? (
                filteredSuppliers.map(sup => (
                  <tr key={sup.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                    <td className="py-4 px-6 font-bold flex items-center gap-2.5 text-slate-900 dark:text-slate-100">
                      <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-slate-850 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                        <Truck className="h-4 w-4" />
                      </div>
                      <span>{sup.name}</span>
                    </td>
                    <td className="py-4 px-6 font-mono text-xs">
                      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>{sup.contact || '-'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{sup.address || '-'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-semibold text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 my-0.5 border border-slate-200/40 dark:border-slate-700/40">
                        <Boxes className="h-3.5 w-3.5 text-slate-400" />
                        <span>{sup.suppliedProducts || '-'}</span>
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          id={`edit-sup-btn-${sup.id}`}
                          onClick={() => openEditModal(sup)}
                          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
                          title="Ubah Supplier"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          id={`delete-sup-btn-${sup.id}`}
                          onClick={() => onDeleteSupplier(sup.id)}
                          className="p-2 rounded-xl border border-red-100 dark:border-red-950 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-500 hover:text-red-600 transition-all cursor-pointer"
                          title="Hapus Supplier"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 text-xs font-semibold">
                    Supplier tidak ditemukan atau kosong.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Supplier CRUD Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-blue-600" />
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
                  {isEdit ? 'Ubah Profil Supplier' : 'Tambah Supplier Baru'}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Nama Badan Swasta / Supplier <span className="text-red-500">*</span>
                </label>
                <input
                  id="sup-name-input"
                  type="text"
                  required
                  placeholder="Contoh: PT Sumber Pakan Sejahtera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Kontak Personel / HP
                </label>
                <input
                  id="sup-contact-input"
                  type="text"
                  placeholder="Contoh: 0812-3213-3333 (Bpk. Agus)"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Alamat Pabrik / Gudang
                </label>
                <textarea
                  id="sup-address-input"
                  rows={2}
                  placeholder="Tulis alamat logistik penyuplai..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Produk / Komoditas Yang Disuplai <span className="text-red-500">*</span>
                </label>
                <input
                  id="sup-items-input"
                  type="text"
                  required
                  placeholder="Contoh: Bahan Sembako, Kopi robusta, Gula aren"
                  value={suppliedProducts}
                  onChange={(e) => setSuppliedProducts(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  id="save-supplier-modal-submit"
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-xs hover:bg-blue-500 shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  {isEdit ? 'Simpan' : 'Tambah'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
