/**
 * ============================================================================
 * FILE: schemas/audit.schema.js
 * DESKRIPSI: Definisi skema validasi Joi untuk endpoint Pusat Audit Keamanan (A5).
 * Memastikan parameter filter pencarian, severity, dan kategori 5A sesuai
 * dengan daftar whitelist resmi.
 * ============================================================================
 */

import Joi from 'joi';
import { ALLOWED_5A_CATEGORIES, ALLOWED_SEVERITIES } from '../config/constants.js';

/**
 * Skema validasi query parameter untuk endpoint GET /api/audit
 */
export const auditQuerySchema = Joi.object({
  // Mengizinkan string kosong ('') saat input pencarian di frontend belum diisi
  search: Joi.string()
    .trim()
    .allow('')
    .max(100)
    .optional()
    .messages({
      'string.base': 'Kata kunci pencarian audit harus berupa teks.',
      'string.max': 'Kata kunci pencarian audit maksimal 100 karakter.'
    }),

  severity: Joi.string()
    .trim()
    .valid('', ...ALLOWED_SEVERITIES)
    .optional()
    .messages({
      'string.base': 'Filter severity harus berupa teks.',
      'any.only': `Filter severity tidak valid. Pilihan: ${ALLOWED_SEVERITIES.join(', ')}.`
    }),

  category: Joi.string()
    .trim()
    .valid('', ...ALLOWED_5A_CATEGORIES)
    .optional()
    .messages({
      'string.base': 'Filter kategori 5A harus berupa teks.',
      'any.only': `Filter kategori 5A tidak valid. Pilihan: ${ALLOWED_5A_CATEGORIES.join(', ')}.`
    })
});
