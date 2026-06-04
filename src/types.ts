/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'kasir' | 'owner';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  category_id: string;
  photoUrl: string;
  barcode: string;
  sku: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  purchaseHistoryCount?: number;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  address: string;
  suppliedProducts: string; // Deskripsi produk yang disuplai
}

export interface PurchaseDetail {
  id: string;
  purchase_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  buyPrice: number;
}

export interface Purchase {
  id: string;
  date: string;
  supplier_id: string;
  supplier_name: string;
  total: number;
  items: PurchaseDetail[];
}

export interface SaleDetail {
  id: string;
  sale_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  sellPrice: number;
}

export interface Sale {
  id: string;
  date: string;
  customer_id?: string;
  customer_name?: string;
  total: number;
  discount: number;
  tax: number;
  grandTotal: number;
  paymentMethod: 'Tunai' | 'Transfer Bank' | 'QRIS' | 'E-Wallet';
  paymentStatus: 'Lunas' | 'Belum Lunas';
  cashAmount?: number;
  changeAmount?: number;
  items: SaleDetail[];
}

export interface StockMovement {
  id: string;
  date: string;
  product_id: string;
  product_name: string;
  type: 'in' | 'out' | 'adjust';
  quantity: number;
  notes: string;
}

export interface Payment {
  id: string;
  date: string;
  sale_id: string;
  method: string;
  amount: number;
  status: string;
}

export interface StoreSettings {
  logoUrl: string;
  storeName: string;
  ownerName?: string;
  address: string;
  phone: string;
  email: string;
  npwp: string;
  bankAccount: string;
  bankName: string;
  bankNumber: string;
}
