import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  TrendingUp, 
  User, 
  Lock, 
  Key, 
  Loader2, 
  ShieldCheck,
  Building,
  Sparkles,
  UserPlus,
  Mail,
  ArrowLeft,
  Eye,
  EyeOff
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import ThemeToggle from './components/ThemeToggle';
import Dashboard from './components/Dashboard';
import POS from './components/POS';
import Products from './components/Products';
import Categories from './components/Categories';
import Customers from './components/Customers';
import Suppliers from './components/Suppliers';
import Purchases from './components/Purchases';
import Reports from './components/Reports';
import Settings from './components/Settings';
import { Product, Category, Customer, Supplier, Purchase, Sale, StoreSettings, UserRole } from './types';

export default function App() {
  // Theme & Layout state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentTab, setCurrentTab] = useState('dashboard');

  // Authentication State
  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [currentUser, setCurrentUser] = useState<{ id: string; username: string; name: string; role: UserRole; email: string } | null>(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });

  // Login Form input states
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Registration Form State
  const [isRegisterScreen, setIsRegisterScreen] = useState(false);
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('kasir');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');
  const [regLoading, setRegLoading] = useState(false);

  // Password visibility & credentials guide toggle
  const [showPassword, setShowPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showCredHelp, setShowCredHelp] = useState(false);

  // Entities Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({
    logoUrl: '',
    storeName: 'UMKM Smart',
    address: 'Kawasan Ruko Tembalang Emas No. 12A, Kota Semarang, Jawa Tengah',
    phone: '0812-3456-7890',
    email: 'teguh.aprianto@umkmsmart.com',
    npwp: '31.425.617.9-503.000',
    bankName: 'Bank Central Asia (BCA)',
    bankAccount: 'Teguh Aprianto',
    bankNumber: '7830491032'
  });

  const [loadingData, setLoadingData] = useState(false);

  // Apply dark class to body html on mount & change
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Fetch all entities from backend when authenticated
  const fetchAllData = async () => {
    if (!authToken) return;
    setLoadingData(true);
    try {
      const [resProd, resCat, resCust, resSup, resPurch, resSale, resSet] = await Promise.all([
        fetch('/api/products').then(r => r.json()),
        fetch('/api/categories').then(r => r.json()),
        fetch('/api/customers').then(r => r.json()),
        fetch('/api/suppliers').then(r => r.json()),
        fetch('/api/purchases').then(r => r.json()),
        fetch('/api/sales').then(r => r.json()),
        fetch('/api/settings').then(r => r.json()),
      ]);

      setProducts(resProd);
      setCategories(resCat);
      setCustomers(resCust);
      setSuppliers(resSup);
      setPurchases(resPurch);
      setSales(resSale);
      if (resSet && resSet.storeName) {
        setSettings(resSet);
      }
    } catch (err) {
      console.error('Error fetching backend data:', err);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [authToken]);

  // Handle standard Authenticated LOGIN request
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword
        })
      });

      const resData = await response.json();
      if (resData.success) {
        localStorage.setItem('token', resData.token);
        localStorage.setItem('user', JSON.stringify(resData.user));
        setAuthToken(resData.token);
        setCurrentUser(resData.user);
      } else {
        setLoginError(resData.message || 'Kredensial login salah!');
      }
    } catch (err: any) {
      setLoginError('Koneksi server gagal: ' + err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  // Handle dynamic register of a new member/staff
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    setRegLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: regUsername,
          password: regPassword,
          name: regName,
          role: regRole,
          email: regEmail
        })
      });

      const resData = await response.json();
      if (response.ok && resData.success) {
        setRegSuccess('Pendaftaran berhasil! Akun Anda siap digunakan.');
        setLoginUsername(regUsername);
        setLoginPassword(regPassword);
        
        // Hide with delay so user can see it
        setTimeout(() => {
          setIsRegisterScreen(false);
          setRegName('');
          setRegUsername('');
          setRegEmail('');
          setRegPassword('');
          setRegRole('kasir');
          setRegSuccess('');
        }, 1500);
      } else {
        setRegError(resData.message || 'Pendaftaran gagal!');
      }
    } catch (err: any) {
      setRegError('Koneksi server gagal: ' + err.message);
    } finally {
      setRegLoading(false);
    }
  };

  // Logout routine trigger
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthToken(null);
    setCurrentUser(null);
    setCurrentTab('dashboard');
  };

  // --- CRUD DISPATCH METHODS FOR CHILDS ---

  // Confirmation Modal State (replaces iframe-blocked window.confirm)
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const showConfirm = (title: string, message: string, onConfirmClick: () => void) => {
    setConfirmState({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirmClick();
        setConfirmState(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  // CATEGORIES
  const handleAddCategory = async (name: string, description: string) => {
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
      });
      if (response.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditCategory = async (id: string, name: string, description: string) => {
    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
      });
      if (response.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    showConfirm(
      'Hapus Kategori',
      'Apakah Anda yakin ingin menghapus kategori ini? Kategori akan dihapus secara permanen dari daftar.',
      async () => {
        try {
          const response = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
          if (response.ok) fetchAllData();
        } catch (err) {
          console.error(err);
        }
      }
    );
  };

  // PRODUCTS
  const handleAddProduct = async (productData: any) => {
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      if (response.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditProduct = async (id: string, productData: any) => {
    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
      });
      if (response.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    showConfirm(
      'Hapus Produk',
      'Hapus produk ini secara permanen dari etalase kasir?',
      async () => {
        try {
          const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
          if (response.ok) fetchAllData();
        } catch (err) {
          console.error(err);
        }
      }
    );
  };

  // CUSTOMERS
  const handleAddCustomer = async (custData: any) => {
    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(custData)
      });
      if (response.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditCustomer = async (id: string, custData: any) => {
    try {
      const response = await fetch(`/api/customers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(custData)
      });
      if (response.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    showConfirm(
      'Hapus Pelanggan',
      'Hapus log pelanggan ini dari sistem?',
      async () => {
        try {
          const response = await fetch(`/api/customers/${id}`, { method: 'DELETE' });
          if (response.ok) fetchAllData();
        } catch (err) {
          console.error(err);
        }
      }
    );
  };

  // SUPPLIERS
  const handleAddSupplier = async (supData: any) => {
    try {
      const response = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supData)
      });
      if (response.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSupplier = async (id: string, supData: any) => {
    try {
      const response = await fetch(`/api/suppliers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supData)
      });
      if (response.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSupplier = async (id: string) => {
    showConfirm(
      'Hapus Supplier',
      'Apakah Anda yakin ingin menghapus supplier ini secara permanen?',
      async () => {
        try {
          const response = await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
          if (response.ok) fetchAllData();
        } catch (err) {
          console.error(err);
        }
      }
    );
  };

  // PURCHASES (RE-STOCK)
  const handleAddPurchase = async (purchasePayload: any) => {
    try {
      const response = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(purchasePayload)
      });
      if (response.ok) fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // SALES (Checkout from register)
  const handleAddSale = async (salesPayload: any): Promise<Sale | undefined> => {
    try {
      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(salesPayload)
      });
      if (response.ok) {
        const data = await response.json();
        fetchAllData();
        return data.sale;
      }
    } catch (err) {
      console.error('Sale error:', err);
    }
    return undefined;
  };

  // SETTINGS
  const handleUpdateSettings = async (newSettings: StoreSettings) => {
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      if (response.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- RENDERING ROUTER FOR TAB VIEWS ---
  const renderTabContent = () => {
    if (!currentUser) return null;

    switch (currentTab) {
      case 'dashboard':
        return (
          <Dashboard
            products={products}
            customers={customers}
            sales={sales}
            settings={settings}
            userName={currentUser.name}
          />
        );
      case 'pos':
        return (
          <POS
            products={products}
            categories={categories}
            customers={customers}
            settings={settings}
            onAddSale={handleAddSale}
          />
        );
      case 'products':
        return (
          <Products
            products={products}
            categories={categories}
            userRole={currentUser.role}
            onAddProduct={handleAddProduct}
            onEditProduct={handleEditProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        );
      case 'categories':
        return (
          <Categories
            categories={categories}
            onAddCategory={handleAddCategory}
            onEditCategory={handleEditCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        );
      case 'customers':
        return (
          <Customers
            customers={customers}
            sales={sales}
            onAddCustomer={handleAddCustomer}
            onEditCustomer={handleEditCustomer}
            onDeleteCustomer={handleDeleteCustomer}
          />
        );
      case 'suppliers':
        return (
          <Suppliers
            suppliers={suppliers}
            onAddSupplier={handleAddSupplier}
            onEditSupplier={handleEditSupplier}
            onDeleteSupplier={handleDeleteSupplier}
          />
        );
      case 'purchases':
        return (
          <Purchases
            purchases={purchases}
            suppliers={suppliers}
            products={products}
            onAddPurchase={handleAddPurchase}
          />
        );
      case 'reports':
        return (
          <Reports
            sales={sales}
            purchases={purchases}
            products={products}
            categories={categories}
          />
        );
      case 'settings':
        return (
          <Settings
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        );
      default:
        return <div>Tab not found</div>;
    }
  };

  // --- UN-AUTHENTICATED LOGIN SCREEN ---
  if (!authToken || !currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-200">
        <div className="absolute top-4 right-4 z-10">
          <ThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
        </div>

        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/20">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 font-sans tracking-tight">
              {isRegisterScreen ? 'Pendaftaran Member Baru' : 'UMKM Smart Apps'}
            </h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              {isRegisterScreen 
                ? 'Buat profil masuk baru untuk mengelola operasional, kasir, dan laporan usaha Anda' 
                : 'Sistem POS Cerdas, Kasir, dan Manajemen Bahan Baku untuk Usaha Kecil Menengah Indonesia'}
            </p>
          </div>

          {regSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/25 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/30 text-xs font-semibold leading-normal animate-pulse">
              {regSuccess}
            </div>
          )}

          {!isRegisterScreen ? (
            /* LOGIN SCREEN VIEW */
            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 border border-red-200/50 dark:border-red-900/30 text-xs font-semibold leading-normal">
                  {loginError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono mb-1.5 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  Username Kredensial
                </label>
                <input
                  id="login-username-input"
                  type="text"
                  required
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="cth: teguh"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono mb-1.5 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                  Password Sandi Akses
                </label>
                <div className="relative">
                  <input
                    id="login-password-input"
                    type={showPassword ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-4 pr-10 py-3 bg-slate-50 dark:bg-slate-800/80 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer bg-transparent border-hidden"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-white font-bold rounded-2xl text-xs transition duration-150 shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2"
              >
                {loginLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Sedang memproses...</span>
                  </>
                ) : (
                  <span>Masuk Dashboard</span>
                )}
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterScreen(true);
                    setRegError('');
                    setRegSuccess('');
                  }}
                  className="text-xs text-blue-600 hover:text-blue-500 dark:text-blue-450 font-semibold underline hover:no-underline transition cursor-pointer flex items-center justify-center gap-1.5 mx-auto bg-transparent border-none outline-hidden"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Belum punya akun? Daftar Member / Staff Baru
                </button>
              </div>
            </form>
          ) : (
            /* REGISTRATION SCREEN VIEW */
            <form onSubmit={handleRegister} className="space-y-4">
              {regError && (
                <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 border border-red-200/50 dark:border-red-900/30 text-xs font-semibold leading-normal">
                  {regError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono mb-1.5 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  Nama Lengkap Pemilik / Staff
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="cth: Teguh Aprianto"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono mb-1.5 flex items-center gap-1.5">
                  <Key className="h-3.5 w-3.5 text-slate-400" />
                  Username Kredensial
                </label>
                <input
                  type="text"
                  required
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value.replace(/\s+/g, ''))}
                  placeholder="cth: teguhmember"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono mb-1.5 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  Alamat Email (Opsional)
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="cth: member@umkmsmart.com"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono mb-1.5 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                  Password Sandi Masuk
                </label>
                <div className="relative">
                  <input
                    type={showRegPassword ? "text" : "password"}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-4 pr-10 py-3 bg-slate-50 dark:bg-slate-800/80 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer bg-transparent border-hidden"
                  >
                    {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono mb-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                  Hak Akses Aplikasi / Role
                </label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as UserRole)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/80 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans"
                >
                  <option value="kasir">Staff Kasir (POS, Pelanggan)</option>
                  <option value="admin">Administrator (Kelola Produk, Stok, Supplier)</option>
                  <option value="owner">Pemilik Owner (Akses Penuh Laporan & Dashboard)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={regLoading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-white font-bold rounded-2xl text-xs transition duration-150 shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-2"
              >
                {regLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <span>Sedang meregistrasi...</span>
                  </>
                ) : (
                  <span>Daftar Akun Baru</span>
                )}
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => setIsRegisterScreen(false)}
                  className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-350 font-semibold underline hover:no-underline transition cursor-pointer flex items-center justify-center gap-1.5 mx-auto bg-transparent border-none outline-hidden"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali ke Halaman Login
                </button>
              </div>
            </form>
          )}

          {/* Subtle Collapsible Credentials Info helper */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
            <button
              type="button"
              onClick={() => setShowCredHelp(!showCredHelp)}
              className="text-[10px] text-blue-500 hover:text-blue-650 dark:text-blue-400 dark:hover:text-blue-350 font-semibold flex items-center justify-center gap-1 mx-auto bg-transparent border-none cursor-pointer"
            >
              <Key className="h-3 w-3" />
              {showCredHelp ? "Sembunyikan Kredensial Contoh" : "Butuh bantuan masuk? Tampilkan Akun Contoh"}
            </button>

            {showCredHelp && (
              <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-850/60 rounded-2xl border border-slate-200/50 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 space-y-2">
                <span className="flex items-center gap-1 font-bold uppercase tracking-wider font-mono text-[9px] text-slate-450">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Kredensial Contoh (Klik akun untuk isi otomatis):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[9px] leading-relaxed">
                  <button 
                    type="button"
                    onClick={() => {
                      setLoginUsername('teguh');
                      setLoginPassword('password123');
                    }}
                    className="p-2 border border-slate-200 dark:border-slate-750/50 rounded-xl bg-white dark:bg-slate-900 text-left hover:border-blue-500 hover:text-blue-600 transition cursor-pointer"
                  >
                    <p className="font-bold text-indigo-600 dark:text-indigo-400">1. Owner</p>
                    <span className="block">U: teguh</span>
                    <span className="block">P: password123</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setLoginUsername('admin');
                      setLoginPassword('adminpassword');
                    }}
                    className="p-2 border border-slate-200 dark:border-slate-750/50 rounded-xl bg-white dark:bg-slate-900 text-left hover:border-blue-500 hover:text-blue-600 transition cursor-pointer"
                  >
                    <p className="font-bold text-blue-600 dark:text-blue-400">2. Admin</p>
                    <span className="block">U: admin</span>
                    <span className="block">P: adminpassword</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setLoginUsername('kasir');
                      setLoginPassword('kasirpassword');
                    }}
                    className="p-2 border border-slate-200 dark:border-slate-750/50 rounded-xl bg-white dark:bg-slate-900 text-left hover:border-blue-500 hover:text-blue-600 transition cursor-pointer"
                  >
                    <p className="font-bold text-emerald-600 dark:text-emerald-400">3. Kasir</p>
                    <span className="block">U: kasir</span>
                    <span className="block">P: kasirpassword</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className="pt-2 text-center text-[10px] text-slate-400 font-medium">
            Sistem Lisensi Resmi: <strong className="text-slate-600 dark:text-slate-300">Teguh Aprianto</strong>
          </div>
        </div>
      </div>
    );
  }

  // --- FULLY AUTHENTICATED PANEL SCATTER ---
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans transition-colors duration-200 selection:bg-yellow-100 dark:selection:bg-slate-800">
      
      {/* Sidebar Component */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        userRole={currentUser.role}
        userName={currentUser.name}
        storeName={settings.storeName}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main View Area of Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Header Ribbon bar */}
        <header className="sticky top-0 bg-white/70 dark:bg-slate-900/60 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 py-3.5 px-6 flex items-center justify-between z-30">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar toggle burguer */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900 dark:text-slate-150 font-display">{settings.storeName}</span>
              <span className="text-slate-200 dark:text-slate-800 mx-2">|</span>
              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full">Status: Toko Buka</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 dark:bg-slate-800 dark:text-slate-200 flex items-center justify-center font-bold text-xs shrink-0 select-none uppercase">
                {currentUser.name.charAt(0)}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-250 leading-none truncate max-w-24">{currentUser.name}</p>
                <span className="text-[9px] uppercase font-mono font-bold text-slate-400 mt-0.5 block">{currentUser.role}</span>
              </div>
            </div>
          </div>
        </header>

        {/* View Port Content body wrap */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto pb-12">
          {loadingData ? (
            <div className="h-96 flex flex-col items-center justify-center space-y-2">
              <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
              <span className="text-xs text-slate-500 font-medium">Memuat database UMKM Smart...</span>
            </div>
          ) : (
            renderTabContent()
          )}
        </main>
      </div>

      {/* Render Custom Confirmation Modal if Open */}
      {confirmState.isOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[9999]" id="custom-confirm-modal">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in font-sans">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2 font-display">
              {confirmState.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              {confirmState.message}
            </p>
            <div className="flex items-center justify-end gap-3 font-medium">
              <button
                type="button"
                id="cancel-confirm-btn"
                onClick={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 bg-slate-150 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-xl text-xs transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                id="submit-confirm-btn"
                onClick={confirmState.onConfirm}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs transition shadow-md shadow-red-500/15 cursor-pointer"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
