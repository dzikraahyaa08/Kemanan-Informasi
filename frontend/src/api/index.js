/**
 * ============================================================================
 * FILE: api/index.js
 * DESKRIPSI: Konfigurasi Axios HTTP Client untuk komunikasi antara Frontend Vue
 * dan Backend Express. Dilengkapi Interceptor untuk otomatis menyisipkan
 * Bearer Token JWT di setiap request dan otomatis logout jika sesi berakhir.
 * ============================================================================
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Otomatis menyertakan header Authorization Bearer <token>
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kv_pos_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor: 401 -> sesi berakhir (kembali ke /login), 403 -> role ditolak (ke /403)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401 && window.location.pathname !== '/login') {
        localStorage.removeItem('kv_pos_token');
        localStorage.removeItem('kv_pos_user');
        window.location.href = '/login';
      } else if (error.response.status === 403 && window.location.pathname !== '/403') {
        window.location.href = '/403';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
