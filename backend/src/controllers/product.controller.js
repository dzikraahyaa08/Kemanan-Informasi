/**
 * ============================================================================
 * FILE: controllers/product.controller.js
 * DESKRIPSI: Controller untuk menampilkan katalog sepatu Nike beserta stok ukuran.
 * ============================================================================
 */

import { db } from '../db/database.js';

export const productController = {
  /**
   * Mengambil daftar produk sepatu Nike (GET /api/products)
   */
  getProducts: async (req, res, next) => {
    try {
      const { search } = req.query;
      let products = await db.getProducts();

      // Jika ada kata kunci pencarian, saring berdasarkan nama atau merk sepatu
      if (search) {
        const q = search.toLowerCase();
        products = products.filter(
          p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
        );
      }

      return res.json({
        success: true,
        count: products.length,
        data: products
      });
    } catch (err) {
      return next(err);
    }
  }
};
