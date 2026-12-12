/**
 * ============================================================================
 * FILE: validations/auth.validation.js
 * DESKRIPSI: Middleware validasi untuk endpoint Autentikasi (POST /api/auth/login)
 * menggunakan skema Joi loginSchema.
 * ============================================================================
 */

import { validateSchema } from './validate.js';
import { loginSchema } from '../schemas/auth.schema.js';

// Middleware validasi body login
export const validateLogin = validateSchema(loginSchema, 'body');
