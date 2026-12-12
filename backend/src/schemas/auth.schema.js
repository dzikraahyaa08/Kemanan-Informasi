/**
 * ============================================================================
 * FILE: schemas/auth.schema.js
 * DESKRIPSI: Definisi skema validasi Joi untuk fitur Autentikasi Pengguna.
 * Mengatur tipe data, panjang minimal/maksimal, dan pesan error berbahasa
 * Indonesia agar input login aman sebelum diproses oleh controller.
 * ============================================================================
 */

import Joi from 'joi';

/**
 * Skema validasi body untuk endpoint POST /api/auth/login
 */
export const loginSchema = Joi.object({
  username: Joi.string()
    .trim()
    .min(3)
    .max(30)
    .required()
    .messages({
      'string.base': 'Username harus berupa teks.',
      'string.empty': 'Username tidak boleh kosong.',
      'string.min': 'Panjang username minimal 3 karakter.',
      'string.max': 'Panjang username maksimal 30 karakter.',
      'any.required': 'Username wajib diisi.'
    }),

  password: Joi.string()
    .min(4)
    .max(50)
    .required()
    .messages({
      'string.base': 'Password harus berupa teks.',
      'string.empty': 'Password tidak boleh kosong.',
      'string.min': 'Panjang password minimal 4 karakter.',
      'string.max': 'Panjang password maksimal 50 karakter.',
      'any.required': 'Password wajib diisi.'
    })
});
