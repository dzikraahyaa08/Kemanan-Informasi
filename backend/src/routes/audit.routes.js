/**
 * ============================================================================
 * FILE: routes/audit.routes.js
 * DESKRIPSI: Definisi jalur URL (Routing) khusus Pusat Audit Keamanan (A5).
 * ============================================================================
 */

import express from 'express';
import { auditController } from '../controllers/audit.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';
import { validateAuditQuery } from '../validations/audit.validation.js';

const router = express.Router();

// GET /api/audit -> Cek Token JWT -> Cek Role Admin (RBAC 403) -> Validasi Filter -> Ambil Daftar Log Audit
router.get('/', authenticateToken, authorizeRoles('admin'), validateAuditQuery, auditController.getAuditLogs);

// POST /api/audit/reset -> Cek Token JWT -> Cek Role Admin (RBAC 403) -> Reset Log Audit ke Data Awal
router.post('/reset', authenticateToken, authorizeRoles('admin'), auditController.resetLogs);

// GET /api/audit/export -> Cek Token JWT -> Cek Role Admin (RBAC 403) -> Unduh Rekaman Audit dalam Format CSV
router.get('/export', authenticateToken, authorizeRoles('admin'), auditController.exportCSV);

export default router;
