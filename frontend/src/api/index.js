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

// Response Interceptor: Jika server menolak token (401/403), bersihkan sesi & arahkan ke /login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      if (window.location.pathname !== '/login') {
        localStorage.removeItem('kv_pos_token');
        localStorage.removeItem('kv_pos_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
