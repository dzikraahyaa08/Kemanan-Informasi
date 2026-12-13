<template>
  <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-sm font-sans">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
      
      <!-- Logo Merek Toko -->
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center text-lg font-black shadow-xs">
          👟
        </div>
        <div>
          <h1 class="font-black text-sm tracking-tight leading-none text-white">
            KicksVault <span class="text-amber-400">NIKE STORE</span>
          </h1>
          <p class="text-[10px] text-slate-400 mt-0.5">Official Retail POS &bull; A5 Security</p>
        </div>
      </div>

      <!-- Tab Navigasi Utama -->
      <nav class="flex items-center gap-2 text-xs font-semibold">
        <router-link
          v-if="authStore.isAdmin"
          to="/admin"
          class="px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
          :class="$route.path === '/admin' ? 'bg-amber-400 text-slate-950 font-bold shadow-xs' : 'text-slate-300 hover:text-white hover:bg-slate-800'"
        >
          <span>📦</span>
          <span>Admin &amp; Stok</span>
        </router-link>

        <router-link
          to="/pos"
          class="px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
          :class="$route.path === '/pos' ? 'bg-amber-400 text-slate-950 font-bold shadow-xs' : 'text-slate-300 hover:text-white hover:bg-slate-800'"
        >
          <span>🛒</span>
          <span>Kasir POS</span>
        </router-link>

        <router-link
          v-if="authStore.isAdmin"
          to="/audit"
          class="px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
          :class="$route.path === '/audit' ? 'bg-amber-400 text-slate-950 font-bold shadow-xs' : 'text-slate-300 hover:text-white hover:bg-slate-800'"
        >
          <span>🛡️</span>
          <span>Audit Keamanan (A5)</span>
        </router-link>
      </nav>

      <!-- Informasi Peran Pengguna & Tombol Keluar -->
      <div class="flex items-center gap-3 text-xs">
        <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700">
          <span
            class="w-2 h-2 rounded-full"
            :class="authStore.isAdmin ? 'bg-emerald-400' : 'bg-amber-400'"
          ></span>
          <span class="text-slate-300">
            {{ authStore.user?.role === 'admin' ? 'Admin' : 'Kasir' }}:
            <strong class="text-white">{{ authStore.user?.name || 'Kasir' }}</strong>
          </span>
        </div>

        <button
          @click="handleLogout"
          class="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500 text-red-300 hover:text-white font-semibold border border-red-500/30 transition"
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
