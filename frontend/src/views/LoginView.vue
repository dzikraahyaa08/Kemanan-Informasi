<template>
  <div class="min-h-screen bg-[#faf8f5] flex items-center justify-center p-4 font-sans">
    <div class="bg-white px-8 py-10 rounded-3xl shadow-sm border border-slate-100 w-full max-w-sm flex flex-col items-center">
      
      <!-- Header -->
      <h1 class="text-3xl font-extrabold tracking-widest text-[#c5a467] uppercase mb-1">
        LUXURY
      </h1>
      <p class="text-xs text-slate-400 tracking-wider lowercase mb-8">
        login
      </p>

      <!-- Form Login -->
      <form @submit.prevent="handleLogin" class="w-full space-y-5">
        
        <!-- Field Username dengan Notch Label -->
        <div class="relative">
          <label class="absolute -top-2.5 left-3 px-1.5 bg-white text-[11px] font-medium text-slate-400">
            Username
          </label>
          <div class="flex items-center border border-slate-200 rounded-xl px-3 py-2.5 hover:border-slate-300 focus-within:border-[#c5a467] transition">
            <svg class="w-4 h-4 text-slate-600 mr-2.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
            </svg>
            <input
              v-model="username"
              type="text"
              required
              class="w-full text-xs text-slate-800 focus:outline-none bg-transparent"
              placeholder=""
              :disabled="isLocked"
            />
          </div>
        </div>

        <!-- Field Password dengan Notch Label -->
        <div class="relative">
          <label class="absolute -top-2.5 left-3 px-1.5 bg-white text-[11px] font-medium text-slate-400">
            Password
          </label>
          <div class="flex items-center border border-slate-200 rounded-xl px-3 py-2.5 hover:border-slate-300 focus-within:border-[#c5a467] transition">
            <svg class="w-4 h-4 text-slate-600 mr-2.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
            </svg>
            <input
              v-model="password"
              type="password"
              required
              class="w-full text-xs text-slate-800 focus:outline-none bg-transparent"
              placeholder=""
              :disabled="isLocked"
            />
          </div>
        </div>

        <!-- Warning / Error Biasa -->
        <div v-if="errorMsg && !isLocked" class="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs">
          {{ errorMsg }}
        </div>

        <!-- NOTIFIKASI KEAMANAN TERPICU (A5 AUTHENTICATION) - PERSIS GAMBAR 1 -->
        <div
          v-if="isLocked"
          class="p-4 bg-[#fde8e8] border border-red-200/60 rounded-xl flex items-start gap-3 text-left transition-all"
        >
          <div class="w-6 h-6 rounded-md bg-[#e02424] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-xs">
            !
          </div>
          <div class="text-xs text-[#9b1c1c] leading-relaxed">
            <strong class="font-bold">Keamanan Terpicu (A5 Authentication):</strong> Terlalu banyak percobaan gagal. Silakan tunggu {{ remainingSeconds }} detik.
          </div>
        </div>

        <!-- Tombol Masuk / Terkunci -->
        <button
          v-if="!isLocked"
          type="submit"
          :disabled="loading"
          class="w-full py-3 bg-[#d5b374] hover:bg-[#c9a463] active:bg-[#b89150] text-white font-bold rounded-xl text-sm transition shadow-xs disabled:opacity-50"
        >
          {{ loading ? 'Memverifikasi...' : 'Masuk' }}
        </button>

        <button
          v-else
          type="button"
          disabled
          class="w-full py-3 bg-[#d8bb84] text-white font-bold rounded-xl text-sm cursor-not-allowed opacity-90 shadow-xs"
        >
          Terkunci ({{ remainingSeconds }}s)
        </button>

      </form>

      <!-- Quick Demo Trigger untuk Pengujian Wawancara Dosen -->
      <div class="mt-8 pt-4 border-t border-slate-100 w-full space-y-2 text-center text-[11px]">
        <p class="text-slate-400">Akun: <strong>admin</strong> / <strong>admin123</strong> | <strong>kasir</strong> / <strong>kasir123</strong></p>
        
        <div class="flex justify-center gap-2 pt-1">
          <button
            type="button"
            @click="fillAdmin"
            class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition"
          >
            Auto-fill Admin
          </button>
          
          <button
            type="button"
            @click="triggerDemoLockout"
            class="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg font-medium border border-red-200 transition"
            title="Klik untuk langsung mensimulasikan kondisi Terkunci A5 di depan dosen"
          >
            ⚡ Tes Lockout A5
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
/**
 * ============================================================================
 * FILE: views/LoginView.vue
 * DESKRIPSI: Halaman Login Kasir & Admin. Dilengkapi tampilan penguncian akun
 * (Brute-Force Lockout) dengan hitungan mundur detik (Pilar A5: Authentication).
 * ============================================================================
 */

import { ref, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import api from '../api';

const router = useRouter();
const authStore = useAuthStore();

// State input form login
const username = ref('admin');
const password = ref('admin123');
const loading = ref(false);
const errorMsg = ref('');

// State penguncian keamanan A5 (Brute-Force Lockout)
const isLocked = ref(false);
const remainingSeconds = ref(0);
let timer = null;

// Mengisi cepat akun admin untuk kemudahan pengujian
function fillAdmin() {
  username.value = 'admin';
  password.value = 'admin123';
}

// Memulai penghitung waktu mundur (countdown) saat akun terkunci
function startCountdown(seconds) {
  isLocked.value = true;
  remainingSeconds.value = seconds;
  if (timer) clearInterval(timer);

  timer = setInterval(() => {
    remainingSeconds.value -= 1;
    if (remainingSeconds.value <= 0) {
      clearInterval(timer);
      isLocked.value = false;
      errorMsg.value = '';
    }
  }, 1000);
}

// Tombol simulasi instan untuk mendemonstrasikan kondisi Terkunci A5 di depan dosen
function triggerDemoLockout() {
  startCountdown(59);
}

// Bersihkan timer ketika komponen ditutup
onUnmounted(() => {
  if (timer) clearInterval(timer);
});

// Mengirim data login ke backend API
async function handleLogin() {
  if (isLocked.value) return;

  loading.value = true;
  errorMsg.value = '';

  try {
    const res = await api.post('/auth/login', {
      username: username.value,
      password: password.value
    });

    // Jika login berhasil, simpan token JWT dan arahkan ke halaman Kasir (/pos)
    if (res.data.success) {
      authStore.token = res.data.token;
      authStore.user = res.data.user;
      localStorage.setItem('kv_pos_token', res.data.token);
      localStorage.setItem('kv_pos_user', JSON.stringify(res.data.user));
      router.push('/pos');
    }
  } catch (err) {
    // Jika server mengembalikan status 429 (Too Many Requests), aktifkan layar Terkunci A5
    if (err.response && err.response.status === 429) {
      startCountdown(err.response.data.remainingSeconds || 60);
    } else {
      errorMsg.value = err.response?.data?.message || 'Username atau password salah';
    }
  } finally {
    loading.value = false;
  }
}
</script>
