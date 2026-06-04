import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Truck, 
  Package, 
  Calendar, 
  CheckCircle,
  ShoppingBag,
  FileText,
  X,
  Printer
} from 'lucide-react';
import { Purchase, Supplier, Product } from '../types';

interface PurchasesProps {
  purchases: Purchase[];
  suppliers: Supplier[];
  products: Product[];
  onAddPurchase: (purchaseData: any) => Promise<void>;
}

export default function Purchases({
  purchases,
  suppliers,
  products,
  onAddPurchase
}: PurchasesProps) {
  // Input Form States
  const [selectedSupplierId, setSelectedSupplierId] = useState(suppliers[0]?.id || '');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().substring(0, 10));
  
  // Array of items currently in the procurement bill list
  const [procureItems, setProcureItems] = useState<{ product_id: string; quantity: number; buyPrice: number }[]>([]);

  // Selected product input helper row
  const [tempProductId, setTempProductId] = useState(products[0]?.id || '');
  const [tempQty, setTempQty] = useState(1);
  const [tempPrice, setTempPrice] = useState(0);

  // States for invoice detail viewing
  const [selectedReceipt, setSelectedReceipt] = useState<Purchase | null>(null);

  // Auto populate cost price if change product in input row helper
  const handleProductChange = (prodId: string) => {
    setTempProductId(prodId);
    const prod = products.find(p => p.id === prodId);
    if (prod) {
      setTempPrice(prod.buyPrice);
    }
  };

  const addItemToBill = () => {
    if (!tempProductId) return;

    const prod = products.find(p => p.id === tempProductId);
    if (!prod) return;

    // Check if product is already added
    const existingIdx = procureItems.findIndex(i => i.product_id === tempProductId);
    if (existingIdx !== -1) {
      setProcureItems(procureItems.map((item, idx) => 
        idx === existingIdx 
          ? { ...item, quantity: item.quantity + tempQty, buyPrice: tempPrice }
          : item
      ));
    } else {
      setProcureItems([...procureItems, { product_id: tempProductId, quantity: tempQty, buyPrice: tempPrice }]);
    }
    
    // Refresh temp inputs
    setTempQty(1);
  };

  const removeItemFromBill = (index: number) => {
    setProcureItems(procureItems.filter((_, idx) => idx !== index));
  };

  const calculateTotal = () => {
    return procureItems.reduce((sum, item) => sum + item.buyPrice * item.quantity, 0);
  };

  const handleSubmitPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (procureItems.length === 0 || !selectedSupplierId) {
      alert('Mohon tambahkan minimal satu produk jualan untuk diproses.');
      return;
    }

    const payload = {
      supplier_id: selectedSupplierId,
      date: new Date(purchaseDate).toISOString(),
      items: procureItems
    };

    await onAddPurchase(payload);
    
    // Reset Form
    setProcureItems([]);
    alert('Pembelian stok barang berhasil terekam! Sisa stok diperbarui otomatis.');
  };

  const handlePrintReceipt = (purch: Purchase) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Bukti Pembelian Stok - UMKM Smart</title>
            <style>
              body { font-family: 'Courier New', monospace; font-size: 11px; padding: 15px; width: 65mm; margin: 0 auto; color: #000; }
              .text-center { text-align: center; }
              .bold { font-weight: bold; }
              .line { border-top: 1px dashed #000; margin: 5px 0; }
              table { width: 100%; border-collapse: collapse; }
              td { padding: 3px 0; }
              .header { font-size: 13px; font-weight: bold; margin-bottom: 2px; }
            </style>
          </head>
          <body>
            <div class="text-center header">BUKTI RESTOCK BARANG</div>
            <div class="text-center">UMKM SMART APPLET</div>
            <div class="line"></div>
            <div>BTI: ${purch.id.toUpperCase()}</div>
            <div>Tgl: ${new Date(purch.date).toLocaleDateString('id-ID')}</div>
            <div>Sup: ${purch.supplier_name}</div>
            <div class="line"></div>
            <table>
              <tbody>
                ${purch.items.map(itm => `
                  <tr>
                    <td>${itm.product_name}<br/>${itm.quantity} x Rp ${itm.buyPrice.toLocaleString('id-ID')}</td>
                    <td align="right" class="bold">Rp ${(itm.quantity * itm.buyPrice).toLocaleString('id-ID')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="line"></div>
            <div style="display:flex; justify-content:space-between;" class="bold">
              <span>TOTAL MODAL</span>
              <span>Rp ${purch.total.toLocaleString('id-ID')}</span>
            </div>
            <div class="line"></div>
            <div class="text-center" style="margin-top:10px;">[ STOK DIPERBARUI OTOMATIS ]</div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.onload = function() {
        printWindow.print();
        setTimeout(() => printWindow.close(), 500);
      };
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* LEFT FORM: INPUT RESTOCK */}
      <form onSubmit={handleSubmitPurchase} className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-5">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-bold text-slate-850 dark:text-slate-100">Input Pembelian Barang Baru (Restock)</h2>
        </div>

        {/* Supplier Selector Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Pilih Supplier Penyuplai</label>
            <div className="relative">
              <Truck className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <select
                id="purch-supplier-select"
                required
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden font-sans cursor-pointer"
              >
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Tanggal Input</label>
            <div className="relative">
              <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="purch-date-input"
                type="date"
                required
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden font-sans font-mono"
              />
            </div>
          </div>
        </div>

        <div className="my-1.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-150/60 dark:border-slate-800 space-y-3">
          <span className="text-[10px] font-bold text-slate-450 dark:text-slate-350 uppercase tracking-wider font-mono block">Tambah Rincian Item Barang</span>
          
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Nama Produk</label>
              <select
                id="purch-temp-product"
                value={tempProductId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden font-sans cursor-pointer"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (Stok: {p.stock})</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Harga Beli Modal (Rp)</label>
              <input
                id="purch-temp-price"
                type="number"
                min={0}
                placeholder="0"
                value={tempPrice}
                onChange={(e) => setTempPrice(Number(e.target.value))}
                className="w-full bg-white dark:bg-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden font-sans font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1">Qty Beli</label>
              <input
                id="purch-temp-qty"
                type="number"
                min={1}
                placeholder="1"
                value={tempQty}
                onChange={(e) => setTempQty(Number(e.target.value))}
                className="w-full bg-white dark:bg-slate-900 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden font-sans font-mono"
              />
            </div>

            <button
              id="purch-add-item-btn"
              type="button"
              onClick={addItemToBill}
              className="sm:col-span-2 py-2 bg-blue-600 text-white hover:bg-blue-500 font-bold text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer shadow-md shadow-blue-500/10 min-h-[36px]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah</span>
            </button>
          </div>
        </div>

        {/* Current Items Table in bill */}
        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
          {procureItems.length > 0 ? (
            procureItems.map((item, idx) => {
              const p = products.find(prod => prod.id === item.product_id);
              return (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{p ? p.name : 'Produk'}</p>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">Rp {item.buyPrice.toLocaleString('id-ID')} / Pcs</p>
                  </div>
                  <div className="flex items-center gap-5 shrink-0 pl-3">
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{item.quantity} Unit</span>
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">Rp {(item.quantity * item.buyPrice).toLocaleString('id-ID')}</span>
                    <button 
                      type="button"
                      onClick={() => removeItemFromBill(idx)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center text-xs text-slate-400 font-semibold border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              Rincian Nota Kosong. Tambah item barang belanja modal terlebih dahulu.
            </div>
          )}
        </div>

        {/* Total restock calculation summary */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-slate-800 dark:text-slate-100 font-sans">
          <div>
            <p className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Total Belanja Modal</p>
            <p className="text-xl font-bold font-mono text-blue-600 dark:text-blue-400 mt-0.5">Rp {calculateTotal().toLocaleString('id-ID')}</p>
          </div>
          <button
            id="purch-submit-bill-btn"
            type="submit"
            disabled={procureItems.length === 0}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <CheckCircle className="h-4.5 w-4.5" />
            <span>Simpan & Update Stok</span>
          </button>
        </div>
      </form>

      {/* RIGHT LIST: HISTORY RE-STOCKS */}
      <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FileText className="h-4.5 w-4.5 text-blue-600" />
            Riwayat Nota Pembelian Barang
          </h2>
        </div>

        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {purchases.length > 0 ? (
            purchases.map(p => (
              <div key={p.id} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800/80 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold font-mono text-[10px] text-slate-800 dark:text-slate-100 uppercase">{p.id}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{new Date(p.date).toLocaleDateString('id-ID')}</span>
                </div>
                <p className="text-[10px] text-slate-400 font-sans">Supplier: <strong className="text-slate-700 dark:text-slate-350">{p.supplier_name}</strong></p>
                
                {/* Expand sub list */}
                <div className="flex flex-wrap gap-1 my-1.5">
                  {p.items.map((itm, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-sm bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 text-[9px] text-slate-500 truncate max-w-[120px]">
                      {itm.product_name} ({itm.quantity}x)
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700/80 pt-2 mt-1">
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-300">Rp {p.total.toLocaleString('id-ID')}</span>
                  <button
                    id={`print-purch-btn-${p.id}`}
                    type="button"
                    onClick={() => handlePrintReceipt(p)}
                    className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 hover:text-blue-500 cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Resi</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              Belum ada pencatatan pembelian restock.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
