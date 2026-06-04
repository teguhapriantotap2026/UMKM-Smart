import { useState, useRef } from 'react';
import { 
  Search, 
  Trash2, 
  Printer, 
  QrCode, 
  CheckCircle, 
  Plus, 
  Minus, 
  Maximize2,
  Tag,
  CreditCard,
  User,
  ShoppingBag,
  Percent,
  X,
  FileSpreadsheet
} from 'lucide-react';
import { Product, Category, Customer, StoreSettings, Sale } from '../types';

interface POSProps {
  products: Product[];
  categories: Category[];
  customers: Customer[];
  settings: StoreSettings;
  onAddSale: (saleData: any) => Promise<Sale | undefined>;
}

export default function POS({ products, categories, customers, settings, onAddSale }: POSProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  
  // Sale Calculations State
  const [discountAmount, setDiscountAmount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(11); // 11% standard Indonesian PPN
  const [selectedCustomerId, setSelectedCustomerId] = useState('c_default');
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'Transfer Bank' | 'QRIS' | 'E-Wallet'>('Tunai');
  const [cashReceived, setCashReceived] = useState<number>(0);

  // States to control flow
  const [invoiceToPrint, setInvoiceToPrint] = useState<Sale | null>(null);
  const [processingTransaction, setProcessingTransaction] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  // Print ref for printing simulation
  const printAreaRef = useRef<HTMLDivElement>(null);

  // Filter products by category and search term
  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'All' || p.category_id === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.barcode === search || 
                          p.sku.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Cart operations
  const addToCart = (product: Product) => {
    if (product.stock <= 0 && product.category_id !== 'cat5') {
      alert('Maaf, Stok barang habis!');
      return;
    }
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock && product.category_id !== 'cat5') {
        alert('Stok yang tersisa tidak mencukupi!');
        return;
      }
      setCart(cart.map(item => 
        item.product.id === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, delta: number) => {
    const item = cart.find(i => i.product.id === productId);
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      removeFromCart(productId);
    } else {
      // Check stock limits
      if (delta > 0 && newQty > item.product.stock && item.product.category_id !== 'cat5') {
        alert('Batas stok terlampaui!');
        return;
      }
      setCart(cart.map(i => i.product.id === productId ? { ...i, quantity: newQty } : i));
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setDiscountAmount(0);
    setCashReceived(0);
  };

  // Calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.sellPrice * item.quantity, 0);
  const taxAmount = Math.round((cartSubtotal - discountAmount) * (taxPercent / 100));
  const grandTotal = Math.max(0, cartSubtotal - discountAmount + taxAmount);

  // QRIS simulated payload using amount and specific static hash format
  const getQrisSvgContent = (amount: number) => {
    const codeData = `00020101021138520014ID.CO.QRIS.WWW0215ID1020220314050510300303EMI52045999530336054${amount}5802ID5915UMKM_SMART_POS6007SEMARANG61055013262070703A016304FC7D`;
    // Create look of a dynamic nice standard QR Code svg with QRIS logo
    return (
      <svg className="w-48 h-48 mx-auto" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        {/* Draw a styled QRIS border */}
        <rect x="2" y="2" width="96" height="96" rx="4" fill="none" stroke="#005e82" strokeWidth="2" />
        <rect x="5" y="5" width="90" height="15" rx="2" fill="#005e82" />
        <text x="50" y="15" fill="#ffffff" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">QRIS PERSADA</text>
        
        {/* QR Core Blocks pattern mockup */}
        <rect x="15" y="28" width="20" height="20" fill="#000" />
        <rect x="18" y="31" width="14" height="14" fill="#fff" />
        <rect x="21" y="34" width="8" height="8" fill="#000" />

        <rect x="65" y="28" width="20" height="20" fill="#000" />
        <rect x="68" y="31" width="14" height="14" fill="#fff" />
        <rect x="71" y="34" width="8" height="8" fill="#000" />

        <rect x="15" y="68" width="20" height="20" fill="#000" />
        <rect x="18" y="71" width="14" height="14" fill="#fff" />
        <rect x="21" y="74" width="8" height="8" fill="#000" />

        {/* Scattered Mock QR Noise data */}
        <rect x="42" y="30" width="5" height="5" fill="#000" />
        <rect x="50" y="33" width="6" height="4" fill="#000" />
        <rect x="40" y="45" width="10" height="6" fill="#000" />
        <rect x="60" y="52" width="5" height="5" fill="#000" />
        <rect x="52" y="65" width="8" height="8" fill="#000" />
        <rect x="68" y="68" width="7" height="6" fill="#000" />
        <rect x="44" y="78" width="8" height="7" fill="#000" />
        <rect x="38" y="62" width="6" height="6" fill="#000" />
        <rect x="58" y="76" width="6" height="6" fill="#000" />
        
        <rect x="45" y="47" width="10" height="10" rx="1" fill="#e62e00" />
        <text x="50" y="54" fill="#ffffff" fontSize="6" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">GPN</text>
        
        <text x="50" y="94" fill="#8c8c8c" fontSize="4.5" fontFamily="monospace" textAnchor="middle">{codeData.slice(-16)}</text>
      </svg>
    );
  };

  // Submit Sale to local mock Database via Express Proxy
  const handleCheckoutSubmit = async () => {
    if (cart.length === 0) return;

    if (paymentMethod === 'Tunai' && cashReceived < grandTotal) {
      alert(`Uang tunai minimum yang harus dibayarkan adalah Rp ${grandTotal.toLocaleString('id-ID')}`);
      return;
    }

    setProcessingTransaction(true);
    try {
      const dbPayload = {
        customer_id: selectedCustomerId,
        discount: discountAmount,
        tax: taxAmount,
        paymentMethod,
        paymentStatus: 'Lunas',
        cashAmount: paymentMethod === 'Tunai' ? cashReceived : grandTotal,
        items: cart.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          sellPrice: item.product.sellPrice
        }))
      };

      const completedSale = await onAddSale(dbPayload);
      if (completedSale) {
        setInvoiceToPrint(completedSale);
        setCheckoutModalOpen(false);
        setSuccessModalOpen(true);
        clearCart();
      }
    } catch (err) {
      console.error(err);
      alert('Gagal menyelesaikan transaksi checkout.');
    } finally {
      setProcessingTransaction(false);
    }
  };

  // Actual Browser Print Function
  const handlePrintAction = () => {
    if (!printAreaRef.current) return;
    
    const printContent = printAreaRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Cetak Struk Thermal UMKM Smart</title>
            <style>
              body {
                font-family: 'Courier New', Courier, monospace;
                width: 58mm;
                margin: 0 auto;
                padding: 10px;
                font-size: 11px;
                color: #000;
              }
              .text-center { text-align: center; }
              .text-right { text-align: right; }
              .bold { font-weight: bold; }
              .line { border-top: 1px dashed #000; margin: 5px 0; }
              .double-line { border-top: 2px double #000; margin: 5px 0; }
              table { width: 100%; border-collapse: collapse; }
              td { padding: 2px 0; }
              .brand { font-size: 14px; font-weight: bold; margin-bottom: 2px; }
            </style>
          </head>
          <body>
            ${printContent}
            <script>
              window.onload = function() {
                window.print();
                setTimeout(function() { window.close(); }, 500);
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* LEFT: PRODUCTS LIST & SEARCH */}
      <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-blue-600" />
              Pilih Item Produk Jualan
            </h2>
          </div>
          {/* Category Quick Filter badges */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all shrink-0 cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 text-slate-600'
              }`}
            >
              Semua
            </button>
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all shrink-0 cursor-pointer ${
                  selectedCategory === c.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 text-slate-600'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Search and Scanning Barcode Simulator */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            id="pos-search-product"
            type="text"
            placeholder="Ketik nama, barcode (cth: 899123456001), SKU untuk checkout..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
          />
        </div>

        {/* Live Grid layout of products */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-1">
          {filteredProducts.length > 0 ? (
            filteredProducts.map(p => {
              const isOut = p.stock <= 0 && p.category_id !== 'cat5'; // Jasa has infinity stock
              const isLow = p.stock > 0 && p.stock <= 5 && p.category_id !== 'cat5';

              return (
                <button
                  key={p.id}
                  disabled={isOut}
                  onClick={() => addToCart(p)}
                  className={`flex flex-col text-left rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 hover:border-blue-500/80 dark:hover:border-blue-500/80 transition-all duration-200 group relative cursor-pointer disabled:opacity-40 disabled:pointer-events-none`}
                >
                  {/* Photo container with stock badges */}
                  <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-2.5 bg-slate-100 border border-slate-100 dark:border-slate-800">
                    <img
                      src={p.photoUrl}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isOut ? (
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-900/60 text-[10px] font-bold text-white uppercase tracking-wider backdrop-blur-xs">HABIS</span>
                    ) : isLow ? (
                      <span className="absolute top-1.5 left-1.5 bg-amber-500 text-[8px] font-bold text-white px-1.5 py-0.5 rounded-sm">LIMIT: {p.stock}</span>
                    ) : (
                      p.category_id !== 'cat5' && (
                        <span className="absolute top-1.5 left-1.5 bg-emerald-500 text-[8px] font-bold text-white px-1.5 py-0.5 rounded-sm">STOK: {p.stock}</span>
                      )
                    )}
                  </div>

                  <p className="font-bold text-xs text-slate-800 dark:text-slate-100 max-w-full truncate leading-tight mb-1">{p.name}</p>
                  <p className="text-[10px] font-semibold text-slate-400 font-mono mt-auto mb-1 flex items-center gap-1">
                    <Tag className="h-3 w-3 inline text-slate-300" />
                    {p.sku}
                  </p>
                  <p className="font-bold text-xs text-blue-600 dark:text-blue-400 font-mono">
                    Rp {p.sellPrice.toLocaleString('id-ID')}
                  </p>
                </button>
              );
            })
          ) : (
            <div className="col-span-full py-16 text-center text-xs text-slate-500">
              Tidak ada produk sedia jualan yang cocok.
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: SHOPPING CART & TOTALS */}
      <div className="xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Maximize2 className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
            Keranjang Kasir
          </h2>
          <button
            onClick={clearCart}
            disabled={cart.length === 0}
            className="text-[10px] font-bold uppercase tracking-wider text-red-500 hover:text-red-650 cursor-pointer disabled:opacity-40"
          >
            Bersihkan
          </button>
        </div>

        {/* Customer selector */}
        <div className="grid grid-cols-1 gap-2.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Pelanggan Pembeli</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              id="pos-customer-select"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans cursor-pointer"
            >
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} {c.phone !== '-' ? `(${c.phone})` : ''}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Cart Item Row List */}
        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
          {cart.length > 0 ? (
            cart.map(item => (
              <div key={item.product.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-800 dark:text-slate-200 truncate">{item.product.name}</p>
                  <p className="text-[10px] font-mono text-slate-400 mt-0.5">Rp {item.product.sellPrice.toLocaleString('id-ID')} / unit</p>
                </div>

                {/* Adjust Quantities and Operations */}
                <div className="flex items-center gap-2.5 shrink-0">
                  <button 
                    onClick={() => updateQuantity(item.product.id, -1)}
                    className="p-1 rounded bg-white dark:bg-slate-700 hover:bg-slate-100 text-slate-600 dark:text-slate-200 border border-slate-200 dark:border-slate-600 flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="font-bold font-mono text-xs text-slate-800 dark:text-slate-100 min-w-5 text-center">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.product.id, 1)}
                    className="p-1 rounded bg-white dark:bg-slate-700 hover:bg-slate-100 text-slate-600 dark:text-slate-200 border border-slate-200 dark:border-slate-600 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <button 
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-2.5 ml-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center text-xs text-slate-400 flex flex-col items-center justify-center space-y-1.5">
              <ShoppingBag className="h-8 w-8 text-slate-350 dark:text-slate-600" />
              <span>Keranjang kasir kosong.</span>
            </div>
          )}
        </div>

        {/* Totals Section */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
          {/* Discount Field row */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-500 font-semibold font-sans flex items-center gap-1">
              <Percent className="h-3.5 w-3.5" />
              Berikan Diskon (Rp)
            </span>
            <input
              id="pos-discount-input"
              type="number"
              min={0}
              max={cartSubtotal}
              placeholder="0"
              value={discountAmount || ''}
              onChange={(e) => setDiscountAmount(Math.min(cartSubtotal, Number(e.target.value)))}
              className="w-24 px-2 py-1 bg-slate-50 dark:bg-slate-800 text-right font-mono font-bold text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-between text-slate-500">
            <span>Sub-total Produk</span>
            <span className="font-mono font-bold">Rp {cartSubtotal.toLocaleString('id-ID')}</span>
          </div>

          <div className="flex justify-between text-slate-500">
            <span>Potongan Diskon</span>
            <span className="font-mono font-bold text-red-500">- Rp {discountAmount.toLocaleString('id-ID')}</span>
          </div>

          <div className="flex justify-between text-slate-500">
            <span>Pajak (PPN {taxPercent}%)</span>
            <span className="font-mono font-bold">Rp {taxAmount.toLocaleString('id-ID')}</span>
          </div>

          <div className="flex justify-between border-t border-slate-150/60 dark:border-slate-800 text-base font-bold pt-3 text-slate-900 dark:text-slate-100">
            <span>Total Akhir</span>
            <span className="font-mono text-blue-600 dark:text-blue-400 text-lg">Rp {grandTotal.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* Action checkout triggers */}
        <button
          id="checkout-trigger-btn"
          onClick={() => setCheckoutModalOpen(true)}
          disabled={cart.length === 0}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-2xl transition-all shadow-md shadow-blue-500/10 cursor-pointer text-sm"
        >
          Bayar Sekarang (Checkout)
        </button>
      </div>

      {/* MODAL 1: CHECKOUT PROCESS MODAL (Select payment type, change computing) */}
      {checkoutModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">Metode & Rincian Pembayaran</h3>
              <button
                onClick={() => setCheckoutModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Payment selector gird */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-2">Metode Pembayaran</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'Tunai', label: 'Tunai / Cash', icon: CreditCard },
                    { id: 'QRIS', label: 'QRIS Digital', icon: QrCode },
                    { id: 'Transfer Bank', label: 'Transfer BCA / Mandiri', icon: FileSpreadsheet },
                    { id: 'E-Wallet', label: 'E-Wallet (OVO/GoPay)', icon: CreditCard }
                  ].map(m => {
                    const IconComp = m.icon;
                    return (
                      <button
                        id={`pay-method-${m.id}`}
                        key={m.id}
                        onClick={() => {
                          setPaymentMethod(m.id as any);
                          if (m.id === 'Tunai') setCashReceived(grandTotal);
                        }}
                        className={`p-3 rounded-xl border flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-semibold text-xs cursor-pointer text-left transition-all ${
                          paymentMethod === m.id
                            ? 'bg-blue-50 hover:bg-blue-50 border-blue-600 text-blue-600 dark:bg-blue-950/20 dark:border-blue-500 dark:text-blue-400'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <IconComp className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conditional interfaces */}
              {paymentMethod === 'Tunai' ? (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/45 border border-slate-150/60 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Jumlah Tagihan Kasir</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-100">Rp {grandTotal.toLocaleString('id-ID')}</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Tunai Diterima (Rp)</label>
                    <input
                      id="pos-cash-received-input"
                      type="number"
                      min={grandTotal}
                      className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm rounded-xl outline-hidden focus:border-blue-500 font-mono font-bold text-slate-800 dark:text-slate-100"
                      value={cashReceived || ''}
                      onChange={(e) => setCashReceived(Number(e.target.value))}
                    />
                  </div>

                  {/* Cash Change Calculation preview */}
                  <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700 pt-3 text-sm font-bold text-slate-850">
                    <span className="text-slate-600 dark:text-slate-400">Kembalian Uang</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 text-base">
                      Rp {Math.max(0, cashReceived - grandTotal).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              ) : paymentMethod === 'QRIS' ? (
                <div className="p-4 rounded-2xl bg-blue-50/20 dark:bg-slate-800/40 border border-blue-100/50 dark:border-slate-800 text-center space-y-3.5">
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">Scan QRIS dinamis di bawah untuk nominal tepat: <span className="font-mono font-bold text-blue-600 dark:text-blue-400">Rp {grandTotal.toLocaleString('id-ID')}</span></p>
                  {getQrisSvgContent(grandTotal)}
                  <p className="text-[10px] text-slate-400">Auto Verification Gateway Simulasi</p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-350 space-y-2">
                  <p className="font-bold text-slate-800 dark:text-slate-250">Instruksi Pembayaran Manual:</p>
                  <p>Minta pelanggan transfer sebesar <strong className="font-mono text-blue-600 dark:text-blue-400">Rp {grandTotal.toLocaleString('id-ID')}</strong> ke rekening bank toko:</p>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 font-mono text-[11px] leading-relaxed">
                    Virtual: {settings.bankName}<br />
                    No. Rekening: {settings.bankNumber}<br />
                    Atas Nama: {settings.bankAccount}
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCheckoutModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  id="checkout-finalize-btn"
                  onClick={handleCheckoutSubmit}
                  disabled={processingTransaction}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-xs hover:bg-blue-500 shadow-md shadow-blue-500/10 cursor-pointer flex items-center gap-1.5"
                >
                  {processingTransaction ? 'Uutasi stok...' : 'Proses checkout lunas'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: SUCCESS CHECKOUT & THERMAL RECEIPT DISPLAY */}
      {successModalOpen && invoiceToPrint && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-xl flex flex-col justify-between">
            <div className="text-center space-y-2 mb-4">
              <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto animate-bounce" />
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">Checkout Berhasil!</h3>
              <p className="text-xs text-slate-500">Struk penjualan siap dicetak.</p>
            </div>

            {/* Simulated 58mm Thermal Receipt Area */}
            <div className="border border-slate-200 dark:border-slate-800 p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl overflow-y-auto max-h-72">
              <div ref={printAreaRef} className="font-mono text-[9px] text-slate-800 dark:text-slate-200 text-left uppercase leading-tight selection:bg-yellow-100">
                <div className="text-center font-bold text-[11px] leading-tight mb-1">{settings.storeName}</div>
                <div className="text-center">{settings.address}</div>
                <div className="text-center">Telp: {settings.phone}</div>
                <div className="my-1 border-t border-dashed border-slate-400" />
                
                <div>No: {invoiceToPrint.id.toUpperCase()}</div>
                <div>Tgl: {new Date(invoiceToPrint.date).toLocaleString('id-ID')}</div>
                <div>Role: Kasir POS</div>
                <div>Ksr: Siti Rahma</div>
                <div>Plg: {invoiceToPrint.customer_name}</div>
                
                <div className="my-1 border-t border-dashed border-slate-400" />
                
                <table>
                  <tbody>
                    {invoiceToPrint.items.map((itm, idx) => (
                      <tr key={idx}>
                        <td className="align-top py-0.5" style={{ width: '60%' }}>
                          {itm.product_name}<br />
                          {itm.quantity} x Rp {itm.sellPrice.toLocaleString('id-ID')}
                        </td>
                        <td className="text-right align-bottom py-0.5 font-bold" style={{ width: '40%' }}>
                          Rp {(itm.quantity * itm.sellPrice).toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="my-1 border-t border-dashed border-slate-400" />
                
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold">Rp {invoiceToPrint.total.toLocaleString('id-ID')}</span>
                </div>
                {invoiceToPrint.discount > 0 && (
                  <div className="flex justify-between">
                    <span>Diskon</span>
                    <span className="font-bold">-Rp {invoiceToPrint.discount.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold">
                  <span>Pajak (PPN 11%)</span>
                  <span>Rp {invoiceToPrint.tax.toLocaleString('id-ID')}</span>
                </div>
                
                <div className="my-1 border-t border-dashed border-slate-400" />
                
                <div className="flex justify-between text-[11px] font-bold">
                  <span>Total Bayar</span>
                  <span>Rp {invoiceToPrint.grandTotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Metode</span>
                  <span className="font-bold">{invoiceToPrint.paymentMethod}</span>
                </div>
                {invoiceToPrint.paymentMethod === 'Tunai' && (
                  <>
                    <div className="flex justify-between">
                      <span>Tunai</span>
                      <span>Rp {(invoiceToPrint.cashAmount || 0).toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-800 dark:text-white">
                      <span>Kembali</span>
                      <span>Rp {(invoiceToPrint.changeAmount || 0).toLocaleString('id-ID')}</span>
                    </div>
                  </>
                )}

                <div className="my-1 border-t border-dashed border-slate-400" />
                
                <div className="text-center font-bold text-[10px] mt-1">NPWP: {settings.npwp}</div>
                <div className="text-center mt-2 font-bold select-none">[ Terima Kasih Atas Kunjungan Anda ]</div>
                <div className="text-center text-[7px] text-slate-500 mt-1 select-none">Powered by UMKM Smart Apps</div>
              </div>
            </div>

            <div className="pt-4 flex flex-col gap-2">
              <button
                id="thermal-print-action-btn"
                onClick={handlePrintAction}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-colors duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Thermal Printer (58mm)</span>
              </button>
              
              <button
                id="close-receipt-modal-btn"
                onClick={() => {
                  setSuccessModalOpen(false);
                  setInvoiceToPrint(null);
                }}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center"
              >
                Tutup Resi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
