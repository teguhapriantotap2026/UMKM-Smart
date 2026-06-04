import React, { useState } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  UserPlus, 
  Phone, 
  Mail, 
  MapPin, 
  X,
  History
} from 'lucide-react';
import { Customer, Sale } from '../types';

interface CustomersProps {
  customers: Customer[];
  sales: Sale[];
  onAddCustomer: (customerData: Omit<Customer, 'id'>) => Promise<void>;
  onEditCustomer: (id: string, customerData: Omit<Customer, 'id'>) => Promise<void>;
  onDeleteCustomer: (id: string) => Promise<void>;
}

export default function Customers({
  customers,
  sales,
  onAddCustomer,
  onEditCustomer,
  onDeleteCustomer
}: CustomersProps) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  // History detail modal state
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedCustHistory, setSelectedCustHistory] = useState<Customer | null>(null);

  // Search Filter (ignore walk-in from general list search if wanted, or include)
  const filteredCustomers = customers.filter(c => 
    c.id !== 'c_default' && (
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.address.toLowerCase().includes(search.toLowerCase())
    )
  );

  const openAddModal = () => {
    setIsEdit(false);
    setCurrentId('');
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setModalOpen(true);
  };

  const openEditModal = (c: Customer) => {
    setIsEdit(true);
    setCurrentId(c.id);
    setName(c.name);
    setPhone(c.phone);
    setEmail(c.email);
    setAddress(c.address);
    setModalOpen(true);
  };

  const openHistoryModal = (c: Customer) => {
    setSelectedCustHistory(c);
    setHistoryModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const dataPayload = { name, phone, email, address };

    if (isEdit) {
      await onEditCustomer(currentId, dataPayload);
    } else {
      await onAddCustomer(dataPayload);
    }
    setModalOpen(false);
  };

  // Get specific purchase invoices for a customer
  const getCustomerSales = (customerId: string) => {
    return sales.filter(s => s.customer_id === customerId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Manajemen Pelanggan</h2>
          <p className="text-xs text-slate-500">Rekam biodata pelanggan, nomor kontak, dan pantau histori riwayat pembelian transaksi POS.</p>
        </div>
        <button
          id="add-customer-btn"
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium text-sm transition-all duration-200 shadow-md shadow-blue-500/10 cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          <span>Tambah Pelanggan</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        {/* Search tool */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="search-customer"
              type="text"
              placeholder="Cari pelanggan berdasarkan nama, nomor HP, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
            />
          </div>
        </div>

        {/* Table of Customers */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/40 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
                <th className="py-3.5 px-6">Nama Lengkap</th>
                <th className="py-3.5 px-6">Kontak Nomor</th>
                <th className="py-3.5 px-6">Email</th>
                <th className="py-3.5 px-6">Alamat Rumah</th>
                <th className="py-3.5 px-6">History Belanja</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs md:text-sm">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map(cust => {
                  const custSales = getCustomerSales(cust.id);
                  const totalSpent = custSales.reduce((s, sal) => s + sal.grandTotal, 0);

                  return (
                    <tr key={cust.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-700 dark:text-slate-300">
                      <td className="py-4 px-6 font-bold text-slate-900 dark:text-slate-100">
                        {cust.name}
                      </td>
                      <td className="py-4 px-6 font-mono text-xs">
                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          <span>{cust.phone || '-'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          <span>{cust.email || '-'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{cust.address || '-'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <button
                          id={`hist-cust-btn-${cust.id}`}
                          onClick={() => openHistoryModal(cust)}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 font-bold font-mono text-[10px] uppercase border border-blue-100 dark:border-slate-700 transition cursor-pointer"
                        >
                          <History className="h-3.5 w-3.5" />
                          <span>{custSales.length} Transaksi</span>
                        </button>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            id={`edit-cust-btn-${cust.id}`}
                            onClick={() => openEditModal(cust)}
                            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
                            title="Ubah Pelanggan"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            id={`delete-cust-btn-${cust.id}`}
                            onClick={() => onDeleteCustomer(cust.id)}
                            className="p-2 rounded-xl border border-red-100 dark:border-red-950 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-500 hover:text-red-600 transition-all cursor-pointer"
                            title="Hapus Pelanggan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 text-xs font-semibold">
                    Pelanggan tidak ditemukan atau kosong.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-blue-600" />
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
                  {isEdit ? 'Ubah Informasi Pelanggan' : 'Tambah Pelanggan Baru'}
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
                  Nama Pelanggan <span className="text-red-500">*</span>
                </label>
                <input
                  id="cust-name-input"
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Nomor HP (WhatsApp)
                </label>
                <input
                  id="cust-phone-input"
                  type="text"
                  placeholder="Contoh: 081234567890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Email
                </label>
                <input
                  id="cust-email-input"
                  type="email"
                  placeholder="budi@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono mb-1.5">
                  Alamat Lengkap Rumah
                </label>
                <textarea
                  id="cust-address-input"
                  rows={2}
                  placeholder="Tulis alamat pelanggan..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans resize-none"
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
                  id="save-customer-modal-submit"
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

      {/* History Detail Modal (Simultaneous usage of multiple layouts is awesome detail) */}
      {historyModalOpen && selectedCustHistory && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-blue-600" />
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Riwayat Pembelian</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase font-mono mt-0.5">Pelanggan: {selectedCustHistory.name}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setHistoryModalOpen(false);
                  setSelectedCustHistory(null);
                }}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* List invoices */}
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {getCustomerSales(selectedCustHistory.id).length > 0 ? (
                getCustomerSales(selectedCustHistory.id).map(sale => (
                  <div key={sale.id} className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-150/50 dark:border-slate-800/85 text-xs text-slate-600 dark:text-slate-350 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-850 dark:text-slate-200 font-mono text-[10px] uppercase">{sale.id.toUpperCase()}</span>
                        <span className="px-1.5 py-0.5 rounded-sm bg-blue-100 text-blue-800 text-[8px] font-bold font-mono uppercase">{sale.paymentMethod}</span>
                      </div>
                      <p className="text-[10px] text-slate-400">{new Date(sale.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {sale.items.map((itm, i) => (
                          <span key={i} className="inline-block px-1.5 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 text-[9px] text-slate-500">
                            {itm.product_name} ({itm.quantity}x)
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right sm:pl-3">
                      <p className="text-[10px] text-slate-400">Total Nominal</p>
                      <p className="font-mono font-bold text-blue-600 dark:text-blue-400 text-sm mt-0.5">Rp {sale.grandTotal.toLocaleString('id-ID')}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs text-slate-500">
                  Belum ada transaksi terekam untuk pelanggan ini.
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => {
                  setHistoryModalOpen(false);
                  setSelectedCustHistory(null);
                }}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Tutup Histori
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
