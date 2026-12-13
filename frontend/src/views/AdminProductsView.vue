<template>
  <div class="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-sans">

    <!-- HEADER ADMIN PANEL -->
    <div class="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold uppercase tracking-wider mb-2">
          <span>👑</span>
          <span>Panel Khusus Administrator (RBAC A5)</span>
        </div>
        <h2 class="text-xl sm:text-2xl font-black tracking-tight">
          Dashboard Toko &amp; Kelola Stok Sepatu
        </h2>
        <p class="text-xs text-slate-300 mt-1">
          Perubahan harga, stok ukuran, dan produk baru langsung tersimpan ke MySQL &amp; tercatat di Audit Log.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button
          @click="showAddForm = !showAddForm"
          class="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition shadow-sm"
        >
          {{ showAddForm ? '✕ Tutup Form' : '+ Tambah Sepatu Nike' }}
        </button>
        <router-link
          to="/audit"
          class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition"
        >
          🛡️ Audit Log
        </router-link>
      </div>
    </div>

    <!-- 4 KARTU KPI TOKO -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
        <span class="text-[10px] font-bold text-slate-400 uppercase">Total Model</span>
        <p class="text-2xl font-black text-slate-900 mt-1">{{ products.length }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
        <span class="text-[10px] font-bold text-slate-400 uppercase">Total Stok Pasang</span>
        <p class="text-2xl font-black text-amber-600 mt-1">{{ totalStockAll }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
        <span class="text-[10px] font-bold text-slate-400 uppercase">Total Transaksi</span>
        <p class="text-2xl font-black text-slate-900 mt-1">{{ transactions.length }}</p>
      </div>
      <div class="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
        <span class="text-[10px] font-bold text-slate-400 uppercase">Total Pendapatan</span>
        <p class="text-xl font-black text-emerald-600 mt-1">{{ formatRupiah(totalRevenue) }}</p>
      </div>
    </div>

    <!-- NOTIFIKASI TOAST -->
    <div v-if="statusMsg" class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
      ✓ {{ statusMsg }}
    </div>
    <div v-if="errorMsg" class="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
      ! {{ errorMsg }}
    </div>

    <!-- FORM TAMBAH PRODUK BARU -->
    <form
      v-if="showAddForm"
      @submit.prevent="handleCreateProduct"
      class="bg-white rounded-3xl border border-amber-200 p-5 shadow-sm space-y-4"
    >
      <h3 class="font-extrabold text-sm text-slate-900">Tambah Sepatu Nike Baru</h3>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Kode Produk (ID):</label>
          <input v-model="newProduct.id" type="text" required placeholder="NK-05" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Nama Sepatu:</label>
          <input v-model="newProduct.name" type="text" required placeholder="Nike Air Pegasus 41" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
        <div>
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Harga (Rp):</label>
          <input v-model.number="newProduct.price" type="number" min="1000" required placeholder="1999000" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
        </div>
      </div>
      <div class="flex justify-end">
        <button type="submit" class="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
          Simpan Produk Baru
        </button>
      </div>
    </form>

    <!-- TABEL KELOLA STOK & HARGA -->
    <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div class="p-5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 class="font-extrabold text-base text-slate-900">Kelola Harga &amp; Stok Sepatu Nike</h3>
          <p class="text-[11px] text-slate-500">Ubah nominal harga atau stok ukuran EU 40–43 lalu klik Simpan</p>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
            <tr>
              <th class="px-4 py-3">Produk</th>
              <th class="px-4 py-3">Harga (Rp)</th>
              <th class="px-4 py-3 text-center">EU 40</th>
              <th class="px-4 py-3 text-center">EU 41</th>
              <th class="px-4 py-3 text-center">EU 42</th>
              <th class="px-4 py-3 text-center">EU 43</th>
              <th class="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="p in products" :key="p.id" class="hover:bg-slate-50/60">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <img :src="p.image" :alt="p.name" class="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0" />
                  <div>
                    <p class="font-bold text-slate-900">{{ p.name }}</p>
                    <p class="text-[10px] font-mono text-slate-400">{{ p.id }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <input
                  v-model.number="p.price"
                  type="number"
                  min="1000"
                  class="w-28 px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold text-slate-800"
                />
              </td>
              <td v-for="sz in p.sizes" :key="sz.size" class="px-2 py-3 text-center">
                <input
                  v-model.number="sz.stock"
                  type="number"
                  min="0"
                  class="w-14 px-2 py-1.5 rounded-lg border border-slate-200 text-center font-bold text-slate-800"
                />
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  @click="handleUpdateProduct(p)"
                  class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition"
                >
                  💾 Simpan
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- RIWAYAT TRANSAKSI TERBARU -->
    <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div class="p-5 border-b border-slate-100">
        <h3 class="font-extrabold text-base text-slate-900">Riwayat Transaksi Kasir (MySQL)</h3>
        <p class="text-[11px] text-slate-500">Bukti Accountability: setiap nota terikat ke identitas kasir</p>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-100">
            <tr>
              <th class="px-4 py-3">No. Nota</th>
              <th class="px-4 py-3">Kasir</th>
              <th class="px-4 py-3">Pelanggan</th>
              <th class="px-4 py-3">Total</th>
              <th class="px-4 py-3">Waktu</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="tx in transactions.slice(0, 8)" :key="tx.id" class="hover:bg-slate-50/60">
              <td class="px-4 py-3 font-mono font-bold text-slate-900">{{ tx.id }}</td>
              <td class="px-4 py-3 font-semibold text-amber-700">{{ tx.cashierName }}</td>
              <td class="px-4 py-3 text-slate-600">{{ tx.customerName }}</td>
              <td class="px-4 py-3 font-extrabold text-emerald-700">{{ formatRupiah(tx.total) }}</td>
              <td class="px-4 py-3 text-slate-400 text-[11px]">{{ new Date(tx.createdAt).toLocaleString('id-ID') }}</td>
            </tr>
            <tr v-if="transactions.length === 0">
              <td colspan="5" class="px-4 py-8 text-center text-slate-400">Belum ada transaksi.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../api';

const products = ref([]);
const transactions = ref([]);
const statusMsg = ref('');
const errorMsg = ref('');
const showAddForm = ref(false);
const newProduct = ref({ id: '', name: '', price: 1899000 });

onMounted(() => {
  loadDashboard();
});

async function loadDashboard() {
  try {
    const [prodRes, txRes] = await Promise.all([api.get('/products'), api.get('/transactions')]);
    products.value = prodRes.data?.data || [];
    transactions.value = txRes.data?.data || [];
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal memuat data dashboard admin.';
  }
}

const totalStockAll = computed(() =>
  products.value.reduce((sum, p) => sum + (p.sizes || []).reduce((s, x) => s + Number(x.stock || 0), 0), 0)
);

const totalRevenue = computed(() =>
  transactions.value.reduce((sum, tx) => sum + Number(tx.total || 0), 0)
);

async function handleUpdateProduct(product) {
  statusMsg.value = '';
  errorMsg.value = '';
  try {
    const res = await api.put(`/products/${product.id}`, {
      price: product.price,
      sizes: product.sizes
    });
    if (res.data.success) {
      statusMsg.value = `Stok & harga '${product.name}' berhasil disimpan ke MySQL.`;
    }
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal memperbarui produk.';
  }
}

async function handleCreateProduct() {
  statusMsg.value = '';
  errorMsg.value = '';
  try {
    const res = await api.post('/products', newProduct.value);
    if (res.data.success) {
      statusMsg.value = `Produk baru '${res.data.data.name}' berhasil ditambahkan.`;
      newProduct.value = { id: '', name: '', price: 1899000 };
      showAddForm.value = false;
      await loadDashboard();
    }
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Gagal menambahkan produk.';
  }
}

function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}
</script>
