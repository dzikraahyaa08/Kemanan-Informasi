/**
 * ============================================================================
 * FILE: routes/transaction.routes.js
 * DESKRIPSI: Definisi jalur URL (Routing) khusus Transaksi Pembayaran Kasir.
 * ============================================================================
 */

import express from 'express';
import { transactionController } from '../controllers/transaction.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { validateTransaction } from '../validations/transaction.validation.js';

const router = express.Router();

// GET /api/transactions -> Cek Token JWT -> Ambil Riwayat Transaksi
router.get('/', authenticateToken, transactionController.getTransactions);

// POST /api/transactions -> Cek Token JWT -> Validasi Item, Stok & Harga -> Simpan Transaksi
router.post('/', authenticateToken, validateTransaction, transactionController.createTransaction);

export default router;
