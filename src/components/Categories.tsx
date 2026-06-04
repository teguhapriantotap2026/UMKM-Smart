import React, { useState } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Tag, 
  FolderPlus,
  X,
  Search
} from 'lucide-react';
import { Category } from '../types';

interface CategoriesProps {
  categories: Category[];
  onAddCategory: (name: string, description: string) => Promise<void>;
  onEditCategory: (id: string, name: string, description: string) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
}

export default function Categories({
  categories,
  onAddCategory,
  onEditCategory,
  onDeleteCategory
}: CategoriesProps) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState('');
  
  // Form fields
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Search filter
  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setIsEdit(false);
    setCurrentId('');
    setCatName('');
    setCatDesc('');
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setIsEdit(true);
    setCurrentId(cat.id);
    setCatName(cat.name);
    setCatDesc(cat.description);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;

    if (isEdit) {
      await onEditCategory(currentId, catName, catDesc);
    } else {
      await onAddCategory(catName, catDesc);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Manajemen Kategori</h2>
          <p className="text-xs text-slate-500">Kelompokkan produk jualan agar pencatatan stok dan POS terklasifikasi rapi.</p>
        </div>
        <button
          id="add-category-btn"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium text-sm transition-all duration-200 shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        {/* Filter bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="search-category-input"
              type="text"
              placeholder="Cari kategori produk..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
            />
          </div>
        </div>

        {/* Categories Grid Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/40 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                <th className="py-3.5 px-6">Nama Kategori</th>
                <th className="py-3.5 px-6">Deskripsi Keterangan</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs md:text-sm">
              {filteredCategories.length > 0 ? (
                filteredCategories.map(cat => (
                  <tr key={cat.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                    <td className="py-4 px-6 font-bold flex items-center gap-2.5 text-slate-900 dark:text-slate-100">
                      <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-slate-800 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                        <Tag className="h-4 w-4" />
                      </div>
                      <span>{cat.name}</span>
                    </td>
                    <td className="py-4 px-6 text-slate-500 dark:text-slate-400 max-w-sm truncate">
                      {cat.description || '-'}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          id={`edit-cat-btn-${cat.id}`}
                          onClick={() => openEditModal(cat)}
                          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
                          title="Ubah Kategori"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          id={`delete-cat-btn-${cat.id}`}
                          onClick={() => onDeleteCategory(cat.id)}
                          className="p-2 rounded-xl border border-red-100 dark:border-red-950 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-500 hover:text-red-600 transition-all cursor-pointer"
                          title="Hapus Kategori"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-slate-500 text-xs font-semibold">
                    Kategori tidak ditemukan atau kosong.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Categories CRUD Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <FolderPlus className="h-5 w-5 text-blue-600" />
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
                  {isEdit ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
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
                  Nama Kategori <span className="text-red-500">*</span>
                </label>
                <input
                  id="cat-name-input-field"
                  type="text"
                  required
                  placeholder="Contoh: Kuliner, Makanan Tradisional"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-850 text-xs rounded-xl border border-slate-200 dark:border-slate-750 text-slate-850 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Deskripsi Keterangan
                </label>
                <textarea
                  id="cat-desc-input-field"
                  rows={3}
                  placeholder="Tulis detail singkat dari kategori..."
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-855 text-xs rounded-xl border border-slate-200 dark:border-slate-755 text-slate-850 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans resize-none"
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
                  id="save-category-modal-submit"
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-xs hover:bg-blue-500 shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  {isEdit ? 'Simpan Perubahan' : 'Tambah Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
