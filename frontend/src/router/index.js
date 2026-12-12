/**
 * ============================================================================
 * FILE: router/index.js
 * DESKRIPSI: Pengaturan navigasi halaman (Vue Router) beserta Navigation Guard
 * untuk memproteksi halaman Kasir (/pos) dan Audit (/audit) dari akses tanpa login.
 * ============================================================================
 */

import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

import LoginView from '../views/LoginView.vue';
import PosView from '../views/PosView.vue';
import AuditView from '../views/AuditView.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { guestOnly: true } // Hanya untuk pengguna yang belum login
  },
  {
    path: '/',
    redirect: '/pos'
  },
  {
    path: '/pos',
    name: 'POS',
    component: PosView,
    meta: { requiresAuth: true } // Wajib login (Pilar A5: Authorization)
  },
  {
    path: '/audit',
    name: 'Audit',
    component: AuditView,
    meta: { requiresAuth: true } // Wajib login (Pilar A5: Auditing)
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation Guard: Memeriksa status login sebelum berpindah halaman
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login'); // Lempar ke halaman login jika belum punya token
  } else if (to.meta.guestOnly && authStore.isAuthenticated) {
    next('/pos');   // Lempar ke halaman kasir jika sudah login
  } else {
    next();
  }
});

export default router;
