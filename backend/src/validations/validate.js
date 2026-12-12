/**
 * ============================================================================
 * FILE: validations/validate.js
 * DESKRIPSI: Factory middleware generik untuk memvalidasi request HTTP
 * (body, query, atau params) menggunakan skema Joi.
 * Mengimplementasikan Pilar A5: Assurance / Data Integrity.
 * ============================================================================
 */

/**
 * Menghasilkan middleware Express yang memvalidasi req[source] terhadap schema Joi.
 * @param {import('joi').ObjectSchema} schema - Skema Joi yang digunakan untuk validasi
 * @param {'body'|'query'|'params'} source - Bagian request yang divalidasi (default: 'body')
 */
export function validateSchema(schema, source = 'body') {
  return (req, res, next) => {
    const dataToValidate = req[source] || {};

    // Jalankan validasi Joi:
    // - abortEarly: false -> kumpulkan semua error validasi sekaligus
    // - stripUnknown: true -> buang field liar/tidak dikenal (cegah Price Tampering)
    // - convert: true -> konversi tipe data aman & terapkan nilai default skema
    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false,
      stripUnknown: true,
      convert: true
    });

    if (error) {
      const errors = error.details.map(detail => detail.message);
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors
      });
    }

    // Simpan data yang sudah bersih, tersanitasi, dan terkonversi kembali ke request
    req[source] = value;
    return next();
  };
}
