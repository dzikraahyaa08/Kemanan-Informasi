<template>
  <div class="flex-1 flex items-center justify-center p-4 py-16">
      <div class="bg-white rounded-3xl border border-red-100 shadow-sm max-w-md w-full p-8 text-center">
        <div class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-3xl">
          🚫
        </div>

        <p class="text-xs font-bold uppercase tracking-widest text-red-500 mb-1">
          Akses Ditolak (A5 Authorization)
        </p>
        <h2 class="text-2xl font-extrabold text-slate-800 mb-2">
          Error 403 - Forbidden
        </h2>
        <p class="text-xs text-slate-500 leading-relaxed mb-6">
          Role Anda saat ini adalah
          <strong class="text-slate-700">{{ authStore.user?.role === 'admin' ? 'Administrator' : 'Staff Kasir' }}</strong>
          dan tidak memiliki otorisasi untuk mengakses halaman ini.
        </p>

        <router-link
          to="/pos"
          class="inline-block px-5 py-2.5 rounded-xl bg-[#c5a467] hover:bg-[#b59356] text-white text-xs font-bold transition shadow-xs"
        >
          Kembali ke Kasir POS
        </router-link>
      </div>
  </div>
</template>

<script setup>
/**
 * Halaman Error 403 Forbidden (Pilar A5: Authorization)
 * Ditampilkan ketika pengguna yang sudah login mencoba mengakses rute
 * yang tidak sesuai dengan perannya (misalnya kasir mengakses /audit).
 */
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();
</script>
