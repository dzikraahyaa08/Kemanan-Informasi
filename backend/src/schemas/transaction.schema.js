/**
 * ============================================================================
 * FILE: schemas/transaction.schema.js
 * DESKRIPSI: Definisi skema validasi Joi untuk endpoint Transaksi Kasir (POS).
 * Mengimplementasikan Pilar A5 (Assurance / Data Integrity): hanya menerima
 * productId, size, dan quantity pada setiap item; field harga buatan klien
 * akan dibuang otomatis oleh opsi stripUnknown.
 * ============================================================================
 */

import Joi from 'joi';
import { ALLOWED_PAYMENT_METHODS } from '../config/constants.js';

/**
 * Skema validasi untuk setiap item sepatu di dalam keranjang belanja
 */
const transactionItemSchema = Joi.object({
  productId: Joi.string()
    .trim()
    .min(1)
    .required()
    .messages({
      'string.base': 'ID produk (productId) harus berupa teks.',
      'string.empty': 'ID produk (productId) tidak boleh kosong.',
      'any.required': 'Setiap item wajib memiliki productId.'
    }),

  // Mendukung ukuran dalam bentuk teks ("42") maupun angka bulat positif (42)
  size: Joi.alternatives()
    .try(Joi.string().trim().min(1), Joi.number().integer().positive())
    .required()
    .messages({
      'alternatives.types': 'Ukuran sepatu (size) harus berupa teks atau bilangan bulat positif.',
      'any.required': 'Setiap item wajib memiliki ukuran sepatu (size).'
    }),

  quantity: Joi.number()
    .integer()
    .min(1)
    .required()
    .messages({
      'number.base': 'Jumlah pembelian (quantity) harus berupa angka.',
      'number.integer': 'Jumlah pembelian (quantity) harus berupa bilangan bulat.',
      'number.min': 'Jumlah pembelian (quantity) minimal 1.',
      'any.required': 'Setiap item wajib memiliki jumlah pembelian (quantity).'
    })
});

/**
 * Skema validasi body untuk endpoint POST /api/transactions (Checkout Kasir)
 */
export const createTransactionSchema = Joi.object({
  items: Joi.array()
    .items(transactionItemSchema)
    .min(1)
    .required()
    .messages({
      'array.base': 'Keranjang belanja (items) harus berupa daftar.',
      'array.min': 'Keranjang belanja tidak boleh kosong (minimal 1 item).',
      'any.required': 'Daftar item belanja wajib disertakan.'
    }),

  customerName: Joi.string()
    .trim()
    .allow('')
    .max(60)
    .optional()
    .default('Pelanggan Umum')
    .messages({
      'string.base': 'Nama pelanggan harus berupa teks.',
      'string.max': 'Nama pelanggan maksimal 60 karakter.'
    }),

  paymentMethod: Joi.string()
    .trim()
    .valid(...ALLOWED_PAYMENT_METHODS)
    .default('Tunai')
    .messages({
      'string.base': 'Metode pembayaran harus berupa teks.',
      'any.only': `Metode pembayaran tidak valid. Pilihan: ${ALLOWED_PAYMENT_METHODS.join(', ')}.`
    }),

  amountPaid: Joi.number()
    .min(0)
    .required()
    .messages({
      'number.base': 'Nominal uang pembayaran (amountPaid) harus berupa angka.',
      'number.min': 'Nominal uang pembayaran tidak boleh negatif.',
      'any.required': 'Nominal uang pembayaran (amountPaid) wajib diisi.'
    })
});
