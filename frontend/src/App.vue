<template>
  <!-- Wadah Utama Aplikasi (Menampilkan Navbar hanya setelah pengguna login) -->
  <div class="min-h-screen bg-slate-100 text-slate-800 flex flex-col font-sans">
    <Navbar v-if="authStore.isAuthenticated" />
    <main class="flex-1">
      <router-view />
    </main>
  </div>
</template>

<script setup>
/**
 * Komponen Akar (Root Component) Aplikasi Vue
 * Mengatur tata letak global dan menyembunyikan Navbar saat pengguna berada di halaman login.
 */
import { useAuthStore } from './stores/auth';
import Navbar from './components/Navbar.vue';

const authStore = useAuthStore();
</script>
