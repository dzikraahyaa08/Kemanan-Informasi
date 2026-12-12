/**
 * ============================================================================
 * FILE: controllers/audit.controller.js
 * DESKRIPSI: Controller untuk mengelola Pusat Audit Keamanan & Log Aktivitas (A5).
 * Meliputi pembacaan log, perhitungan statistik KPI, reset log, & ekspor CSV.
 * ============================================================================
 */

import { db } from '../db/database.js';

export const auditController = {
  /**
   * Mengambil daftar log audit beserta statistik ringkasan (GET /api/audit)
   */
  getAuditLogs: async (req, res, next) => {
    try {
      const { search, severity, category } = req.query;
      const allLogs = await db.getAuditLogs();
      let list = [...allLogs];

    // Filter berdasarkan Kategori 5A (Authentication, Authorization, Accounting, Auditing, Availability)
    if (category && category !== 'Semua Kategori') {
      list = list.filter(l => String(l.category5A || '').toLowerCase() === category.toLowerCase());
    }

    // Filter berdasarkan Tingkat Bahaya / Severity (INFO, WARNING, CRITICAL)
    if (severity && severity !== 'Semua Tingkat') {
      list = list.filter(l => String(l.severity || '').toLowerCase() === severity.toLowerCase());
    }

    // Filter berdasarkan kata kunci pencarian (nama aktor, jenis aksi, atau keterangan)
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        l =>
          String(l.actor || '').toLowerCase().includes(q) ||
          String(l.action || '').toLowerCase().includes(q) ||
          String(l.description || '').toLowerCase().includes(q)
      );
    }

    // Hitung 4 angka statistik KPI untuk kartu di halaman Audit Keamanan (A5)
    const stats = {
      total: allLogs.length,
      loginSuccess: allLogs.filter(l => l.action === 'AUTH_LOGIN_SUCCESS').length,
      warnings: allLogs.filter(l => l.severity === 'WARNING' || l.status === 'FAILED').length,
      critical: allLogs.filter(l => l.severity === 'CRITICAL').length
    };

    return res.json({
      success: true,
      count: list.length,
      stats,
      data: list
    });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * Mereset daftar log audit ke data awal (POST /api/audit/reset)
   */
  resetLogs: async (req, res, next) => {
    try {
      await db.resetAuditLogs();

      // Catat siapa yang melakukan reset log ke dalam Audit Trail
      await db.addAuditLog({
        actor: req.user.username,
        role: req.user.role === 'admin' ? 'Administrator' : 'Staff Kasir',
        category5A: 'Auditing',
        action: 'AUDIT_RESET_LOG',
        status: 'SUCCESS',
        severity: 'WARNING',
        description: `Log audit di-reset oleh pengguna ${req.user.name}`
      });

      return res.json({
        success: true,
        message: 'Log audit berhasil di-reset.',
        data: await db.getAuditLogs()
      });
    } catch (err) {
      return next(err);
    }
  },

  /**
   * Mengekspor seluruh rekaman Audit Trail ke dalam file CSV (GET /api/audit/export)
   */
  exportCSV: async (req, res, next) => {
    try {
      const logs = await db.getAuditLogs();
      let csv = 'ID,Waktu,Aktor,Peran,Kategori 5A,Aksi,Status,Tingkat,Keterangan\n';

      for (const l of logs) {
        csv += `"${l.id}","${l.timestamp}","${l.actor}","${l.role}","${l.category5A}","${l.action}","${l.status}","${l.severity}","${String(l.description || '').replace(/"/g, '""')}"\n`;
      }

      // Catat aktivitas ekspor CSV ke dalam Audit Trail
      await db.addAuditLog({
        actor: req.user.username,
        role: req.user.role === 'admin' ? 'Administrator' : 'Staff Kasir',
        category5A: 'Auditing',
        action: 'AUDIT_EXPORT_CSV',
        status: 'SUCCESS',
        severity: 'INFO',
        description: `${req.user.name} mengekspor rekaman Audit Trail ke format CSV`
      });

      res.header('Content-Type', 'text/csv');
      res.attachment('Audit_Keamanan_A5.csv');
      return res.send(csv);
    } catch (err) {
      return next(err);
    }
  }
};
