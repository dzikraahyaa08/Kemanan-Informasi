/**
 * ============================================================================
 * FILE: validations/product.validation.js
 * DESKRIPSI: Middleware validasi untuk endpoint Katalog Produk (GET /api/products)
 * menggunakan skema Joi productQuerySchema.
 * ============================================================================
 */

import { validateSchema } from './validate.js';
import { productQuerySchema } from '../schemas/product.schema.js';

// Middleware validasi query parameter pencarian produk
export const validateProductQuery = validateSchema(productQuerySchema, 'query');
