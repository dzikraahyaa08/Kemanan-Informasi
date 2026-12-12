/**
 * ============================================================================
 * FILE: stores/auth.js
 * DESKRIPSI: State Management (Pinia) untuk mengelola sesi autentikasi pengguna
 * (menyimpan token JWT, informasi akun yang login, dan fungsi logout).
 * ============================================================================
 */

import { defineStore } from 'pinia';
import api from '../api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    // Ambil token dan data user dari localStorage agar sesi bertahan saat halaman di-refresh
    token: localStorage.getItem('kv_pos_token') || null,
    user: JSON.parse(localStorage.getItem('kv_pos_user') || 'null'),
    loading: false,
    error: null
  }),
  getters: {
    // Mengecek apakah pengguna sudah memiliki token login
    isAuthenticated: (state) => !!state.token,
    // Mengecek apakah pengguna memiliki peran sebagai Administrator
    isAdmin: (state) => state.user?.role === 'admin'
  },
  actions: {
    /**
     * Mengirim permintaan login ke endpoint POST /api/auth/login
     */
    async login(username, password) {
      this.loading = true;
      this.error = null;
      try {
        const res = await api.post('/auth/login', { username, password });
        if (res.data.success) {
          this.token = res.data.token;
          this.user = res.data.user;
          localStorage.setItem('kv_pos_token', this.token);
          localStorage.setItem('kv_pos_user', JSON.stringify(this.user));
          return true;
        }
      } catch (err) {
        this.error = err.response?.data?.message || 'Login gagal. Periksa kembali username & password.';
        return false;
      } finally {
        this.loading = false;
      }
    },

    /**
     * Menghapus sesi token dan data pengguna saat keluar (Logout)
     */
    logout() {
      this.token = null;
      this.user = null;
      localStorage.removeItem('kv_pos_token');
      localStorage.removeItem('kv_pos_user');
    }
  }
});
