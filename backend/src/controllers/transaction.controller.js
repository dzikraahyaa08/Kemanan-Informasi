/**
 * ============================================================================
 * FILE: controllers/transaction.controller.js
 * DESKRIPSI: Controller yang memproses penyimpanan transaksi pembayaran kasir.
 * Mengikat identitas kasir dari token JWT ke nota (Pilar A5: Accountability).
 * ============================================================================
 */

import { db } from '../db/database.js';

export const transactionController = {
  /**
   * Mengambil daftar seluruh riwayat transaksi (GET /api/transactions)
   */
  getTransactions: (req, res) => {
    const list = db.getTransactions();
    return res.json({
      success: true,
      count: list.length,
      data: list
    });
  },

  /**
   * Menyimpan transaksi baru (POST /api/transactions)
   * Menggunakan data yang sudah divalidasi oleh middleware validateTransaction.
   */
  createTransaction: (req, res) => {
    const { items, customerName, paymentMethod, total, amountPaid, change } = req.validatedTransaction;

    // Simpan transaksi dengan menyertakan ID & nama kasir yang sedang bertugas
    const tx = db.createTransaction({
      cashierId: req.user.id,
      cashierName: req.user.name,
      cashierRole: req.user.role,
      customerName,
      items,
      total,
      amountPaid,
      change,
      paymentMethod
    });

    return res.status(201).json({
      success: true,
      message: 'Transaksi berhasil disimpan!',
      data: tx
    });
  }
};
