/**
 * ============================================================================
 * FILE: validations/transaction.validation.js
 * DESKRIPSI: Middleware validasi untuk endpoint Transaksi Kasir (POST /api/transactions).
 * Menggabungkan validasi struktur input berbasis Joi (createTransactionSchema)
 * dengan verifikasi integritas bisnis terhadap database (cek stok, ukuran,
 * dan penghitungan ulang harga resmi server - Anti Price Tampering).
 * Mengimplementasikan Pilar A5: Assurance / Data Integrity.
 * ============================================================================
 */

import { validateSchema } from './validate.js';
import { createTransactionSchema } from '../schemas/transaction.schema.js';
import { db } from '../db/database.js';

/**
 * Middleware tahap kedua setelah Joi: memverifikasi keabsahan item, stok fisik
 * (termasuk akumulasi item duplikat di keranjang), harga resmi dari database,
 * serta kecukupan uang pembayaran.
 */
async function verifyTransactionIntegrity(req, res, next) {
  try {
    const { items, customerName, paymentMethod, amountPaid } = req.body;

    const sanitizedItems = [];
    const requestedQtyMap = new Map(); // Menjaga agar item duplikat tidak melewati batas stok
    let authoritativeTotal = 0;

    for (const item of items) {
      // 1. Cek apakah produk sepatu benar-benar ada di database
      const product = await db.getProductById(item.productId);
    if (!product) {
      return res.status(400).json({
        success: false,
        message: `Produk dengan ID '${item.productId}' tidak ditemukan.`
      });
    }

    // 2. Cek apakah ukuran sepatu tersedia pada model tersebut
    const sizeObj = product.sizes?.find(s => String(s.size) === String(item.size));
    if (!sizeObj) {
      return res.status(400).json({
        success: false,
        message: `Ukuran EU ${item.size} tidak tersedia untuk '${product.name}'.`
      });
    }

    // 3. Akumulasikan jumlah beli per kombinasi produk+ukuran untuk mencegah bypass stok via item ganda
    const stockKey = `${product.id}:${sizeObj.size}`;
    const accumulatedQty = (requestedQtyMap.get(stockKey) || 0) + item.quantity;
    if (sizeObj.stock < accumulatedQty) {
      return res.status(400).json({
        success: false,
        message: `Stok '${product.name}' ukuran EU ${item.size} tidak mencukupi (tersisa ${sizeObj.stock}).`
      });
    }
    requestedQtyMap.set(stockKey, accumulatedQty);

    // 4. Hitung subtotal menggunakan harga resmi dari database, BUKAN dari klien
    const subtotal = product.price * item.quantity;
    authoritativeTotal += subtotal;

    sanitizedItems.push({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      size: String(sizeObj.size),
      price: product.price,
      quantity: item.quantity,
      subtotal
    });
  }

  // 5. Pastikan nominal uang pembayaran tidak kurang dari total tagihan resmi server
  if (amountPaid < authoritativeTotal) {
    return res.status(400).json({
      success: false,
      message: `Uang pembayaran tidak valid atau kurang dari total tagihan (Rp ${authoritativeTotal.toLocaleString('id-ID')}).`
    });
  }

  // 6. Pastikan nama pelanggan memiliki nilai fallback apabila hanya berupa string kosong
  const safeCustomerName =
    customerName && customerName.trim().length > 0
      ? customerName.trim()
      : 'Pelanggan Umum';

  // 7. Simpan objek transaksi yang telah terverifikasi penuh ke req.validatedTransaction
  req.validatedTransaction = {
    items: sanitizedItems,
    customerName: safeCustomerName,
    paymentMethod,
    total: authoritativeTotal,
    amountPaid,
    change: amountPaid - authoritativeTotal
  };

    return next();
  } catch (err) {
    return next(err);
  }
}

// Gabungkan validasi skema Joi + verifikasi integritas database dalam satu rantai middleware
export const validateTransaction = [
  validateSchema(createTransactionSchema, 'body'),
  verifyTransactionIntegrity
];
