/**
 * ============================================================================
 * FILE: middlewares/error.middleware.js
 * DESKRIPSI: Middleware penanganan error terpusat (Global Error Handler).
 * Mencegah server crash dan mencegah kebocoran stack trace ke pengguna
 * ketika terjadi kesalahan format JSON atau endpoint tidak ditemukan.
 * ============================================================================
 */

/**
 * Handler untuk menangkap request ke endpoint API yang tidak terdaftar (404 Not Found)
 */
export function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Endpoint '${req.originalUrl}' tidak ditemukan.`
  });
}

/**
 * Global Error Handler: Menangkap error pengiriman JSON yang rusak (SyntaxError)
 * maupun error internal server lainnya agar merespons dengan format JSON yang rapi.
 */
export function globalErrorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Format JSON pada request body tidak valid.'
    });
  }

  console.error('[Server Error]:', err);
  return res.status(err.status || 500).json({
    success: false,
    message: 'Terjadi kesalahan internal pada server.'
  });
}
