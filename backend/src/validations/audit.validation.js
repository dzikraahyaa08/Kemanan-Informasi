/**
 * ============================================================================
 * FILE: validations/audit.validation.js
 * DESKRIPSI: Middleware validasi untuk endpoint Pusat Audit Keamanan (GET /api/audit)
 * menggunakan skema Joi auditQuerySchema.
 * ============================================================================
 */

import { validateSchema } from './validate.js';
import { auditQuerySchema } from '../schemas/audit.schema.js';

// Middleware validasi query parameter filter audit log
export const validateAuditQuery = validateSchema(auditQuerySchema, 'query');
