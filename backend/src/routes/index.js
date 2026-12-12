/**
 * ============================================================================
 * FILE: routes/index.js
 * DESKRIPSI: Router Utama (Central Router) yang menggabungkan seluruh modul
 * route (/auth, /audit, /products, /transactions, dan /health).
 * ============================================================================
 */

import express from 'express';
import { db } from '../db/database.js';
import authRoutes from './auth.routes.js';
import auditRoutes from './audit.routes.js';
import productRoutes from './product.routes.js';
import transactionRoutes from './transaction.routes.js';

const router = express.Router();

// Pendaftaran modul route berdasarkan domain fitur
router.use('/auth', authRoutes);               // Endpoint Autentikasi (/api/auth/*)
router.use('/audit', auditRoutes);             // Endpoint Audit Keamanan A5 (/api/audit/*)
router.use('/auth/audit', auditRoutes);        // Alias kompatibilitas endpoint audit
router.use('/products', productRoutes);         // Endpoint Katalog Sepatu (/api/products/*)
router.use('/transactions', transactionRoutes); // Endpoint Transaksi Kasir (/api/transactions/*)

// Endpoint pengecekan status kesehatan server (Health Check)
router.get('/health', (req, res) => {
  res.json({ status: 'OK', store: db.getSettings() });
});

export default router;
