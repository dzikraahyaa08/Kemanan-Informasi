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
  },

  /**
   * Menambahkan produk sepatu Nike baru (POST /api/products - Khusus Admin)
   */
  createProduct: async (req, res, next) => {
    try {
      const { id, name, price, image, sizes } = req.body;
      if (!id || !name || !Number.isFinite(Number(price)) || Number(price) <= 0) {
        return res.status(400).json({ success: false, message: 'ID, nama produk, dan harga valid wajib diisi.' });
      }

      const existing = await db.getProductById(id);
      if (existing) {
        return res.status(400).json({ success: false, message: `Produk dengan ID '${id}' sudah terdaftar.` });
      }

      const normalizedSizes = Array.isArray(sizes) && sizes.length > 0
        ? sizes
        : [
            { size: '40', stock: 5 },
            { size: '41', stock: 5 },
            { size: '42', stock: 5 },
            { size: '43', stock: 5 }
          ];

      const created = await db.createProduct({
        id: String(id).trim().toUpperCase(),
        name: String(name).trim(),
        brand: 'Nike',
        price: Number(price),
        image: image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
        sizes: normalizedSizes
      });

      await db.addAuditLog({
        actor: req.user.username,
        role: 'Administrator',
        category5A: 'Administration',
        action: 'PRODUCT_CREATE',
        status: 'SUCCESS',
        severity: 'INFO',
        description: `Admin menambahkan produk baru '${created.name}' (${created.id}) seharga Rp ${created.price.toLocaleString('id-ID')}`
      });

      return res.status(201).json({ success: true, message: 'Produk berhasil ditambahkan!', data: created });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * Memperbarui harga dan stok produk (PUT /api/products/:id - Khusus Admin)
   */
  updateProduct: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { price, sizes } = req.body;
      if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) <= 0)) {
        return res.status(400).json({ success: false, message: 'Harga produk harus lebih dari 0.' });
      }

      const updated = await db.updateProduct(id, { price, sizes });
      if (!updated) {
        return res.status(404).json({ success: false, message: `Produk '${id}' tidak ditemukan.` });
      }

      await db.addAuditLog({
        actor: req.user.username,
        role: 'Administrator',
        category5A: 'Administration',
        action: 'PRODUCT_UPDATE',
        status: 'SUCCESS',
        severity: 'INFO',
        description: `Admin memperbarui harga/stok produk '${updated.name}' (${updated.id})`
      });

      return res.json({ success: true, message: 'Stok & harga produk berhasil diperbarui!', data: updated });
    } catch (err) {
      return next(err);
    }
  }
};
