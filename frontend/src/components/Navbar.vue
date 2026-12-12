<template>
  <header class="bg-white border-b border-slate-100 sticky top-0 z-30 shadow-2xs font-sans">
    <div class="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
      
      <!-- Logo Merek Toko -->
      <div class="flex items-center gap-2.5">
        <span class="text-xl">👟</span>
        <h1 class="font-bold text-sm text-slate-800 tracking-tight">
          Nike Store <span class="text-[#c5a467] font-extrabold">LUXURY POS</span>
        </h1>
      </div>

      <!-- Tab Navigasi Utama (Kasir POS & Audit Keamanan A5) -->
      <nav class="flex items-center gap-1.5 text-xs font-semibold">
        <router-link
          to="/pos"
          class="px-3 py-1.5 rounded-xl transition"
          :class="$route.path === '/pos' ? 'bg-[#faf4e6] text-[#a0772f] font-bold border border-[#e8d6b0]' : 'text-slate-500 hover:text-slate-800'"
        >
          🛒 Kasir POS
        </router-link>

        <router-link
          v-if="authStore.isAdmin"
          to="/audit"
          class="px-3 py-1.5 rounded-xl transition flex items-center gap-1"
          :class="$route.path === '/audit' ? 'bg-[#faf4e6] text-[#a0772f] font-bold border border-[#e8d6b0]' : 'text-slate-500 hover:text-slate-800'"
        >
          <span>🛡️</span>
          <span>Audit Keamanan (A5)</span>
        </router-link>
      </nav>

      <!-- Informasi Peran Pengguna & Tombol Keluar -->
      <div class="flex items-center gap-3 text-xs">
        <span class="text-slate-500 hidden sm:inline">
          {{ authStore.user?.role === 'admin' ? 'Administrator' : 'Staff Kasir' }} (<strong>{{ authStore.user?.name || 'Kasir' }}</strong>)
        </span>

        <button
          @click="handleLogout"
          class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-600 font-semibold border border-slate-200 transition"
        >
          Keluar
        </button>
      </div>

    </div>
  </header>
</template>

<script setup>
/**
 * Komponen Navbar (Header Navigasi Atas)
 * Menampilkan judul toko, menu navigasi antar halaman (/pos dan /audit),
 * informasi pengguna yang sedang login, serta tombol logout.
 */
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

// Menangani proses keluar (logout) dan mengarahkan kembali ke halaman login
function handleLogout() {
  if (confirm('Keluar dari aplikasi kasir?')) {
    authStore.logout(); // Hapus token JWT dan sesi pengguna dari Pinia + localStorage
    router.push('/login');
  }
}
</script>
