/**
 * ============================================================================
 * FILE: routes/product.routes.js
 * DESKRIPSI: Definisi jalur URL (Routing) khusus Katalog Sepatu Nike.
 * ============================================================================
 */

import express from 'express';
import { productController } from '../controllers/product.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';
import { validateProductQuery } from '../validations/product.validation.js';

const router = express.Router();

// GET /api/products -> Cek Token JWT -> Validasi Parameter Search -> Ambil Produk (Admin & Kasir)
router.get('/', authenticateToken, validateProductQuery, productController.getProducts);

// POST /api/products -> Khusus Admin (RBAC 403 untuk Kasir)
router.post('/', authenticateToken, authorizeRoles('admin'), productController.createProduct);

// PUT /api/products/:id -> Khusus Admin (RBAC 403 untuk Kasir)
router.put('/:id', authenticateToken, authorizeRoles('admin'), productController.updateProduct);

export default router;
