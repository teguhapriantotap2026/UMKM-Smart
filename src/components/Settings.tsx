import React, { useState } from 'react';
import { 
  Building2, 
  User, 
  Phone, 
  MapPin, 
  Printer, 
  CreditCard,
  CheckCircle,
  HelpCircle,
  MessageSquare,
  QrCode
} from 'lucide-react';
import { StoreSettings } from '../types';

interface SettingsProps {
  settings: StoreSettings;
  onUpdateSettings: (newSettings: StoreSettings) => Promise<void>;
}

export default function Settings({ settings, onUpdateSettings }: SettingsProps) {
  // Local state form fields
  const [storeName, setStoreName] = useState(settings.storeName);
  const [ownerName] = useState(settings.ownerName); // Fixed Teguh Aprianto
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [npwp, setNpwp] = useState(settings.npwp || '01.234.567.8-901.000');
  
  // Bank Account payment transfer config
  const [bankName, setBankName] = useState(settings.bankName || 'BANK CENTRAL ASIA (BCA)');
  const [bankNumber, setBankNumber] = useState(settings.bankNumber || '8012398402');
  const [bankAccount, setBankAccount] = useState(settings.bankAccount || 'Teguh Aprianto');

  // Integrations / Custom settings
  const [waIntegration, setWaIntegration] = useState(true);
  const [paperSize, setPaperSize] = useState<'58mm' | '80mm'>('58mm');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updatedPayload: StoreSettings = {
        logoUrl: settings.logoUrl || '',
        storeName,
        ownerName,
        phone,
        email,
        address,
        npwp,
        bankName,
        bankNumber,
        bankAccount
      };
      await onUpdateSettings(updatedPayload);
      alert('Konfigurasi Toko Berhasil Disimpan!');
    } catch (err) {
      console.error(err);
      alert('Gagal memperbarui konfigurasi toko.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 font-sans">Pengaturan Profil & Toko</h2>
        <p className="text-xs text-slate-500">Kelola identitas merek, perizinan perpajakan, preferensi cetak struk kasir, dan integrasi WhatsApp.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* CARDS 1: IDENTITAS UMKM */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-150 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Building2 className="h-4.5 w-4.5 text-blue-600" />
              Informasi Utama UMKM
            </h3>

            <div className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Nama Toko / UMKM</label>
                <input
                  id="settings-store-name"
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5 font-bold">Nama Pemilik Usaha</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    disabled
                    id="settings-owner-name"
                    type="text"
                    value={ownerName}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-xs rounded-xl border border-slate-200/50 dark:border-slate-700/50 text-slate-500 font-sans font-semibold cursor-not-allowed"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-1.5 block">Nama pemilik sistem dilisensikan permanen kepada <strong className="text-slate-700 dark:text-slate-350">Teguh Aprianto</strong>.</span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Telepon Kontak HP</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      id="settings-phone"
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">NPWP Perusahaan</label>
                  <input
                    id="settings-npwp"
                    type="text"
                    value={npwp}
                    onChange={(e) => setNpwp(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Alamat Operasional Outlet</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <textarea
                    id="settings-address"
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-sans resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2: BANK REKENING PEMBAYARAN */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-150 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <CreditCard className="h-4.5 w-4.5 text-blue-600" />
              Metode Transfer Bank (POS Checkout)
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Nama Bank Mitra</label>
                <select
                  id="settings-bank-name"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-850 dark:text-slate-100 outline-hidden font-sans cursor-pointer"
                >
                  <option value="BANK CENTRAL ASIA (BCA)">BANK CENTRAL ASIA (BCA)</option>
                  <option value="BANK MANDIRI">BANK MANDIRI</option>
                  <option value="BANK NEGARA INDONESIA (BNI)">BANK NEGARA INDONESIA (BNI)</option>
                  <option value="BANK RAKYAT INDONESIA (BRI)">BANK RAKYAT INDONESIA (BRI)</option>
                  <option value="VIRTUAL ACCOUNT QRIS">VIRTUAL ACCOUNT QRIS</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Nomor Rekening</label>
                <input
                  id="settings-bank-number"
                  type="text"
                  value={bankNumber}
                  onChange={(e) => setBankNumber(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5 font-bold">Atas Nama Rekening</label>
                <input
                  id="settings-bank-account"
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 outline-hidden focus:border-blue-500"
                />
              </div>

              {/* Aesthetic Card layout inside settings for quality proof! */}
              <div className="p-3 bg-gradient-to-tr from-slate-100 to-slate-50 dark:from-slate-850 dark:to-slate-800 rounded-2xl border border-slate-200/50 dark:border-slate-750/50 flex items-center justify-between font-mono text-[10px] text-slate-500">
                <div className="space-y-1">
                  <span className="text-[8px] font-bold uppercase block tracking-widest text-slate-400">Cardholder Debit VA</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{bankAccount}</span>
                  <p className="font-bold tracking-wider text-[11px] text-blue-600 dark:text-blue-400">{bankNumber}</p>
                </div>
                <QrCode className="h-9 w-9 text-slate-350 shrink-0" />
              </div>
            </div>
          </div>

          {/* CARD 3: PREFERENSI STRUK THERMAL & PRINTER */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-150 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Printer className="h-4.5 w-4.5 text-blue-600" />
              Preferensi Thermal Printer Kasir
            </h3>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
              <div className="space-y-1">
                <span className="block text-[10px] font-mono uppercase tracking-wider font-bold text-slate-400">Ukuran Kertas Kertas Struk</span>
                <div className="grid grid-cols-2 gap-2 mt-1.5">
                  {[
                    { id: '58mm', desc: 'Standard (Portable bluetooth printer duku/EPOS)' },
                    { id: '80mm', desc: 'Desktop (Thermal Kasir besar EPSON)' }
                  ].map(sz => (
                    <button
                      id={`paper-sz-${sz.id}`}
                      key={sz.id}
                      type="button"
                      onClick={() => setPaperSize(sz.id as any)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        paperSize === sz.id 
                          ? 'border-blue-500 bg-blue-50/10 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 font-bold' 
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-450'
                      }`}
                    >
                      <span className="block text-xs font-bold font-mono">{sz.id}</span>
                      <span className="text-[9px] text-slate-400 block font-normal leading-tight mt-0.5">{sz.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggle switch for paper margins */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="font-bold block text-[11px] text-slate-700 dark:text-slate-200">Cetak Logo Di Atas Struk</span>
                  <span className="text-[9px] text-slate-400 block leading-tight mt-0.5">Sematkan gambar monochrome logo di awal invoice resi.</span>
                </div>
                <div className="h-5 w-9 bg-blue-600 rounded-full p-0.5 flex items-center justify-end cursor-pointer">
                  <div className="h-4 w-4 bg-white rounded-full" />
                </div>
              </div>
            </div>
          </div>

          {/* CARD 4: NOTIFIKASI INTEGRATIONS */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-150 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <MessageSquare className="h-4.5 w-4.5 text-blue-600" />
              Notifikasi & Sistem Multi-Usaha
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-105/50 dark:border-slate-800/80">
                <div className="max-w-[75%]">
                  <span className="font-bold block text-[11px] text-slate-700 dark:text-slate-200">Auto-Kirim Struk WhatsApp</span>
                  <span className="text-[9px] text-slate-450 block leading-tight mt-0.5">Integrasikan Gateway API Wa untuk kirim detail belanja ke nomor HP HP pelanggan.</span>
                </div>
                {/* Custom toggle button */}
                <button
                  id="wa-integration-toggle"
                  type="button"
                  onClick={() => setWaIntegration(!waIntegration)}
                  className={`h-5 w-9 rounded-full p-0.5 flex items-center transition-all ${
                    waIntegration ? 'bg-blue-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                  }`}
                >
                  <div className="h-4 w-4 bg-white rounded-full shadow-xs" />
                </button>
              </div>

              {/* Database sync parameters */}
              <div className="p-3 bg-blue-50/10 dark:bg-slate-850/50 rounded-2xl border border-blue-100/50 dark:border-slate-800 text-[10px] text-slate-500 leading-normal flex gap-2">
                <HelpCircle className="h-4.5 w-4.5 text-blue-500 shrink-0 mt-0.5" />
                <span>Seluruh transaksi POS dienkripsi, aman dari resiko kebocoran log. Sisa database disimpan di sistem cloud lokal.</span>
              </div>
            </div>
          </div>

        </div>

        {/* Form controls save buttons */}
        <div className="flex items-center justify-end gap-3.5">
          <button
            id="settings-save-btn"
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-500 shadow-md shadow-blue-500/10 cursor-pointer flex items-center gap-1.5"
          >
            {isSaving ? 'Menyimpan...' : 'Simpan Semua Perubahan'}
          </button>
        </div>
      </form>
    </div>
  );
}
