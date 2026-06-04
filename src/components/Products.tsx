import React, { useState } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  Barcode, 
  Image as ImageIcon,
  X,
  PackageCheck
} from 'lucide-react';
import { Product, Category, UserRole } from '../types';

interface ProductsProps {
  products: Product[];
  categories: Category[];
  userRole: UserRole;
  onAddProduct: (productData: Omit<Product, 'id'>) => Promise<void>;
  onEditProduct: (id: string, productData: Omit<Product, 'id'>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
}

export default function Products({
  products,
  categories,
  userRole,
  onAddProduct,
  onEditProduct,
  onDeleteProduct
}: ProductsProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState('');

  // Form Fields
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [buyPrice, setBuyPrice] = useState(0);
  const [sellPrice, setSellPrice] = useState(0);
  const [stock, setStock] = useState(0);
  const [catId, setCatId] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [barcode, setBarcode] = useState('');
  const [sku, setSku] = useState('');

  // Search & Filter Products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.barcode.includes(search) || 
                          p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'All' || p.category_id === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const openAddModal = () => {
    setIsEdit(false);
    setCurrentId('');
    setProdName('');
    setProdDesc('');
    setBuyPrice(0);
    setSellPrice(0);
    setStock(0);
    setCatId(categories[0]?.id || '');
    setPhotoUrl('');
    setBarcode(`899${Math.floor(100000000 + Math.random() * 900000000)}`);
    setSku(`SKU-${Date.now().toString().slice(-6).toUpperCase()}`);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setIsEdit(true);
    setCurrentId(p.id);
    setProdName(p.name);
    setProdDesc(p.description);
    setBuyPrice(p.buyPrice);
    setSellPrice(p.sellPrice);
    setStock(p.stock);
    setCatId(p.category_id);
    setPhotoUrl(p.photoUrl);
    setBarcode(p.barcode);
    setSku(p.sku);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !catId) return;

    const dataPayload = {
      name: prodName,
      description: prodDesc,
      buyPrice: Number(buyPrice),
      sellPrice: Number(sellPrice),
      stock: Number(stock),
      category_id: catId,
      photoUrl: photoUrl || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=200',
      barcode,
      sku
    };

    if (isEdit) {
      await onEditProduct(currentId, dataPayload);
    } else {
      await onAddProduct(dataPayload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Manajemen Produk</h2>
          <p className="text-xs text-slate-500">Kelola informasi barang, harga beli, harga jual, dan kontrol persediaan stok toko.</p>
        </div>
        {(userRole === 'admin' || userRole === 'owner') && (
          <button
            id="add-product-btn"
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium text-sm transition-all duration-200 shadow-md shadow-blue-500/10 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Produk</span>
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        {/* Search, filters, category selectors */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="search-product"
              type="text"
              placeholder="Cari produk berdasarkan nama, barcode, SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              id="filter-category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans cursor-pointer flex-1 md:flex-initial"
            >
              <option value="All">Semua Kategori</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Products Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/40 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                <th className="py-3.5 px-6">Informasi Produk</th>
                <th className="py-3.5 px-6">Kategori</th>
                <th className="py-3.5 px-6">Harga Beli</th>
                <th className="py-3.5 px-6">Harga Jual</th>
                <th className="py-3.5 px-6">Stok Sisa</th>
                <th className="py-3.5 px-6">Barcode / SKU</th>
                {(userRole === 'admin' || userRole === 'owner') && <th className="py-3.5 px-6 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs md:text-sm">
              {filteredProducts.length > 0 ? (
                filteredProducts.map(prod => {
                  const catObj = categories.find(c => c.id === prod.category_id);
                  const isOutOfStock = prod.stock <= 0;
                  const isLowStock = prod.stock > 0 && prod.stock <= 5;

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                      <td className="py-4 px-6 font-bold text-slate-900 dark:text-slate-100">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.photoUrl}
                            alt={prod.name}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 rounded-xl object-cover border border-slate-200 dark:border-slate-800 bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 dark:text-slate-100 leading-snug truncate max-w-xs">{prod.name}</p>
                            <span className="text-[10px] text-slate-400 font-mono font-medium block mt-0.5 max-w-xs truncate">{prod.description || 'Tidak ada keterangan deskripsi'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-xs font-semibold text-slate-600 dark:text-slate-400">
                        <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/40 dark:border-slate-700/40">
                          {catObj ? catObj.name : 'Unknown Kategori'}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono font-semibold text-slate-500">
                        {prod.buyPrice > 0 ? `Rp ${prod.buyPrice.toLocaleString('id-ID')}` : '- (Jasa)'}
                      </td>
                      <td className="py-4 px-6 font-mono font-bold text-blue-600 dark:text-blue-400">
                        Rp {prod.sellPrice.toLocaleString('id-ID')}
                      </td>
                      <td className="py-4 px-6 pl-8">
                        <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full font-mono font-bold text-xs ${
                          isOutOfStock 
                            ? 'bg-red-50 dark:bg-red-950/40 text-red-650 dark:text-red-400 border border-red-200/30'
                            : isLowStock
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/30 font-bold'
                            : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/30'
                        }`}>
                          {prod.stock} Pcs
                        </span>
                      </td>
                      <td className="py-4 px-6 min-w-[140px]">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-mono text-slate-400">SKU: <span className="font-semibold text-slate-600 dark:text-slate-300">{prod.sku}</span></span>
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 py-0.5 px-1.5 rounded-md w-fit">
                            <Barcode className="h-3.5 w-3.5" />
                            {prod.barcode}
                          </span>
                        </div>
                      </td>
                      {(userRole === 'admin' || userRole === 'owner') && (
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              id={`edit-prod-btn-${prod.id}`}
                              onClick={() => openEditModal(prod)}
                              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
                              title="Ubah Produk"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              id={`delete-prod-btn-${prod.id}`}
                              onClick={() => onDeleteProduct(prod.id)}
                              className="p-2 rounded-xl border border-red-100 dark:border-red-950 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-500 hover:text-red-650 transition-all cursor-pointer"
                              title="Hapus Produk"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 text-xs font-semibold">
                    Produk tidak ditemukan atau kosong.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product CRUD Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-xl my-8">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <PackageCheck className="h-5 w-5 text-blue-600" />
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
                  {isEdit ? 'Ubah Informasi Produk' : 'Tambah Produk Baru'}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                    Nama Detail Produk <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-name-input"
                    type="text"
                    required
                    placeholder="Contoh: Kopi robusta Toraja Super Premium"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                    Deskripsi Singkat / Keterangan Varian
                  </label>
                  <textarea
                    id="prod-desc-input"
                    rows={2}
                    placeholder="Contoh: Sangrai tingkat medium-dark, rasa kuat wangi manis"
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                    Kategori <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="prod-category-select"
                    required
                    value={catId}
                    onChange={(e) => setCatId(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans cursor-pointer"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                    Jumlah Stok Tersedia
                  </label>
                  <input
                    id="prod-stock-input"
                    type="number"
                    min={0}
                    placeholder="0"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                    Harga Jual (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="prod-sell-price-input"
                    type="number"
                    min={1}
                    required
                    placeholder="Rp Jual"
                    value={sellPrice}
                    onChange={(e) => setSellPrice(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                    Harga Beli Pokok (Rp)
                  </label>
                  <input
                    id="prod-buy-price-input"
                    type="number"
                    min={0}
                    placeholder="Rp Beli Modal"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                    Barcode Produk
                  </label>
                  <div className="relative">
                    <Barcode className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="prod-barcode-input"
                      type="text"
                      placeholder="899..."
                      value={barcode}
                      onChange={(e) => setBarcode(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                    Format SKU
                  </label>
                  <input
                    id="prod-sku-input"
                    type="text"
                    placeholder="PROD-..."
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                    URL Foto / Gambar Produk
                  </label>
                  <div className="relative">
                    <ImageIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      id="prod-photourl-input"
                      type="url"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={photoUrl}
                      onChange={(e) => setPhotoUrl(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                    />
                  </div>
                </div>
              </div>

              {/* Barcode Mock Rendering in Dialog for aesthetic design requirement! */}
              <div className="mx-0.5 my-1.5 p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-250/20 dark:border-slate-700 rounded-2xl flex flex-col items-center">
                <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider mb-2 font-bold">Generated Barcode Visual</span>
                {/* Simulated vertical line stripes for barcode */}
                <div className="h-8 flex items-center gap-0.5 font-mono overflow-hidden">
                  <div className="w-1 bg-black dark:bg-white h-7" />
                  <div className="w-0.5 bg-black dark:bg-white h-7" />
                  <div className="w-[3px] bg-black dark:bg-white h-7" />
                  <div className="w-0.5 bg-black dark:bg-white h-7" />
                  <div className="w-1 bg-black dark:bg-white h-7" />
                  <div className="w-[2px] bg-black dark:bg-white h-7" />
                  <div className="w-[2px] bg-black dark:bg-white h-7" />
                  <div className="w-[3px] bg-black dark:bg-white h-7" />
                  <div className="w-0.5 bg-black dark:bg-white h-7" />
                  <div className="w-1 bg-black dark:bg-white h-7" />
                  <div className="w-[3px] bg-black dark:bg-white h-7" />
                  <div className="w-0.5 bg-black dark:bg-white h-7" />
                  <div className="w-1 bg-black dark:bg-white h-7" />
                  <div className="w-0.5 bg-black dark:bg-white h-7" />
                  <div className="w-[3px] bg-black dark:bg-white h-7" />
                  <div className="w-0.5 bg-black dark:bg-white h-7" />
                </div>
                <span className="text-[10px] font-mono tracking-wider font-bold text-slate-700 dark:text-slate-200 mt-1.5">{barcode}</span>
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
                  id="save-product-modal-submit"
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-xs hover:bg-blue-500 shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  {isEdit ? 'Simpan Produk' : 'Buat Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
