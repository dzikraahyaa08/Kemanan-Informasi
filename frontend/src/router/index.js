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
import AdminProductsView from '../views/AdminProductsView.vue';
import ForbiddenView from '../views/ForbiddenView.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { guestOnly: true } // Hanya untuk pengguna yang belum login
  },
  {
    path: '/',
    redirect: () => {
      const authStore = useAuthStore();
      return authStore.isAdmin ? '/admin' : '/pos';
    }
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminProductsView,
    meta: { requiresAuth: true, allowedRoles: ['admin'] } // Khusus Admin (RBAC 403)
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
    meta: { requiresAuth: true, allowedRoles: ['admin'] } // Hanya Admin (Pilar A5: Authorization 403)
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: ForbiddenView,
    meta: { requiresAuth: true }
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
    next(authStore.isAdmin ? '/admin' : '/pos');   // Arahkan sesuai peran jika sudah login
  } else if (to.meta.allowedRoles && !to.meta.allowedRoles.includes(authStore.user?.role)) {
    next('/403');   // Tolak akses jika peran tidak diizinkan (403 Forbidden)
  } else {
    next();
  }
});

export default router;
