/**
 * ============================================================================
 * FILE: routes/product.routes.js
 * DESKRIPSI: Definisi jalur URL (Routing) khusus Katalog Sepatu Nike.
 * ============================================================================
 */

import express from 'express';
import { productController } from '../controllers/product.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { validateProductQuery } from '../validations/product.validation.js';

const router = express.Router();

// GET /api/products -> Cek Token JWT -> Validasi Parameter Search -> Ambil Produk
router.get('/', authenticateToken, validateProductQuery, productController.getProducts);

export default router;
