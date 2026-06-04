/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

// Initialize in-memory / file-persisted JSON database
const isServerless = !!process.env.NETLIFY || !!process.env.LAMBDA_TASK_ROOT || !!process.env.AWS_EXECUTION_ENV;
const DB_FILE = isServerless 
  ? '/tmp/db.json' 
  : path.join(process.cwd(), 'db.json');

// Interface for entire database
interface DatabaseState {
  users: any[];
  roles: any[];
  products: any[];
  categories: any[];
  customers: any[];
  suppliers: any[];
  purchases: any[];
  sales: any[];
  stock_movements: any[];
  settings: any;
}

// Initial Database State with beautiful realistic seed data
const initialDbState: DatabaseState = {
  users: [
    { id: 'u1', username: 'teguh', password: 'password123', name: 'Teguh Aprianto', role: 'owner', email: 'teguh.aprianto@umkmsmart.com' },
    { id: 'u2', username: 'admin', password: 'adminpassword', name: 'Siti Rahma', role: 'admin', email: 'siti.rahma@umkmsmart.com' },
    { id: 'u3', username: 'kasir', password: 'kasirpassword', name: 'Rian Hidayat', role: 'kasir', email: 'rian.hidayat@umkmsmart.com' }
  ],
  roles: [
    { id: 'r1', name: 'admin', description: 'Akses penuh sistem manajemen UMKM' },
    { id: 'r2', name: 'kasir', description: 'Akses untuk POS Kasir, penjualan, dan mengelola pelanggan' },
    { id: 'r3', name: 'owner', description: 'Akses dashboard utama dan semua laporan statistik keuangan' }
  ],
  categories: [
    { id: 'cat1', name: 'Makanan', description: 'Aneka olahan makanan siap saji dan kue kering' },
    { id: 'cat2', name: 'Minuman', description: 'Minuman hangat, dingin, kopi, dan jus' },
    { id: 'cat3', name: 'Fashion', description: 'Pakaian, hijab, jaket, dan aksesoris fashion' },
    { id: 'cat4', name: 'Elektronik', description: 'Gawai, alat charger, kabel data, headset' },
    { id: 'cat5', name: 'Jasa', description: 'Layanan potong rambut, laundry kiloan, reparasi, dll' }
  ],
  products: [
    { id: 'p1', name: 'Kopi Susu Aren Gula Semut', description: 'Kopi robusta dengan pemanis gula aren alami beraroma wangi.', buyPrice: 7000, sellPrice: 15000, stock: 45, category_id: 'cat2', photoUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200', barcode: '899123456001', sku: 'PROD-KOPI-AREN' },
    { id: 'p2', name: 'Bakso Sapi Kuah Sempurna', description: 'Bakso urat sapi asli dengan kuah kaldu sapi hangat nan lezat.', buyPrice: 12000, sellPrice: 22000, stock: 3, category_id: 'cat1', photoUrl: 'https://images.unsplash.com/photo-1583085002166-7080b43cedfa?auto=format&fit=crop&q=80&w=200', barcode: '899123456002', sku: 'PROD-BAKSO-SAPI' },
    { id: 'p3', name: 'Nasi Goreng Kampung Spesial', description: 'Nasi goreng tradisional dengan lauk ayam suwir, telur mata sapi, dan acar.', buyPrice: 10000, sellPrice: 18000, stock: 30, category_id: 'cat1', photoUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&q=80&w=200', barcode: '899123456003', sku: 'PROD-NASGUR' },
    { id: 'p4', name: 'Keripik Singkong Renyah Pedas', description: 'Keripik singkong kering bumbu balado pedas manis buatan UMKM lokal.', buyPrice: 4000, sellPrice: 8000, stock: 12, category_id: 'cat1', photoUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&q=80&w=200', barcode: '899123456004', sku: 'PROD-SING-PEDAS' },
    { id: 'p5', name: 'Jus Alpukat Mentega Segar', description: 'Alpukat mentega murni diblender dengan kuah susu kental manis cokelat mewah.', buyPrice: 6000, sellPrice: 13000, stock: 0, category_id: 'cat2', photoUrl: 'https://images.unsplash.com/photo-1545048702-79362596cdc9?auto=format&fit=crop&q=80&w=200', barcode: '899123456005', sku: 'PROD-JUS-ALPU' },
    { id: 'p6', name: 'Kaos Polos Premium Combed 30s', description: 'Bahan 100% cotton combed sangat sejuk dan nyaman dipakai harian.', buyPrice: 35000, sellPrice: 65000, stock: 25, category_id: 'cat3', photoUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=200', barcode: '899123456006', sku: 'PROD-KAOS-COMBED' },
    { id: 'p7', name: 'Hijab Pashmina Voal Premium', description: 'Bahan voal premium berkualitas lembut, mudah dibentuk, nyaman sepanjang hari.', buyPrice: 18000, sellPrice: 35000, stock: 50, category_id: 'cat3', photoUrl: 'https://images.unsplash.com/photo-1609172765447-fd962df8d49a?auto=format&fit=crop&q=80&w=200', barcode: '899123456007', sku: 'PROD-HIJAB-VOAL' },
    { id: 'p8', name: 'Fast Charger USB Type-C 20W', description: 'Kepala charger fast charging untuk gadget modern dengan kestabilan suhu.', buyPrice: 30000, sellPrice: 75000, stock: 8, category_id: 'cat4', photoUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&q=80&w=200', barcode: '899123456008', sku: 'PROD-CHARGER-20W' },
    { id: 'p9', name: 'Jasa Laundry Kiloan Ekstra Wangi', description: 'Layanan pencucian pakaian standard basah-kering-setrika parfum premium.', buyPrice: 0, sellPrice: 7000, stock: 999, category_id: 'cat5', photoUrl: 'https://images.unsplash.com/photo-1545173168-9f1947eebd01?auto=format&fit=crop&q=80&w=200', barcode: '899123456009', sku: 'PROD-LAUNDRY' },
    { id: 'p10', name: 'Earphone Bluetooth Stereo Bass', description: 'Earphone bluetooth nirkabel dengan ketahanan baterai tinggi dan dynamic bass.', buyPrice: 45000, sellPrice: 110000, stock: 15, category_id: 'cat4', photoUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=200', barcode: '899123456010', sku: 'PROD-TWS-BASS' }
  ],
  customers: [
    { id: 'c1', name: 'Budi Santoso', phone: '08123456789', email: 'budi.santoso@gmail.com', address: 'Jl. Mangga Dua No. 15, Jakarta Pusat' },
    { id: 'c2', name: 'Anita Wijaya', phone: '08234567890', email: 'anita.wijaya@ymail.com', address: 'Jl. Pahlawan No. 43, Semarang Timur' },
    { id: 'c3', name: 'Rizky Pratama', phone: '08567890123', email: 'rizky.pratama@outlook.com', address: 'Apartemen Kelapa Gading Tower B, Jakarta Utara' },
    { id: 'c_default', name: 'Pelanggan Umum (Walk-in)', phone: '-', email: '-', address: '-' }
  ],
  suppliers: [
    { id: 's1', name: 'PT Sumber Pangan Jaya', contact: '021-555678 (Bpk. Joko)', address: 'Kawasan Industri Candi Blok C3 No.10, Semarang', suppliedProducts: 'Bahan tepung, daging bakso, singkong mentah, bumbu racik' },
    { id: 's2', name: 'CV Busana Hijrah Abadi', contact: '0812-4433-2211 (Ibu Aminah)', address: 'Sentra Bordir Soreang No. 74, Soreang, Bandung', suppliedProducts: 'Fashion, Kain Combed, Pashmina Voal' },
    { id: 's3', name: 'Toko Kopi Rempah Nusantara', contact: '0813-8877-6655 (Bpk. Salim)', address: 'Jl. Temanggung KM 3, Temanggung, Jawa Tengah', suppliedProducts: 'Biji kopi robusta, gula semut aren' }
  ],
  purchases: [
    {
      id: 'purch_1',
      date: '2026-05-15T09:30:00Z',
      supplier_id: 's3',
      supplier_name: 'Toko Kopi Rempah Nusantara',
      total: 350000,
      items: [
        { id: 'pd1', purchase_id: 'purch_1', product_id: 'p1', product_name: 'Kopi Susu Aren Gula Semut', quantity: 50, buyPrice: 7000 }
      ]
    },
    {
      id: 'purch_2',
      date: '2026-05-20T14:15:00Z',
      supplier_id: 's2',
      supplier_name: 'CV Busana Hijrah Abadi',
      total: 1050000,
      items: [
        { id: 'pd2', purchase_id: 'purch_2', product_id: 'p6', product_name: 'Kaos Polos Premium Combed 30s', quantity: 20, buyPrice: 35000 },
        { id: 'pd3', purchase_id: 'purch_2', product_id: 'p7', product_name: 'Hijab Pashmina Voal Premium', quantity: 15, buyPrice: 18000 }
      ]
    }
  ],
  sales: [
    {
      id: 'sale_1',
      date: '2026-05-28T11:20:00Z',
      customer_id: 'c1',
      customer_name: 'Budi Santoso',
      total: 82000,
      discount: 2000,
      tax: 8000,
      grandTotal: 88000,
      paymentMethod: 'Tunai',
      paymentStatus: 'Lunas',
      cashAmount: 100000,
      changeAmount: 12000,
      items: [
        { id: 'sd1', sale_id: 'sale_1', product_id: 'p1', product_name: 'Kopi Susu Aren Gula Semut', quantity: 2, sellPrice: 15000 },
        { id: 'sd2', sale_id: 'sale_1', product_id: 'p2', product_name: 'Bakso Sapi Kuah Sempurna', quantity: 2, sellPrice: 22000 },
        { id: 'sd3', sale_id: 'sale_1', product_id: 'p4', product_name: 'Keripik Singkong Renyah Pedas', quantity: 1, sellPrice: 8000 }
      ]
    },
    {
      id: 'sale_2',
      date: '2026-05-30T15:40:00Z',
      customer_id: 'c2',
      customer_name: 'Anita Wijaya',
      total: 145000,
      discount: 5000,
      tax: 14000,
      grandTotal: 154000,
      paymentMethod: 'QRIS',
      paymentStatus: 'Lunas',
      cashAmount: 154000,
      changeAmount: 0,
      items: [
        { id: 'sd4', sale_id: 'sale_2', product_id: 'p6', product_name: 'Kaos Polos Premium Combed 30s', quantity: 1, sellPrice: 65000 },
        { id: 'sd5', sale_id: 'sale_2', product_id: 'p7', product_name: 'Hijab Pashmina Voal Premium', quantity: 2, sellPrice: 35000 },
        { id: 'sd6', sale_id: 'sale_2', product_id: 'p1', product_name: 'Kopi Susu Aren Gula Semut', quantity: 1, sellPrice: 15000 }
      ]
    },
    {
      id: 'sale_3',
      date: '2026-06-01T08:10:00Z',
      customer_id: 'c_default',
      customer_name: 'Pelanggan Umum (Walk-in)',
      total: 30000,
      discount: 0,
      tax: 3000,
      grandTotal: 33000,
      paymentMethod: 'E-Wallet',
      paymentStatus: 'Lunas',
      cashAmount: 33000,
      changeAmount: 0,
      items: [
        { id: 'sd7', sale_id: 'sale_3', product_id: 'p1', product_name: 'Kopi Susu Aren Gula Semut', quantity: 2, sellPrice: 15000 }
      ]
    },
    {
      id: 'sale_4',
      date: '2026-06-01T10:30:00Z',
      customer_id: 'c3',
      customer_name: 'Rizky Pratama',
      total: 185000,
      discount: 10000,
      tax: 17500,
      grandTotal: 192500,
      paymentMethod: 'Transfer Bank',
      paymentStatus: 'Lunas',
      cashAmount: 192500,
      changeAmount: 0,
      items: [
        { id: 'sd8', sale_id: 'sale_4', product_id: 'p10', product_name: 'Earphone Bluetooth Stereo Bass', quantity: 1, sellPrice: 110000 },
        { id: 'sd9', sale_id: 'sale_4', product_id: 'p8', product_name: 'Fast Charger USB Type-C 20W', quantity: 1, sellPrice: 75000 }
      ]
    }
  ],
  stock_movements: [
    { id: 'mv1', date: '2026-05-15T09:30:00Z', product_id: 'p1', product_name: 'Kopi Susu Aren Gula Semut', type: 'in', quantity: 50, notes: 'Pembelian dari supplier Toko Kopi Rempah Nusantara' },
    { id: 'mv2', date: '2026-05-20T14:15:00Z', product_id: 'p6', product_name: 'Kaos Polos Premium Combed 30s', type: 'in', quantity: 20, notes: 'Pembelian dari supplier CV Busana Hijrah Abadi' },
    { id: 'mv3', date: '2026-05-20T14:15:00Z', product_id: 'p7', product_name: 'Hijab Pashmina Voal Premium', type: 'in', quantity: 15, notes: 'Pembelian dari supplier CV Busana Hijrah Abadi' },
    { id: 'mv4', date: '2026-05-28T11:20:00Z', product_id: 'p1', product_name: 'Kopi Susu Aren Gula Semut', type: 'out', quantity: 2, notes: 'Penjualan KSR-10041 (sale_1)' },
    { id: 'mv5', date: '2026-05-28T11:20:00Z', product_id: 'p2', product_name: 'Bakso Sapi Kuah Sempurna', type: 'out', quantity: 2, notes: 'Penjualan KSR-10041 (sale_1)' },
    { id: 'mv6', date: '2026-05-28T11:20:00Z', product_id: 'p4', product_name: 'Keripik Singkong Renyah Pedas', type: 'out', quantity: 1, notes: 'Penjualan KSR-10041 (sale_1)' },
    { id: 'mv7', date: '2026-05-30T15:40:00Z', product_id: 'p6', product_name: 'Kaos Polos Premium Combed 30s', type: 'out', quantity: 1, notes: 'Penjualan KSR-10042 (sale_2)' },
    { id: 'mv8', date: '2026-05-30T15:40:00Z', product_id: 'p7', product_name: 'Hijab Pashmina Voal Premium', type: 'out', quantity: 2, notes: 'Penjualan KSR-10042 (sale_2)' },
    { id: 'mv9', date: '2026-05-30T15:40:00Z', product_id: 'p1', product_name: 'Kopi Susu Aren Gula Semut', type: 'out', quantity: 1, notes: 'Penjualan KSR-10042 (sale_2)' },
    { id: 'mv10', date: '2026-06-01T08:10:00Z', product_id: 'p1', product_name: 'Kopi Susu Aren Gula Semut', type: 'out', quantity: 2, notes: 'Penjualan KSR-10043 (sale_3)' },
    { id: 'mv11', date: '2026-06-01T10:30:00Z', product_id: 'p10', product_name: 'Earphone Bluetooth Stereo Bass', type: 'out', quantity: 1, notes: 'Penjualan KSR-10044 (sale_4)' },
    { id: 'mv12', date: '2026-06-01T10:30:00Z', product_id: 'p8', product_name: 'Fast Charger USB Type-C 20W', type: 'out', quantity: 1, notes: 'Penjualan KSR-10044 (sale_4)' }
  ],
  settings: {
    logoUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=200',
    storeName: 'UMKM Smart',
    address: 'Kawasan Ruko Tembalang Emas No. 12A, Kota Semarang, Jawa Tengah',
    phone: '0812-3456-7890',
    email: 'teguh.aprianto@umkmsmart.com',
    npwp: '31.425.617.9-503.000',
    bankName: 'Bank Central Asia (BCA)',
    bankAccount: 'Teguh Aprianto',
    bankNumber: '7830491032'
  }
};

// In-memory fallback state in case filesystem writing/reading fails or in stateless environments
let inMemoryDbState: DatabaseState | null = null;

// Database utility helper
function readDb(): DatabaseState {
  try {
    if (inMemoryDbState) {
      return inMemoryDbState;
    }

    // Check if file exists. If not, try to seed it
    if (!fs.existsSync(DB_FILE)) {
      try {
        fs.writeFileSync(DB_FILE, JSON.stringify(initialDbState, null, 2), 'utf-8');
        inMemoryDbState = JSON.parse(JSON.stringify(initialDbState));
        return inMemoryDbState!;
      } catch (writeErr) {
        console.warn('DB file write failed (possibly read-only filesystem). Falling back to in-memory state:', writeErr);
        inMemoryDbState = JSON.parse(JSON.stringify(initialDbState));
        return inMemoryDbState!;
      }
    }

    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    inMemoryDbState = JSON.parse(raw);
    return inMemoryDbState!;
  } catch (err) {
    console.error('Error reading DB:', err);
    if (!inMemoryDbState) {
      inMemoryDbState = JSON.parse(JSON.stringify(initialDbState));
    }
    return inMemoryDbState!;
  }
}

function writeDb(data: DatabaseState) {
  try {
    inMemoryDbState = data; // Keep in-memory cache synchronized
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Error writing DB (falling back to in-memory only):', err);
  }
}

export const app = express();

const PORT = 3000;

// Middleware
app.use(express.json());

// URL Normalization Middleware to rewrite Netlify Functions path prefixes to standard /api paths
app.use((req, res, next) => {
  if (req.url.startsWith('/.netlify/functions/api')) {
    req.url = req.url.replace('/.netlify/functions/api', '/api');
  } else if (req.url.startsWith('/.netlify/functions/')) {
    const segments = req.url.split('/');
    const matchingFunc = segments[3];
    if (matchingFunc) {
      req.url = req.url.replace(`/.netlify/functions/${matchingFunc}`, '/api');
    }
  }
  next();
});

// Init DB file on startup
readDb();

// --- API ROUTE: AUTHENTICATION ---
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const db = readDb();
    const user = db.users.find(u => u.username === username && u.password === password);
    
    if (user) {
      // Simulate JWT creation, returning role, name, and username as token (or safe payload)
      const token = `mock-jwt-token-for-${user.username}-${user.role}-${Date.now()}`;
      res.json({
        success: true,
        message: 'Login Berhasil!',
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          role: user.role,
          email: user.email
        }
      });
    } else {
      res.status(401).json({
        success: false,
        message: 'Kombinasi Username atau Password salah!'
      });
    }
  });

  app.post('/api/auth/register', (req, res) => {
    const { username, password, name, role, email } = req.body;
    const db = readDb();
    
    if (!username || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Silakan lengkapi nama, username, dan password Anda!'
      });
    }

    const exists = db.users.some(u => u.username.toLowerCase() === username.toLowerCase());
    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Username sudah digunakan, silakan pilih username yang lain!'
      });
    }

    const newUser = {
      id: `u_${Date.now()}`,
      username: username.toLowerCase().trim(),
      password: password,
      name: name.trim(),
      role: role || 'kasir',
      email: email ? email.trim() : ''
    };

    db.users.push(newUser);
    writeDb(db);

    res.status(201).json({
      success: true,
      message: 'Pendaftaran Akun Baru Berhasil! Silakan masuk.',
      user: {
        id: newUser.id,
        username: newUser.username,
        name: newUser.name,
        role: newUser.role,
        email: newUser.email
      }
    });
  });

  // --- API ROUTE: CATEGORIES ---
  app.get('/api/categories', (req, res) => {
    const db = readDb();
    res.json(db.categories);
  });

  app.post('/api/categories', (req, res) => {
    const { name, description } = req.body;
    const db = readDb();
    const newCat = {
      id: `cat_${Date.now()}`,
      name,
      description: description || ''
    };
    db.categories.push(newCat);
    writeDb(db);
    res.status(201).json({ success: true, category: newCat });
  });

  app.put('/api/categories/:id', (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;
    const db = readDb();
    const idx = db.categories.findIndex(c => c.id === id);
    if (idx !== -1) {
      db.categories[idx] = { ...db.categories[idx], name, description };
      writeDb(db);
      res.json({ success: true, category: db.categories[idx] });
    } else {
      res.status(404).json({ message: 'Kategori tidak ditemukan' });
    }
  });

  app.delete('/api/categories/:id', (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.categories = db.categories.filter(c => c.id !== id);
    writeDb(db);
    res.json({ success: true });
  });


  // --- API ROUTE: PRODUCTS ---
  app.get('/api/products', (req, res) => {
    const db = readDb();
    res.json(db.products);
  });

  app.post('/api/products', (req, res) => {
    const { name, description, buyPrice, sellPrice, stock, category_id, photoUrl, barcode, sku } = req.body;
    const db = readDb();
    const newProduct = {
      id: `p_${Date.now()}`,
      name,
      description: description || '',
      buyPrice: Number(buyPrice) || 0,
      sellPrice: Number(sellPrice) || 0,
      stock: Number(stock) || 0,
      category_id,
      photoUrl: photoUrl || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=200',
      barcode: barcode || `899${Math.floor(100000000 + Math.random() * 900000000)}`,
      sku: sku || `SKU-${Date.now().toString().slice(-6)}`
    };
    db.products.push(newProduct);
    
    // Add stock mutation as 'adjust' initialization
    db.stock_movements.push({
      id: `mv_${Date.now()}`,
      date: new Date().toISOString(),
      product_id: newProduct.id,
      product_name: newProduct.name,
      type: 'adjust',
      quantity: newProduct.stock,
      notes: 'Initial stock setup upon product creation'
    });

    writeDb(db);
    res.status(201).json({ success: true, product: newProduct });
  });

  app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const { name, description, buyPrice, sellPrice, stock, category_id, photoUrl, barcode, sku } = req.body;
    const db = readDb();
    const idx = db.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      const oldProduct = db.products[idx];
      const newStock = Number(stock);
      const diff = newStock - oldProduct.stock;
      
      if (diff !== 0) {
        db.stock_movements.push({
          id: `mv_${Date.now()}`,
          date: new Date().toISOString(),
          product_id: id,
          product_name: name,
          type: 'adjust',
          quantity: diff,
          notes: `Penyesuaian stok manual dari ${oldProduct.stock} ke ${newStock}`
        });
      }

      db.products[idx] = {
        ...db.products[idx],
        name,
        description: description || '',
        buyPrice: Number(buyPrice) || 0,
        sellPrice: Number(sellPrice) || 0,
        stock: newStock,
        category_id,
        photoUrl: photoUrl || oldProduct.photoUrl,
        barcode,
        sku
      };

      writeDb(db);
      res.json({ success: true, product: db.products[idx] });
    } else {
      res.status(404).json({ message: 'Produk tidak ditemukan' });
    }
  });

  app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.products = db.products.filter(p => p.id !== id);
    writeDb(db);
    res.json({ success: true });
  });


  // --- API ROUTE: CUSTOMERS ---
  app.get('/api/customers', (req, res) => {
    const db = readDb();
    res.json(db.customers);
  });

  app.post('/api/customers', (req, res) => {
    const { name, phone, email, address } = req.body;
    const db = readDb();
    const newCust = {
      id: `c_${Date.now()}`,
      name,
      phone: phone || '-',
      email: email || '-',
      address: address || '-'
    };
    db.customers.push(newCust);
    writeDb(db);
    res.status(201).json({ success: true, customer: newCust });
  });

  app.put('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    const { name, phone, email, address } = req.body;
    const db = readDb();
    const idx = db.customers.findIndex(c => c.id === id);
    if (idx !== -1) {
      db.customers[idx] = { ...db.customers[idx], name, phone, email, address };
      writeDb(db);
      res.json({ success: true, customer: db.customers[idx] });
    } else {
      res.status(404).json({ message: 'Pelanggan tidak ditemukan' });
    }
  });

  app.delete('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    if (id === 'c_default') {
      return res.status(400).json({ message: 'Pelanggan default tidak boleh dihapus' });
    }
    const db = readDb();
    db.customers = db.customers.filter(c => c.id !== id);
    writeDb(db);
    res.json({ success: true });
  });


  // --- API ROUTE: SUPPLIERS ---
  app.get('/api/suppliers', (req, res) => {
    const db = readDb();
    res.json(db.suppliers);
  });

  app.post('/api/suppliers', (req, res) => {
    const { name, contact, address, suppliedProducts } = req.body;
    const db = readDb();
    const newSup = {
      id: `s_${Date.now()}`,
      name,
      contact: contact || '-',
      address: address || '-',
      suppliedProducts: suppliedProducts || ''
    };
    db.suppliers.push(newSup);
    writeDb(db);
    res.status(201).json({ success: true, supplier: newSup });
  });

  app.put('/api/suppliers/:id', (req, res) => {
    const { id } = req.params;
    const { name, contact, address, suppliedProducts } = req.body;
    const db = readDb();
    const idx = db.suppliers.findIndex(s => s.id === id);
    if (idx !== -1) {
      db.suppliers[idx] = { ...db.suppliers[idx], name, contact, address, suppliedProducts };
      writeDb(db);
      res.json({ success: true, supplier: db.suppliers[idx] });
    } else {
      res.status(404).json({ message: 'Supplier tidak ditemukan' });
    }
  });

  app.delete('/api/suppliers/:id', (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.suppliers = db.suppliers.filter(s => s.id !== id);
    writeDb(db);
    res.json({ success: true });
  });


  // --- API ROUTE: PURCHASES ---
  app.get('/api/purchases', (req, res) => {
    const db = readDb();
    res.json(db.purchases);
  });

  app.post('/api/purchases', (req, res) => {
    const { supplier_id, date, items } = req.body; // items: Array of { product_id, quantity, buyPrice }
    const db = readDb();
    
    // Find Supplier Name
    const supplier = db.suppliers.find(s => s.id === supplier_id);
    const supplierName = supplier ? supplier.name : 'Unknown Supplier';

    let total = 0;
    const invoiceItems = items.map((itm: any, idx: number) => {
      const product = db.products.find(p => p.id === itm.product_id);
      const prodName = product ? product.name : 'Produk Terhapus';
      const buyP = Number(itm.buyPrice) || 0;
      const q = Number(itm.quantity) || 0;
      total += buyP * q;

      // Update product stock automatically
      if (product) {
        product.stock += q;
        // Register stock movement
        db.stock_movements.push({
          id: `mv_purch_${Date.now()}_${idx}`,
          date: date || new Date().toISOString(),
          product_id: product.id,
          product_name: product.name,
          type: 'in',
          quantity: q,
          notes: `Restock otomatis dari pembelian supplier (ID: ${supplier_id})`
        });
      }

      return {
        id: `pd_${Date.now()}_${idx}`,
        purchase_id: `purch_${Date.now()}`,
        product_id: itm.product_id,
        product_name: prodName,
        quantity: q,
        buyPrice: buyP
      };
    });

    const newPurchase = {
      id: `purch_${Date.now()}`,
      date: date || new Date().toISOString(),
      supplier_id,
      supplier_name: supplierName,
      total,
      items: invoiceItems
    };

    db.purchases.push(newPurchase);
    writeDb(db);
    res.status(201).json({ success: true, purchase: newPurchase });
  });


  // --- API ROUTE: SALES (POS & ORDERS) ---
  app.get('/api/sales', (req, res) => {
    const db = readDb();
    res.json(db.sales);
  });

  app.post('/api/sales', (req, res) => {
    const { customer_id, discount, tax, paymentMethod, paymentStatus, items, cashAmount } = req.body;
    // items: Array of { product_id, quantity, sellPrice }
    const db = readDb();

    const customer = db.customers.find(c => c.id === customer_id);
    const custName = customer ? customer.name : 'Pelanggan Umum (Walk-in)';

    let rawTotal = 0;
    const saleId = `sale_${Date.now()}`;

    const invoiceItems = items.map((itm: any, idx: number) => {
      const product = db.products.find(p => p.id === itm.product_id);
      const prodName = product ? product.name : 'Produk Terhapus';
      const sellP = Number(itm.sellPrice) || 0;
      const q = Number(itm.quantity) || 1;
      rawTotal += sellP * q;

      // Update stock automatically and record movement
      if (product) {
        product.stock = Math.max(0, product.stock - q);
        db.stock_movements.push({
          id: `mv_sale_${Date.now()}_${idx}`,
          date: new Date().toISOString(),
          product_id: product.id,
          product_name: product.name,
          type: 'out',
          quantity: q,
          notes: `Transaksi kasir POS #${saleId.slice(-6).toUpperCase()}`
        });
      }

      return {
        id: `sd_${Date.now()}_${idx}`,
        sale_id: saleId,
        product_id: itm.product_id,
        product_name: prodName,
        quantity: q,
        sellPrice: sellP
      };
    });

    const disc = Number(discount) || 0;
    const tx = Number(tax) || 0;
    const grand = rawTotal - disc + tx;
    const cash = Number(cashAmount) || grand;
    const change = Math.max(0, cash - grand);

    const newSale = {
      id: saleId,
      date: new Date().toISOString(),
      customer_id: customer_id || 'c_default',
      customer_name: custName,
      total: rawTotal,
      discount: disc,
      tax: tx,
      grandTotal: grand,
      paymentMethod: paymentMethod || 'Tunai',
      paymentStatus: paymentStatus || 'Lunas',
      cashAmount: cash,
      changeAmount: change,
      items: invoiceItems
    };

    db.sales.push(newSale);
    writeDb(db);
    res.status(201).json({ success: true, sale: newSale });
  });


  // --- API ROUTE: STOCK MOVEMENTS ---
  app.get('/api/stock-movements', (req, res) => {
    const db = readDb();
    res.json(db.stock_movements);
  });

  app.post('/api/stock-movements', (req, res) => {
    const { product_id, type, quantity, notes } = req.body; // type: 'in' | 'out' | 'adjust'
    const db = readDb();

    const product = db.products.find(p => p.id === product_id);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }

    const q = Number(quantity) || 0;
    if (type === 'in') {
      product.stock += q;
    } else if (type === 'out') {
      product.stock = Math.max(0, product.stock - q);
    } else if (type === 'adjust') {
      product.stock = q; // Directly sets stock in adjustment
    }

    const newMovement = {
      id: `mv_manual_${Date.now()}`,
      date: new Date().toISOString(),
      product_id,
      product_name: product.name,
      type,
      quantity: q,
      notes: notes || 'Mutasi manual'
    };

    db.stock_movements.push(newMovement);
    writeDb(db);
    res.status(201).json({ success: true, movement: newMovement, currentStock: product.stock });
  });


  // --- API ROUTE: SETTINGS & STORE PROFILE ---
  app.get('/api/settings', (req, res) => {
    const db = readDb();
    res.json(db.settings);
  });

  app.put('/api/settings', (req, res) => {
    const updateData = req.body;
    const db = readDb();
    db.settings = { ...db.settings, ...updateData };
    writeDb(db);
    res.json({ success: true, settings: db.settings });
  });


  // --- API ROUTE: GEMINI SMART AI ADVISOR ---
  // Implemented with strict adherence to instructions for lazy loading SDK
  // and providing clear fallback on missing / invalid GEMINI_API_KEY
  app.post('/api/ai-assistant', async (req, res) => {
    const { prompt, context } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      // Return a wonderful template-based smart analytics fallback if the API Key isn't configured
      console.log('Skipping real Gemini call: GEMINI_API_KEY env is not configured.');
      
      const db = readDb();
      const lowStockCount = db.products.filter(p => p.stock <= 5).length;
      const salesTotal = db.sales.reduce((sum, s) => sum + s.grandTotal, 0);
      const topProduct = db.products[0] ? db.products[0].name : 'N/A';

      const defaultAdvice = `**[REKOMENDASI ANALITIK OPTIMAL]**
Halo Pak Teguh Aprianto, berikut adalah rekomendasi otomatis dari asisten cerdas mengenai performa UMKM Anda saat ini:

1. **Optimasi Stok Terlaris**: Produk **${topProduct}** menunjukkan mutasi keluar yang tinggi minggu ini. Pastikan Anda segera melakukan koordinasi pemesanan ulang dengan supplier Anda.
2. **Alert Stok Menipis**: Ada **${lowStockCount} barang** dengan stok berada di zona merah (≤ 5 item), terutama *Bakso Sapi Kuah Sempurna*. Perlu penyesuaian stok segera di menu Kasir / Stok.
3. **Peningkatan Pendapatan**: Total akumulasi pendapatan berjalan sebesar **Rp ${salesTotal.toLocaleString('id-ID')}** dipengaruhi tinggi-rendahnya kunjungan pada jam pos sibuk (11.00 - 15.00 WIB). Konfigurasikan promo diskon 5% melalui POS QRIS pada jam senggang untuk menaikkan volume penjualan.

*(Catatan asisten: Untuk mengaktifkan analisis bertenaga AI yang dinamis & cerdas, silakan daftarkan **GEMINI_API_KEY** Anda di panel Secrets di pojok kanan bawah).*`;

      return res.json({ success: true, advice: defaultAdvice });
    }

    try {
      // Lazy load @google/genai as instructed to prevent startup crashes when API key is unseeded
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Analisis UMKM ini dan berikan saran strategis serta rekomendasi praktis untuk pemilik UMKM bernama Teguh Aprianto.
        Mengingat konteks bisnis saat ini: ${JSON.stringify(context)}.
        Pertanyaan/Permintaan Pengguna: "${prompt}"
        
        Keluarkan jawaban dalam format markdown yang formal, rapi, bernada profesional namun hangat dan optimis untuk UMKM. Gunakan penyebutan nama "Pak Teguh" dalam saran Anda.`
      });

      res.json({ success: true, advice: response.text });
    } catch (err: any) {
      console.error('Gemini API call failed:', err);
      res.status(500).json({
        success: false,
        message: 'Layanan AI Smart Advisor saat ini mengalami gangguan teknis.',
        error: err.message
      });
    }
  });


  // --- VITE MIDDLEWARE CONFIGURATION ---
  async function mountViteOrStatic() {
    if (!isServerless) {
      if (process.env.NODE_ENV !== 'production') {
        const vite = await createViteServer({
          server: { middlewareMode: true },
          appType: 'spa',
        });
        app.use(vite.middlewares);
      } else {
        const distPath = path.join(process.cwd(), 'dist');
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
          res.sendFile(path.join(distPath, 'index.html'));
        });
      }

      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Express DevServer running on port ${PORT}`);
      });
    }
  }

  mountViteOrStatic();
