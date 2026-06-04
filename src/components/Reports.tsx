import { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Percent, 
  ChevronRight, 
  Calendar,
  Layers,
  FileSpreadsheet,
  Download,
  CalendarCheck,
  ShoppingBag,
  Package,
  ArrowUpRight,
  ArrowDownLeft,
  FileText
} from 'lucide-react';
import { Sale, Purchase, Product, Category } from '../types';

interface ReportsProps {
  sales: Sale[];
  purchases: Purchase[];
  products: Product[];
  categories: Category[];
}

export default function Reports({ sales, purchases, products, categories }: ReportsProps) {
  // Report Tab: 'penjualan' | 'laba-rugi' | 'pembelian' | 'stok'
  const [activeSubTab, setActiveSubTab] = useState<'penjualan' | 'laba-rugi' | 'pembelian' | 'stok'>('penjualan');
  
  // Date filtration
  const [startDate, setStartDate] = useState('2026-05-01');
  const [endDate, setEndDate] = useState('2026-06-30');

  // Filter lists based on date
  const filteredSales = sales.filter(s => {
    const d = s.date.substring(0, 10);
    return d >= startDate && d <= endDate;
  });

  const filteredPurchases = purchases.filter(p => {
    const d = p.date.substring(0, 10);
    return d >= startDate && d <= endDate;
  });

  // 1. Calculations PENJUALAN
  const totalSalesRevenue = filteredSales.reduce((sum, s) => sum + s.grandTotal, 0);
  const totalSalesCount = filteredSales.length;
  const totalSaleDiscounts = filteredSales.reduce((sum, s) => sum + s.discount, 0);
  const totalSaleTax = filteredSales.reduce((sum, s) => sum + s.tax, 0);

  // 2. Calculations PEMBELIAN
  const totalPurchasesCost = filteredPurchases.reduce((sum, p) => sum + p.total, 0);

  // 3. Lab-Rugi calculations (Revenue - cost of goods sold modal)
  let cogsTotal = 0; // Cost of Goods Sold (Modal Beli)
  filteredSales.forEach(sale => {
    sale.items.forEach(itm => {
      const prod = products.find(p => p.id === itm.product_id);
      if (prod) {
        cogsTotal += itm.quantity * prod.buyPrice;
      }
    });
  });

  const grossProfit = totalSalesRevenue - cogsTotal;
  const netEarnings = grossProfit - totalSaleDiscounts; // Net after discounts applied

  // Export to Excel / CSV Simulator
  const handleExportCSV = (tableType: string) => {
    let csvContent = "";
    if (tableType === 'sales') {
      csvContent += "ID PENJUALAN,TANGGAL,PELANGGAN,METODE PEMBAYARAN,DISCOUNT,PAJAK,TOTAL PEMBAYARAN\n";
      filteredSales.forEach(s => {
        csvContent += `${s.id.toUpperCase()},${s.date.substring(0,10)},${s.customer_name},${s.paymentMethod},${s.discount},${s.tax},${s.grandTotal}\n`;
      });
    } else if (tableType === 'profit-loss') {
      csvContent += "PARAMETER INVESTASI KEUANGAN,NOMINAL RUPIAH\n";
      csvContent += `Total Pendapatan Kotor POS,${totalSalesRevenue}\n`;
      csvContent += `Biaya Pokok Ganti Modal (COGS),${cogsTotal}\n`;
      csvContent += `Total Subsidi Voucher Diskon,${totalSaleDiscounts}\n`;
      csvContent += `Laba Bersih Operasional,${netEarnings}\n`;
    } else if (tableType === 'stocks') {
      csvContent += "ID BARANG,SKU,NAMA PRODUK,HARGA BELI,HARGA JUAL,STOK SEKARANG,POTENSI NILAI TOKO\n";
      products.forEach(p => {
        csvContent += `${p.id},${p.sku},${p.name},${p.buyPrice},${p.sellPrice},${p.stock},${p.stock * p.sellPrice}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_${tableType}_UMKM_Smart.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Pusat Laporan & Audit Keuangan</h2>
          <p className="text-xs text-slate-500">Analisis rasio perputaran modal, laba bersih, kerugian usaha, dan neraca stok berjalan.</p>
        </div>

        {/* Date Filters Dashboard wide */}
        <div className="flex items-center gap-2 shrink-0 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-2 rounded-2xl text-xs font-semibold">
          <Calendar className="h-4 w-4 text-slate-400" />
          <input
            id="report-start-date"
            type="date"
            className="bg-transparent text-slate-700 dark:text-slate-205 outline-hidden font-mono"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <span className="text-slate-400">s/d</span>
          <input
            id="report-end-date"
            type="date"
            className="bg-transparent text-slate-700 dark:text-slate-205 outline-hidden font-mono"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      {/* SUB PANELS CONTROLLERS */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800 pb-1">
        {[
          { id: 'penjualan', label: 'Laporan Penjualan', icon: TrendingUp },
          { id: 'laba-rugi', label: 'Laporan Laba Rugi', icon: BarChart3 },
          { id: 'pembelian', label: 'Bahan Baku & Pembelian', icon: ShoppingBag },
          { id: 'stok', label: 'Stok Sisa & Aset Toko', icon: Package }
        ].map(tb => {
          const IconC = tb.icon;
          const isAct = activeSubTab === tb.id;
          return (
            <button
              id={`report-tab-btn-${tb.id}`}
              key={tb.id}
              onClick={() => setActiveSubTab(tb.id as any)}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-2 cursor-pointer ${
                isAct
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-805'
              }`}
            >
              <IconC className="h-4 w-4" />
              <span>{tb.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: 1. PENJUALAN */}
      {activeSubTab === 'penjualan' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold font-mono">Frekuensi Sales</span>
              <p className="text-xl font-bold text-slate-800 dark:text-white mt-1">{totalSalesCount} Transaksi</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold font-mono">Kotor (Revenue)</span>
              <p className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1 font-mono">Rp {totalSalesRevenue.toLocaleString('id-ID')}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold font-mono">Subsidi Diskon</span>
              <p className="text-xl font-bold text-red-500 mt-1 font-mono">Rp {totalSaleDiscounts.toLocaleString('id-ID')}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-bold font-mono">Pajak PPN (11%)</span>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 font-mono">Rp {totalSaleTax.toLocaleString('id-ID')}</p>
            </div>
          </div>

          {/* Detailed table of transactions with EXPORT Trigger */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Daftar Audit Mutasi Transaksi POS</h3>
              <button
                id="export-sales-csv"
                onClick={() => handleExportCSV('sales')}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-blue-200 dark:border-slate-800 bg-blue-50/20 hover:bg-blue-50 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Export CSV Excel</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/40 text-[10px] font-mono font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="py-3 px-4">Invoice</th>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Pelanggan</th>
                    <th className="py-3 px-4">Cara Bayar</th>
                    <th className="py-3 px-4">Diskon</th>
                    <th className="py-3 px-4">Pajak</th>
                    <th className="py-3 px-4 text-right">Total Akhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {filteredSales.length > 0 ? (
                    filteredSales.map(sal => (
                      <tr key={sal.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                        <td className="py-3.5 px-4 font-mono font-bold uppercase text-slate-900 dark:text-slate-100">{sal.id}</td>
                        <td className="py-3.5 px-4 font-mono text-[10px]">{new Date(sal.date).toLocaleDateString('id-ID')}</td>
                        <td className="py-3.5 px-4 font-bold">{sal.customer_name}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-1.5 py-0.5 rounded-sm bg-blue-50 dark:bg-slate-800 text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400">
                            {sal.paymentMethod}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-red-500">-Rp {sal.discount.toLocaleString('id-ID')}</td>
                        <td className="py-3.5 px-4 font-mono text-emerald-600 text-[10px]">Rp {sal.tax.toLocaleString('id-ID')}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">Rp {sal.grandTotal.toLocaleString('id-ID')}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold text-xs">
                        Tidak ada transaksi penjualan dalam rentang tanggal ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 2. LABA RUGI */}
      {activeSubTab === 'laba-rugi' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-3xl bg-blue-50/20 dark:bg-slate-900 border border-blue-200/40 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider font-mono">Pendapatan Kotor Kas POS</span>
                <p className="text-xl font-mono font-bold text-slate-800 dark:text-slate-100 mt-1">Rp {totalSalesRevenue.toLocaleString('id-ID')}</p>
              </div>
              <ArrowUpRight className="h-6 w-6 text-blue-500 shrink-0" />
            </div>

            <div className="p-5 rounded-3xl bg-amber-50/20 dark:bg-slate-900 border border-amber-200/40 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider font-mono">Harga Pokok Restock (COGS)</span>
                <p className="text-xl font-mono font-bold text-amber-600 dark:text-amber-400 mt-1">Rp {cogsTotal.toLocaleString('id-ID')}</p>
              </div>
              <ArrowDownLeft className="h-6 w-6 text-amber-500 shrink-0" />
            </div>

            <div className="p-5 rounded-3xl bg-emerald-50/20 dark:bg-slate-900 border border-emerald-250/30 dark:border-slate-800 flex items-center justify-between col-span-1 sm:col-span-1">
              <div>
                <span className="text-[10px] font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider font-mono">Laba Bersih Operasional</span>
                <p className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1">Rp {netEarnings.toLocaleString('id-ID')}</p>
              </div>
              <TrendingUp className="h-6 w-6 text-emerald-500 shrink-0 animate-pulse" />
            </div>
          </div>

          {/* Multi items calculation row detail */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xs max-w-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-150/60 dark:border-slate-800 mb-5">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Audit Neraca Laporan Laba Rugi</h3>
              <button
                id="export-loss-csv"
                onClick={() => handleExportCSV('profit-loss')}
                className="text-xs font-bold text-blue-600 hover:text-blue-500 cursor-pointer"
              >
                Unduh PDF Struk
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center text-slate-600 dark:text-slate-350">
                <span>(+) Akumulasi Omset Penjualan POS</span>
                <strong className="font-mono text-slate-800 dark:text-slate-100 font-bold">Rp {totalSalesRevenue.toLocaleString('id-ID')}</strong>
              </div>

              <div className="flex justify-between items-center text-slate-600 dark:text-slate-350">
                <span>(-) Harga Pokok Pembelian Unit Terjual (COGS)</span>
                <strong className="font-mono text-amber-500">- Rp {cogsTotal.toLocaleString('id-ID')}</strong>
              </div>

              <div className="flex justify-between items-center text-slate-600 dark:text-slate-350">
                <span>(-) Klaim Bonus & Potongan Voucher Diskon</span>
                <strong className="font-mono text-red-500">- Rp {totalSaleDiscounts.toLocaleString('id-ID')}</strong>
              </div>

              <div className="my-2 border-t border-dashed border-slate-250 dark:border-slate-800" />

              <div className="flex justify-between items-center text-sm font-bold text-slate-900 dark:text-slate-100">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Laba Bersih Riil Toko
                </span>
                <strong className="font-mono text-emerald-600 dark:text-emerald-400 text-base">
                  Rp {netEarnings.toLocaleString('id-ID')}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 3. PEMBELIAN */}
      {activeSubTab === 'pembelian' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-blue-50/20 dark:bg-slate-900 border border-blue-100/50 dark:border-slate-800 w-fit">
            <span className="text-[10px] text-slate-400 uppercase font-bold font-mono">Beban Pengadaan Bahan Baku (Modal)</span>
            <p className="text-lg font-mono font-bold text-slate-800 dark:text-slate-100 mt-1">Total: Rp {totalPurchasesCost.toLocaleString('id-ID')}</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">Daftar Riwayat Belanja Kas Toko</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/40 text-[10px] font-mono font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="py-3 px-4">ID Nota</th>
                    <th className="py-3 px-4">Tanggal Terdaftar</th>
                    <th className="py-3 px-4">Supplier Pengirim</th>
                    <th className="py-3 px-4 text-right">Total Kas Keluar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-705 dark:text-slate-350">
                  {filteredPurchases.length > 0 ? (
                    filteredPurchases.map(p => (
                      <tr key={p.id}>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white uppercase">{p.id}</td>
                        <td className="py-3 px-4 font-mono text-[10px]">{new Date(p.date).toLocaleDateString('id-ID')}</td>
                        <td className="py-3 px-4 font-bold">{p.supplier_name}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-950 dark:text-white">Rp {p.total.toLocaleString('id-ID')}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-405 text-xs">
                        Tidak ada log pengadaan restock yang terekam.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 4. STOK SISA & ASET */}
      {activeSubTab === 'stok' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-150/50 dark:border-slate-800 mb-4">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Evaluasi Aset Inventaris Toko berjalan</h3>
              <button
                id="export-stocks-csv"
                onClick={() => handleExportCSV('stocks')}
                className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-500 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Unduh Audit CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/40 text-[10px] font-mono font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                    <th className="py-3 px-4">SKU / Barcode</th>
                    <th className="py-3 px-4">Nama Produk</th>
                    <th className="py-3 px-4">Stok Sekarang</th>
                    <th className="py-3 px-4">Modal Unit</th>
                    <th className="py-3 px-4">Harga Jual Unit</th>
                    <th className="py-3 px-4 text-right">Potensi Nilai Jual Aset</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-350">
                  {products.map(p => {
                    const totalAssetVal = p.stock * p.sellPrice;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/20">
                        <td className="py-3.5 px-4 font-mono font-semibold text-[10px] text-slate-505">{p.sku}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white truncate max-w-xs">{p.name}</td>
                        <td className="py-3.5 px-4 font-mono">
                          <span className={`inline-block px-2 py-0.5 rounded font-bold text-[11px] ${
                            p.stock <= 3 
                              ? 'bg-red-50 text-red-600 dark:bg-red-950/20' 
                              : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                          }`}>
                            {p.stock} Unit
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-500">Rp {p.buyPrice.toLocaleString('id-ID')}</td>
                        <td className="py-3.5 px-4 font-mono text-blue-600 dark:text-blue-450 font-bold">Rp {p.sellPrice.toLocaleString('id-ID')}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">Rp {totalAssetVal.toLocaleString('id-ID')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
