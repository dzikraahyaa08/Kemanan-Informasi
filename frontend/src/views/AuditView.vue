<template>
  <div class="max-w-6xl mx-auto p-4 sm:p-6 space-y-5 font-sans">
    
    <!-- Top Bar Navigation -->
    <div class="flex items-center justify-between pb-2 border-b border-slate-200">
      <div class="flex items-center gap-2 text-slate-800 font-bold text-sm">
        <span class="text-base text-[#c5a467]">☰</span>
        <span>Audit Keamanan (A5)</span>
      </div>

      <router-link
        to="/pos"
        class="px-3 py-1.5 bg-[#d5b374] hover:bg-[#c5a467] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
      >
        <span>🛒 Kembali ke Kasir</span>
      </router-link>
    </div>

    <!-- Main Card Header -->
    <div class="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex items-start gap-3.5">
        <div class="w-10 h-10 rounded-2xl bg-[#fbf5e8] text-[#c5a467] flex items-center justify-center shrink-0 text-xl border border-[#f0e3c8]">
          🛡️
        </div>
        <div>
          <h1 class="text-base sm:text-lg font-bold text-[#b58c42]">
            Pusat Audit Keamanan & Log Aktivitas (A5)
          </h1>
          <p class="text-xs text-slate-500 mt-0.5">
            Modul Keamanan 5A: Memantau <strong>Authentication</strong>, <strong>Authorization</strong>, <strong>Accounting</strong>, <strong>Auditing</strong>, dan <strong>Availability/Assurance</strong>.
          </p>
        </div>
      </div>

      <!-- Action Buttons Top Right: Export CSV & Reset Log (Persis Gambar 3) -->
      <div class="flex items-center gap-2 self-start md:self-auto">
        <button
          @click="exportCSV"
          class="px-3.5 py-2 rounded-xl border border-[#d5b374] text-[#a0772f] hover:bg-[#faf4e6] text-xs font-semibold flex items-center gap-1.5 transition"
        >
          <span>📥</span>
          <span>Export CSV</span>
        </button>

        <button
          @click="resetLog"
          class="px-3.5 py-2 rounded-xl bg-[#fee2e2] text-[#991b1b] hover:bg-[#fecaca] text-xs font-semibold flex items-center gap-1.5 transition"
        >
          <span>🗑️</span>
          <span>Reset Log</span>
        </button>
      </div>
    </div>

    <!-- 4 KPI Cards (Persis Gambar 3) -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3.5">
      <!-- 1. Total Aktivitas -->
      <div class="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">TOTAL AKTIVITAS</span>
          <span class="text-2xl font-black text-slate-800 mt-1 block">{{ stats.total || 0 }}</span>
        </div>
        <div class="w-9 h-9 rounded-xl bg-[#faf2de] text-[#c5a467] flex items-center justify-center text-sm font-bold">
          🕒
        </div>
      </div>

      <!-- 2. Login Sukses -->
      <div class="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">LOGIN SUKSES</span>
          <span class="text-2xl font-black text-slate-800 mt-1 block">{{ stats.loginSuccess || 0 }}</span>
        </div>
        <div class="w-9 h-9 rounded-xl bg-[#e6f4ea] text-[#137333] flex items-center justify-center text-sm font-bold">
          👤
        </div>
      </div>

      <!-- 3. Peringatan / Gagal -->
      <div class="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">PERINGATAN / GAGAL</span>
          <span class="text-2xl font-black text-slate-800 mt-1 block">{{ stats.warnings || 0 }}</span>
        </div>
        <div class="w-9 h-9 rounded-xl bg-[#fef3c7] text-[#b45309] flex items-center justify-center text-sm font-bold">
          ⚠️
        </div>
      </div>

      <!-- 4. Insiden Tinggi -->
      <div class="bg-white rounded-2xl border border-slate-100 p-4 shadow-xs flex items-center justify-between">
        <div>
          <span class="text-[10px] font-bold tracking-wider text-slate-400 uppercase block">INSIDEN TINGGI</span>
          <span class="text-2xl font-black text-slate-800 mt-1 block">{{ stats.critical || 0 }}</span>
        </div>
        <div class="w-9 h-9 rounded-xl bg-[#fee2e2] text-[#b91c1c] flex items-center justify-center text-sm font-bold">
          🛡️
        </div>
      </div>
    </div>

    <!-- Filter Bar (Persis Gambar 3) -->
    <div class="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
        <!-- Cari Keyword -->
        <div class="relative">
          <input
            v-model="search"
            @input="fetchLogs"
            type="text"
            placeholder="🔍 Cari Aktor, Aksi, atau Detail..."
            class="w-full pl-3 pr-3 py-2 text-xs rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-[#c5a467]"
          />
        </div>

        <!-- Filter Severity -->
        <div class="relative">
          <label class="absolute -top-2 left-3 px-1 bg-white text-[10px] text-slate-400 font-medium">Filter Tingkat Severity</label>
          <select
            v-model="selectedSeverity"
            @change="fetchLogs"
            class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 text-slate-700 bg-white focus:outline-none focus:border-[#c5a467]"
          >
            <option>Semua Tingkat</option>
            <option value="INFO">Info</option>
            <option value="WARNING">Warning</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>

        <!-- Filter Kategori 5A -->
        <div class="relative">
          <label class="absolute -top-2 left-3 px-1 bg-white text-[10px] text-slate-400 font-medium">Filter Kategori 5A</label>
          <select
            v-model="selectedCategory"
            @change="fetchLogs"
            class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 text-slate-700 bg-white focus:outline-none focus:border-[#c5a467]"
          >
            <option>Semua Kategori</option>
            <option value="Authentication">Authentication</option>
            <option value="Authorization">Authorization</option>
            <option value="Accounting">Accounting</option>
            <option value="Auditing">Auditing</option>
            <option value="Availability">Availability / Assurance</option>
          </select>
        </div>
      </div>

      <!-- Log Table (Persis Gambar 3) -->
      <div class="overflow-x-auto pt-2">
        <table class="w-full text-left text-xs">
          <thead class="text-slate-400 border-b border-slate-100 text-[11px] font-semibold">
            <tr>
              <th class="pb-3 pr-4 font-normal">Waktu</th>
              <th class="pb-3 pr-4 font-normal">Aktor / Peran</th>
              <th class="pb-3 pr-4 font-normal">Kategori 5A</th>
              <th class="pb-3 pr-4 font-normal">Aksi / Event</th>
              <th class="pb-3 pr-4 font-normal">Status</th>
              <th class="pb-3 font-normal">Keterangan</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 text-slate-700">
            <tr v-if="logs.length === 0">
              <td colspan="6" class="py-8 text-center text-slate-400">
                Tidak ada rekaman audit log yang sesuai filter.
              </td>
            </tr>

            <tr v-for="log in logs" :key="log.id" class="hover:bg-slate-50/70 transition">
              <!-- Waktu -->
              <td class="py-3.5 pr-4 text-[11px] text-slate-500 whitespace-nowrap">
                {{ formatDateTime(log.timestamp) }}
              </td>

              <!-- Aktor / Peran -->
              <td class="py-3.5 pr-4">
                <span class="font-bold text-slate-800 block text-xs">{{ log.actor }}</span>
                <span class="text-[10px] text-slate-400 block">{{ log.role || 'Public' }}</span>
              </td>

              <!-- Kategori 5A -->
              <td class="py-3.5 pr-4">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-medium border border-amber-200/80 bg-amber-50/60 text-[#a0772f]">
                  {{ log.category5A }}
                </span>
              </td>

              <!-- Aksi / Event -->
              <td class="py-3.5 pr-4">
                <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-semibold">
                  {{ log.action }}
                </span>
              </td>

              <!-- Status -->
              <td class="py-3.5 pr-4">
                <span
                  class="px-2 py-0.5 rounded text-[10px] font-bold"
                  :class="log.status === 'SUCCESS' ? 'bg-[#e1effe] text-[#1e429f]' : 'bg-[#fde8e8] text-[#9b1c1c]'"
                >
                  {{ log.status }}
                </span>
              </td>

              <!-- Keterangan -->
              <td class="py-3.5 text-xs text-slate-600 leading-snug">
                {{ log.description }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

    </div>

  </div>
</template>

<script setup>
/**
 * ============================================================================
 * FILE: views/AuditView.vue
 * DESKRIPSI: Halaman Pusat Audit Keamanan & Log Aktivitas (A5).
 * Menampilkan 4 kartu statistik KPI, filter tingkat bahaya (Severity),
 * filter Kategori 5A, tabel riwayat audit, tombol Reset Log, & Export CSV.
 * ============================================================================
 */

import { ref, onMounted } from 'vue';
import api from '../api';

// State daftar log audit, statistik KPI, dan filter pencarian
const logs = ref([]);
const stats = ref({ total: 0, loginSuccess: 0, warnings: 0, critical: 0 });
const search = ref('');
const selectedSeverity = ref('Semua Tingkat');
const selectedCategory = ref('Semua Kategori');

onMounted(() => {
  fetchLogs();
});

// Mengambil data log audit beserta angka statistik dari GET /api/audit
async function fetchLogs() {
  try {
    const params = {
      search: search.value,
      severity: selectedSeverity.value,
      category: selectedCategory.value
    };
    const res = await api.get('/audit', { params });
    if (res.data.success) {
      logs.value = res.data.data;
      if (res.data.stats) {
        stats.value = res.data.stats;
      }
    }
  } catch (err) {
    console.error('Gagal mengambil audit log:', err);
  }
}

// Mereset log audit ke kondisi awal melalui POST /api/audit/reset
async function resetLog() {
  if (confirm('Yakin ingin me-reset seluruh audit log ke data awal?')) {
    try {
      await api.post('/audit/reset');
      await fetchLogs();
    } catch (err) {
      alert('Gagal me-reset log');
    }
  }
}

// Mengunduh rekaman audit log sebagai file CSV menggunakan Axios (menyertakan Bearer Token)
async function exportCSV() {
  try {
    const res = await api.get('/audit/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Audit_Keamanan_A5.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    await fetchLogs(); // Perbarui tabel agar log AUDIT_EXPORT_CSV langsung tampil
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal mengekspor CSV.');
  }
}

// Memformat tanggal ISO menjadi format Indonesia (DD/MM/YYYY, HH.MM.SS)
function formatDateTime(isoStr) {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  const date = d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const time = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/:/g, '.');
  return `${date}, ${time}`;
}
</script>
