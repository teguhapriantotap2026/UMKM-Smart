import { useState, useEffect } from 'react';
import { 
  Package, 
  Users, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle, 
  Sparkles, 
  Send, 
  Loader2, 
  RefreshCcw,
  ShoppingBag,
  Award,
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import { Product, Customer, Sale, StoreSettings } from '../types';

interface DashboardProps {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  settings: StoreSettings;
  userName: string;
}

export default function Dashboard({ products, customers, sales, settings, userName }: DashboardProps) {
  // AI assistant state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [suggestedPrompts] = useState([
    'Beri saran strategi optimasi stok barang tipis',
    'Bagaimana cara menaikkan margin laba jual kuliner?',
    'Buat analisis produk terlaris bulan ini',
    'Tips manajemen kas operasional mingguan'
  ]);

  // Compute stats on the fly
  const totalProducts = products.length;
  const totalCustomers = customers.length;
  const totalSales = sales.length;

  // Let's filter today's sales
  const todayStr = '2026-06-01'; // Simulated current date according to local time
  const todaySales = sales.filter(s => s.date.startsWith(todayStr));
  const revenueToday = todaySales.reduce((sum, s) => sum + s.grandTotal, 0);

  // Let's filter current month's sales (2026-06 or 2026-05 depending on date)
  const currentMonthStr = '2026-06';
  const monthSales = sales.filter(s => s.date.startsWith(currentMonthStr));
  const revenueMonth = monthSales.reduce((sum, s) => sum + s.grandTotal, 0);

  // Low stock notice
  const lowStockProducts = products.filter(p => p.stock <= 5);

  // Top products calculation
  const productSalesMap: Record<string, { name: string, quantity: number, revenue: number }> = {};
  sales.forEach(sale => {
    sale.items.forEach(item => {
      if (!productSalesMap[item.product_id]) {
        productSalesMap[item.product_id] = { name: item.product_name, quantity: 0, revenue: 0 };
      }
      productSalesMap[item.product_id].quantity += item.quantity;
      productSalesMap[item.product_id].revenue += item.quantity * item.sellPrice;
    });
  });

  const sortedTopProducts = Object.values(productSalesMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  // Daily Sales Chart Points (Last 7 Days)
  const days = ['26 Mei', '27 Mei', '28 Mei', '29 Mei', '30 Mei', '31 Mei', '01 Jun'];
  const dailyRevenues = [
    0, // 26 Mei
    0, // 27 Mei
    88000, // 28 Mei (sale_1)
    0, // 29 Mei
    154000, // 30 Mei (sale_2)
    0, // 31 Mei
    225500 // 01 Jun (sale_3 + sale_4 = 33000 + 192500)
  ];
  const maxRevenue = Math.max(...dailyRevenues, 100000);

  // Monthly Sales Chart Points
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];
  const monthlyRevenues = [
    1200000,
    1800000,
    1500000,
    2200000,
    242000, // May simulated total with current sales (sale_1 + sale_2)
    225500  // Jun simulated total with today's sales (sale_3 + sale_4)
  ];
  const maxMonthlyRevenue = Math.max(...monthlyRevenues, 500000);

  // Trigger default AI advice on load
  useEffect(() => {
    fetchAiAdvice('Buat rekomendasi ringkas optimal untuk performa UMKM hari ini.');
  }, [products.length, sales.length]);

  const fetchAiAdvice = async (customPrompt?: string) => {
    const promptToSend = customPrompt || aiPrompt;
    if (!promptToSend.trim()) return;

    setLoadingAi(true);
    try {
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          context: {
            storeName: settings.storeName,
            totalProducts,
            totalCustomers,
            totalSales,
            revenueToday,
            revenueMonth,
            lowStockItems: lowStockProducts.map(p => ({ name: p.name, stock: p.stock })),
            topProducts: sortedTopProducts,
            ownerName: 'Teguh Aprianto'
          }
        })
      });
      const data = await response.json();
      if (data.success) {
        setAiResponse(data.advice);
      } else {
        setAiResponse('Gagal menghubungi asisten AI: ' + data.message);
      }
    } catch (err: any) {
      setAiResponse('Error memproses data analitik AI: ' + err.message);
    } finally {
      setAiLoadingFinished();
    }
  };

  const setAiLoadingFinished = () => {
    setLoadingAi(false);
  };

  return (
    <div className="space-y-6">
      {/* Banner Sapaan Teguh Aprianto */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white p-7 shadow-lg shadow-blue-500/10">
        <div className="absolute right-0 bottom-0 top-0 opacity-10 flex items-center justify-center p-8 pointer-events-none">
          <Sparkles className="h-44 w-44" />
        </div>
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold backdrop-blur-md mb-3 text-blue-100 font-display">
            <Sparkles className="h-3.5 w-3.5 text-yellow-300 animate-pulse" />
            Asisten Bisnis Cerdas Aktif
          </span>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight font-display">
            Halo, {userName}!
          </h2>
          <p className="mt-2 text-sm md:text-base text-blue-100 font-medium leading-relaxed font-sans">
            Selamat datang di <span className="font-bold">UMKM Smart Apps</span>. Berikut adalah rangkuman performa usaha <span className="underline decoration-yellow-400 font-bold decoration-2">{settings.storeName}</span> hari ini. Semua data tersinkronisasi secara aman.
          </p>
        </div>
      </div>

      {/* METRIC CARD PANEL */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Produk */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm transition-transform hover:-translate-y-0.5 duration-200">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-display">Total Produk</span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-display mt-1">{totalProducts}</h3>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-1 font-sans">Item teregistrasi</span>
          </div>
          <div className="h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Package className="h-5 w-5" />
          </div>
        </div>

        {/* Total Pelanggan */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm transition-transform hover:-translate-y-0.5 duration-200">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-display">Pelanggan</span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-display mt-1">{totalCustomers}</h3>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block mt-1 font-sans">+1 Baru hari ini</span>
          </div>
          <div className="h-11 w-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Pendapatan Hari Ini */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm transition-transform hover:-translate-y-0.5 duration-200 col-span-2 sm:col-span-1">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-450 dark:text-slate-500 tracking-wider font-display text-blue-600 dark:text-blue-400">Kas Hari Ini</span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-display mt-1">Rp {revenueToday.toLocaleString('id-ID')}</h3>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-1 font-sans">{todaySales.length} transaksi lunas</span>
          </div>
          <div className="h-11 w-11 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* Pendapatan Bulan Ini */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm transition-transform hover:-translate-y-0.5 duration-200 col-span-2 sm:col-span-1">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider font-display">Bulan Berjalan</span>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-display mt-1">Rp {revenueMonth.toLocaleString('id-ID')}</h3>
            <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold block mt-1 font-sans">Target 80% tercapai</span>
          </div>
          <div className="h-11 w-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* MID PANEL: CHARTS & NOTIFICATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Grafik Penjualan Harian */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base font-display">Grafik Penjualan Harian</h3>
              <p className="text-xs text-slate-500 font-sans">Omset harian (7 Hari Terakhir)</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full bg-blue-600" />
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono font-semibold">Rupiah (Rp)</span>
            </div>
          </div>

          {/* Elegant Inline Custom Chart representation */}
          <div className="h-60 flex flex-col justify-between">
            {/* Chart Area */}
            <div className="relative flex-1 flex items-end gap-3 md:gap-6 pt-3 border-b border-slate-200/60 dark:border-slate-800/80">
              {/* Dynamic gridlines lines layout */}
              <div className="absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between opacity-30 dark:opacity-15 pointer-events-none">
                <div className="border-t border-dashed border-slate-400 text-[10px] text-slate-400 dark:text-slate-400 h-0" />
                <div className="border-t border-dashed border-slate-400 text-[10px] text-slate-400 h-0" />
                <div className="border-t border-dashed border-slate-400 text-[10px] text-slate-400 h-0" />
              </div>

              {/* Columns rendering */}
              {dailyRevenues.map((rev, idx) => {
                const heightPercent = Math.max(10, Math.floor((rev / maxRevenue) * 85));
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end z-10 font-sans">
                    {/* Tooltip on hover */}
                    <div className="absolute bottom-full mb-1 bg-slate-950/90 text-white text-[10px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-md z-50">
                      Rp {rev.toLocaleString('id-ID')}
                    </div>
                    {/* Visual Bar element */}
                    <div 
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full max-w-[28px] rounded-t-lg transition-all duration-500 ${
                        rev > 0 
                          ? 'bg-gradient-to-t from-blue-600 to-blue-400 group-hover:from-blue-500 group-hover:to-blue-300 shadow-md shadow-blue-500/10' 
                          : 'bg-slate-100 dark:bg-slate-800/80'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* Labels under graph */}
            <div className="flex items-center gap-3 md:gap-6 pt-2.5">
              {days.map((day, idx) => (
                <span key={idx} className="flex-1 text-center text-[10px] font-semibold text-slate-400 font-mono truncate">
                  {day}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Notifikasi Stok Menipis (Zona Merah) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500 animate-pulse animate-duration-1000" />
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm font-display">Peringatan Stok Menipis</h3>
            </div>
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40 font-mono">
              {lowStockProducts.length} Pcs
            </span>
          </div>

          <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100/45 dark:border-amber-900/20 text-xs font-sans">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{p.name}</p>
                    <span className="text-[10px] text-slate-500 font-mono">SKU: {p.sku}</span>
                  </div>
                  <div className="text-right pl-3">
                    <span className={`inline-block px-2.5 py-1 rounded-full font-mono font-bold text-xs ${
                      p.stock === 0
                        ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
                    }`}>
                      Stok: {p.stock}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-500 font-medium font-sans">
                Sempurna! Semua stok barang aman (di atas batas minimal).
              </div>
            )}
          </div>
        </div>
      </div>

      {/* LOWER PANEL: AI ADVISOR & TOP SALES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Gemini AI Smart Advisor */}
        <div id="ai-assistant-card" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm lg:col-span-2 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/80 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-blue-600 dark:bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Sparkles className="h-5 w-5 text-yellow-300" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-1.5 font-display">
                  Gemini Smart Assistant
                </h3>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider font-mono">AI Analitik & Konsultasi UMKM</p>
              </div>
            </div>
            <button 
              onClick={() => fetchAiAdvice('Audit performa stock dan target laba rugi bulanan terbaru')}
              disabled={loadingAi}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 shrink-0 cursor-pointer disabled:opacity-50"
              title="Refresh Analitik AI"
            >
              <RefreshCcw className="h-4 w-4" />
            </button>
          </div>

          {/* Output Display */}
          <div className="flex-1 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 min-h-[160px] max-h-[300px] overflow-y-auto mb-4 text-xs md:text-sm leading-relaxed text-slate-700 dark:text-slate-300 font-sans whitespace-pre-wrap">
            {loadingAi ? (
              <div className="flex flex-col items-center justify-center py-10 space-y-3">
                <Loader2 className="h-7 w-7 text-blue-600 animate-spin" />
                <p className="text-xs text-slate-500 font-medium">Asisten sedang mengaudit omset & menganalisis probabilitas laba...</p>
              </div>
            ) : (
              aiResponse || 'Silakan pilih prompt di bawah atau ketik kustom pertanyaan Anda.'
            )}
          </div>

          {/* Quick Prompts List */}
          <div className="mb-4">
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider font-mono mb-2">Preset Pertanyaan Praktis</p>
            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((p, idx) => (
                <button
                  id={`ai-suggestion-btn-${idx}`}
                  key={idx}
                  onClick={() => fetchAiAdvice(p)}
                  disabled={loadingAi}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-blue-50 dark:bg-slate-800/80 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl text-[11px] font-semibold text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50 transition-colors duration-150 cursor-pointer text-left leading-tight"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Input Prompt Section */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              fetchAiAdvice();
            }}
            className="flex items-center gap-2"
          >
            <input
              id="ai-prompt-input-field"
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Tanya asisten AI (contoh: Bagaimana menaikkan margin laba Kopi Aren?)"
              className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-sans"
              disabled={loadingAi}
            />
            <button
              id="ai-submit-prompt-btn"
              type="submit"
              disabled={loadingAi || !aiPrompt.trim()}
              className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-colors duration-150 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Top 5 Best Sellers List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2 font-display">
                <Award className="h-5 w-5 text-yellow-500" />
                Produk Terlaris
              </h3>
              <span className="text-[10px] text-slate-400 font-semibold font-mono">Bulan Ini</span>
            </div>

            <div className="space-y-3">
              {sortedTopProducts.length > 0 ? (
                sortedTopProducts.map((p, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="min-w-0 flex-1 flex items-center gap-2.5">
                      <div className="h-6 w-6 rounded-md bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 text-xs font-bold font-mono flex items-center justify-center">
                        #{idx + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{p.name}</p>
                        <span className="text-[10px] text-slate-400 font-mono">Omset: Rp {p.revenue.toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                    <div className="text-right pl-3 font-mono font-bold text-xs text-slate-800 dark:text-slate-200">
                      {p.quantity} Pcs
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs text-slate-400">
                  Belum ada transaksi penjualan terekam harian.
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-400 text-center font-mono font-medium">
            Telah memenuhi pemenuhan data POS Real-time
          </div>
        </div>
      </div>
    </div>
  );
}
