import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Tags, 
  Users, 
  Truck, 
  TrendingUp, 
  BarChart3, 
  Settings, 
  LogOut, 
  X, 
  Menu,
  ShoppingBag
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userRole: UserRole;
  userName: string;
  storeName: string;
  onLogout: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  userRole,
  userName,
  storeName,
  onLogout,
  sidebarOpen,
  setSidebarOpen
}: SidebarProps) {

  // Define navigation items based on Roles
  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'owner', 'kasir'] },
    { id: 'pos', label: 'Kasir POS', icon: ShoppingCart, roles: ['admin', 'owner', 'kasir'] },
    { id: 'products', label: 'Produk', icon: Package, roles: ['admin', 'owner', 'kasir'] },
    { id: 'categories', label: 'Kategori', icon: Tags, roles: ['admin', 'owner'] },
    { id: 'customers', label: 'Pelanggan', icon: Users, roles: ['admin', 'owner', 'kasir'] },
    { id: 'suppliers', label: 'Supplier', icon: Truck, roles: ['admin', 'owner'] },
    { id: 'purchases', label: 'Pembelian Barang', icon: ShoppingBag, roles: ['admin', 'owner'] },
    { id: 'reports', label: 'Laporan Keuangan', icon: BarChart3, roles: ['admin', 'owner'] },
    { id: 'settings', label: 'Pengaturan Toko', icon: Settings, roles: ['admin', 'owner'] },
  ];

  const allowedNavItems = allNavItems.filter(item => item.roles.includes(userRole));

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
        />
      )}

      {/* Main Sidebar Wrapper */}
      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:static lg:h-screen`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/20">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display font-bold tracking-tight text-slate-900 dark:text-slate-100 text-sm leading-none">
                UMKM Smart
              </h1>
              <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400 dark:text-slate-500 font-bold block mt-1">
                Management App
              </span>
            </div>
          </div>
          {/* Mobile close button */}
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Store Profile Simple Preview in Sidebar */}
        <div className="mx-4 my-3 px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs">
          <p className="text-slate-400 font-medium uppercase tracking-wider font-mono text-[9px]">Toko Saya</p>
          <p className="font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">{storeName}</p>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-3 space-y-1 overflow-y-auto">
          <div className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 px-3 py-2 mt-2 mb-1 tracking-wider font-display">Menu Utama</div>
          {allowedNavItems.map(item => {
            const IconComponent = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                id={`sidebar-link-${item.id}`}
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/30 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                <IconComponent className={`h-5 w-5 shrink-0 ${isActive ? 'text-blue-700 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logged-in User Profile & Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 mb-3">
            <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-sm text-slate-800 dark:text-slate-100">
              {userName ? userName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate leading-tight">
                {userName || 'User'}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                  userRole === 'owner' 
                    ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                    : userRole === 'admin'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                }`}>
                  {userRole}
                </span>
              </div>
            </div>
          </div>

          <button
            id="sidebar-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200/60 hover:border-red-300 bg-red-50/50 hover:bg-red-50 dark:bg-red-950/20 dark:border-red-900/50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 text-sm font-medium transition-all duration-200 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>
    </>
  );
}
