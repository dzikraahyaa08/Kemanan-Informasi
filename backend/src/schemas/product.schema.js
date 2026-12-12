/**
 * ============================================================================
 * FILE: schemas/product.schema.js
 * DESKRIPSI: Definisi skema validasi Joi untuk endpoint Katalog Sepatu Nike.
 * Memastikan parameter query pencarian (search) aman dan panjangnya wajar.
 * ============================================================================
 */

import Joi from 'joi';

/**
 * Skema validasi query parameter untuk endpoint GET /api/products
 */
export const productQuerySchema = Joi.object({
  // Mengizinkan string kosong ('') agar request pencarian kosong dari frontend tetap lolos
  search: Joi.string()
    .trim()
    .allow('')
    .max(50)
    .optional()
    .messages({
      'string.base': 'Parameter pencarian produk harus berupa teks.',
      'string.max': 'Parameter pencarian maksimal 50 karakter.'
    })
});
