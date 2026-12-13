<template>
  <div class="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-sans">
    
    <!-- STORE HERO BANNER + STATUS KEAMANAN A5 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      
      <!-- Banner Toko Utama -->
      <div class="lg:col-span-2 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 shadow-md relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-amber-400/15 blur-2xl"></div>
        <div class="relative z-10">
          <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/30 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-2">
            <span>✓</span>
            <span>Original Nike Retail Terminal</span>
          </div>
          <h2 class="text-xl sm:text-2xl font-black tracking-tight">
            KicksVault Nike Store POS
          </h2>
          <p class="text-xs text-slate-300 mt-1">
            Kasir aktif: <strong class="text-amber-300">{{ authStore.user?.name || 'Kasir' }}</strong>
            ({{ authStore.isAdmin ? 'Administrator' : 'Staff Kasir' }}) &bull; Terhubung MySQL
          </p>
        </div>

        <div class="relative z-10 flex items-center gap-2 shrink-0">
          <router-link
            v-if="authStore.isAdmin"
            to="/audit"
            class="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition flex items-center gap-1.5 shadow-sm"
          >
            <span>🛡️</span>
            <span>Buka Audit Log</span>
          </router-link>
        </div>
      </div>

      <!-- Widget Keamanan A5 -->
      <router-link
        :to="authStore.isAdmin ? '/audit' : '/pos'"
        class="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between hover:border-emerald-300 hover:shadow-md transition group"
      >
        <div>
          <span class="text-[11px] font-bold tracking-wider text-slate-400 uppercase block">KEAMANAN (A5)</span>
          <span class="text-2xl font-black text-emerald-600 mt-1 block">Aktif (100%)</span>
          <span class="text-[11px] text-slate-500 mt-0.5 block">Bcrypt • JWT • RBAC • Audit</span>
        </div>

        <div class="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
          <div class="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center text-base font-black shadow-xs">
            ✓
          </div>
        </div>
      </router-link>

    </div>

    <!-- MAIN BODY: KATALOG TOKO & KASIR REGISTER -->
    <div class="flex flex-col lg:flex-row gap-6 items-start">
      
      <!-- KIRI: KATALOG SEPATU NIKE -->
      <div class="flex-1 w-full space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/70 shadow-2xs">
          <div>
            <h2 class="font-extrabold text-base text-slate-900">Katalog Sepatu Nike</h2>
            <p class="text-[11px] text-slate-500">Pilih ukuran EU 40–43 lalu tambahkan ke keranjang kasir</p>
          </div>

          <div class="relative w-full sm:w-64">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="🔍 Cari model sepatu Nike..."
              class="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-amber-500 focus:bg-white transition"
            />
          </div>
        </div>

        <!-- State Loading -->
        <div v-if="loading" class="p-12 text-center bg-white rounded-3xl border border-slate-200/70">
          <p class="text-xs text-slate-400">Memuat produk sepatu Nike dari MySQL...</p>
        </div>

        <!-- State Error -->
        <div v-else-if="errorMessage" class="p-8 text-center bg-white rounded-3xl border border-red-200 text-red-600 text-xs space-y-3">
          <p>{{ errorMessage }}</p>
          <button
            @click="reLogin"
            class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs"
          >
            Masuk Ulang (Login)
          </button>
        </div>

        <!-- Grid Sepatu Nike (Tampilan Toko Modern) -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            v-for="shoe in filteredShoes"
            :key="shoe.id"
            class="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md hover:border-amber-300/80 transition flex flex-col justify-between group"
          >
            <!-- Foto Produk Besar -->
            <div class="relative h-48 bg-slate-100 overflow-hidden">
              <img
                :src="shoe.image"
                :alt="shoe.name"
                class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/85 backdrop-blur-xs text-amber-300 text-[10px] font-extrabold tracking-wider uppercase">
                {{ shoe.brand || 'NIKE' }}
              </span>
              <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs text-slate-700 text-[10px] font-bold shadow-2xs">
                Total Stok: {{ totalShoeStock(shoe) }}
              </span>
            </div>

            <!-- Info & Pilihan Ukuran -->
            <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <div class="flex items-start justify-between gap-2">
                  <h3 class="font-extrabold text-sm text-slate-900 leading-snug">{{ shoe.name }}</h3>
                  <span class="text-[10px] font-mono text-slate-400 shrink-0">{{ shoe.id }}</span>
                </div>
                <p class="text-amber-600 font-black text-base mt-1">{{ formatRupiah(shoe.price) }}</p>
              </div>

              <!-- Size Pill Selector -->
              <div>
                <p class="text-[11px] font-semibold text-slate-500 mb-1.5">Pilih Ukuran (EU):</p>
                <div class="grid grid-cols-4 gap-1.5">
                  <button
                    v-for="s in shoe.sizes"
                    :key="s.size"
                    type="button"
                    @click="selectedSizes[shoe.id] = s"
                    :disabled="s.stock <= 0"
                    class="py-1.5 px-1 rounded-xl border text-center transition"
                    :class="
                      s.stock <= 0
                        ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed line-through'
                        : selectedSizes[shoe.id]?.size === s.size
                          ? 'bg-slate-900 border-slate-900 text-white font-bold shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-amber-400'
                    "
                  >
                    <span class="block text-[11px] leading-tight">{{ s.size }}</span>
                    <span
                      class="block text-[9px] leading-tight mt-0.5"
                      :class="selectedSizes[shoe.id]?.size === s.size ? 'text-amber-300' : 'text-slate-400'"
                    >
                      sisa {{ s.stock }}
                    </span>
                  </button>
                </div>
              </div>

              <button
                @click="addToCart(shoe)"
                :disabled="!selectedSizes[shoe.id] || selectedSizes[shoe.id].stock <= 0"
                class="w-full py-2.5 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-slate-950 font-extrabold text-xs rounded-xl transition shadow-xs disabled:opacity-40 disabled:cursor-not-allowed"
              >
                + Tambah ke Keranjang
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- KANAN: MESIN KASIR & PEMBAYARAN (STICKY) -->
      <div class="w-full lg:w-96 shrink-0 bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-4 lg:sticky lg:top-20">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 class="font-extrabold text-base text-slate-900">Keranjang Kasir</h2>
            <p class="text-[11px] text-slate-400">{{ totalItems }} pasang sepatu dipilih</p>
          </div>
          <button
            v-if="cart.length > 0"
            @click="cart = []"
            class="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-[11px] font-semibold transition"
          >
            Kosongkan
          </button>
        </div>

        <!-- Nama Pelanggan -->
        <div>
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Nama Pelanggan:</label>
          <input
            v-model="customerName"
            type="text"
            placeholder="Pelanggan Umum"
            class="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white transition"
          />
        </div>

        <!-- Item List -->
        <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
          <div v-if="cart.length === 0" class="py-10 text-center text-slate-400 text-xs bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
            Keranjang kasir masih kosong.<br>Pilih ukuran sepatu dan klik <strong>+ Tambah ke Keranjang</strong>.
          </div>

          <div
            v-for="(item, idx) in cart"
            :key="item.productId + '-' + item.size"
            class="p-3 bg-slate-50 rounded-2xl border border-slate-200/60 flex items-center justify-between text-xs gap-2"
          >
            <div class="flex-1 min-w-0">
              <p class="font-bold text-slate-800 truncate">{{ item.name }}</p>
              <p class="text-[10px] text-slate-500 mt-0.5">
                Size EU {{ item.size }} &bull; {{ formatRupiah(item.price) }}
              </p>
              <p class="text-[11px] font-extrabold text-amber-700 mt-0.5">
                Subtotal: {{ formatRupiah(item.price * item.quantity) }}
              </p>
            </div>

            <div class="flex items-center gap-1.5 shrink-0">
              <button
                @click="updateQty(idx, -1)"
                class="w-6 h-6 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 flex items-center justify-center font-bold"
              >
                -
              </button>
              <span class="w-5 text-center font-bold text-slate-900 text-xs">{{ item.quantity }}</span>
              <button
                @click="updateQty(idx, 1)"
                class="w-6 h-6 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100 flex items-center justify-center font-bold"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <!-- Total & Bayar -->
        <div class="border-t border-slate-100 pt-3.5 space-y-3 text-xs">
          <div class="flex justify-between items-center font-semibold text-slate-600">
            <span>Total Tagihan:</span>
            <span class="text-xl font-black text-slate-900">{{ formatRupiah(total) }}</span>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="text-[11px] font-semibold text-slate-500">Uang Diterima (Rp):</label>
              <div class="flex gap-1" v-if="total > 0">
                <button
                  type="button"
                  @click="amountPaid = total"
                  class="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold"
                >
                  Uang Pas
                </button>
                <button
                  type="button"
                  @click="amountPaid = (amountPaid || 0) + 50000"
                  class="px-2 py-0.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-semibold"
                >
                  +50rb
                </button>
                <button
                  type="button"
                  @click="amountPaid = (amountPaid || 0) + 100000"
                  class="px-2 py-0.5 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-semibold"
                >
                  +100rb
                </button>
              </div>
            </div>
            <input
              v-model.number="amountPaid"
              type="number"
              min="0"
              class="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 font-extrabold text-slate-900 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div class="flex justify-between items-center text-xs text-emerald-800 font-bold bg-emerald-50 p-3 rounded-2xl border border-emerald-200/70">
            <span>Kembalian:</span>
            <span class="text-sm font-black">{{ formatRupiah(change) }}</span>
          </div>

          <button
            @click="checkout"
            :disabled="cart.length === 0 || amountPaid < total || processing"
            class="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold rounded-xl text-sm transition shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {{ processing ? 'Memproses Transaksi...' : '💳 Bayar & Cetak Struk' }}
          </button>
        </div>

      </div>

    </div>

    <!-- MODAL STRUK -->
    <ReceiptModal
      :is-open="isReceiptOpen"
      :transaction="completedTx"
      @close="isReceiptOpen = false"
    />

  </div>
</template>

<script setup>
/**
 * ============================================================================
 * FILE: views/PosView.vue
 * DESKRIPSI: Halaman Utama Kasir Point of Sale (POS) Sepatu Nike.
 * Menampilkan Widget Status Keamanan A5, katalog sepatu Nike, keranjang belanja,
 * kalkulasi kembalian otomatis, serta pencetakan struk nota.
 * ============================================================================
 */

import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import api from '../api';
import ReceiptModal from '../components/ReceiptModal.vue';

const router = useRouter();
const authStore = useAuthStore();

// State katalog sepatu, pilihan ukuran, dan keranjang belanja
const shoes = ref([]);
const selectedSizes = ref({});
const cart = ref([]);
const customerName = ref('Pelanggan Umum');
const searchQuery = ref('');
const amountPaid = ref(0);
const isReceiptOpen = ref(false);
const completedTx = ref(null);
const loading = ref(true);
const errorMessage = ref('');
const processing = ref(false);

onMounted(() => {
  fetchShoes();
});

// Mengambil daftar sepatu Nike dari endpoint GET /api/products
async function fetchShoes() {
  loading.value = true;
  errorMessage.value = '';
  try {
    const res = await api.get('/products');
    if (res.data && res.data.success) {
      shoes.value = res.data.data;
      // Set pilihan ukuran default ke ukuran pertama pada masing-masing sepatu
      shoes.value.forEach(shoe => {
        selectedSizes.value[shoe.id] = shoe.sizes?.[0];
      });
    }
  } catch (err) {
    console.error('Fetch shoes error:', err);
    if (err.response && (err.response.status === 401 || err.response.status === 403 || err.response.status === 404)) {
      errorMessage.value = 'Sesi login telah berakhir. Silakan login kembali.';
    } else {
      errorMessage.value = 'Gagal memuat katalog sepatu.';
    }
  } finally {
    loading.value = false;
  }
}

// Fungsi keluar dan kembali ke halaman login jika sesi bermasalah
function reLogin() {
  authStore.logout();
  router.push('/login');
}

const filteredShoes = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return shoes.value;
  return shoes.value.filter(s => s.name.toLowerCase().includes(q));
});

const totalItems = computed(() => {
  return cart.value.reduce((acc, it) => acc + it.quantity, 0);
});

function totalShoeStock(shoe) {
  return (shoe.sizes || []).reduce((sum, s) => sum + Number(s.stock || 0), 0);
}

// Menghitung total tagihan keranjang secara reaktif
const total = computed(() => {
  return cart.value.reduce((acc, it) => acc + it.price * it.quantity, 0);
});

// Menghitung nominal uang kembalian secara otomatis
const change = computed(() => {
  return Math.max(0, (amountPaid.value || 0) - total.value);
});

// Menambahkan sepatu beserta ukuran yang dipilih ke dalam keranjang
function addToCart(shoe) {
  const chosenSize = selectedSizes.value[shoe.id];
  if (!chosenSize || chosenSize.stock <= 0) {
    alert('Stok ukuran ini habis!');
    return;
  }

  const existing = cart.value.find(
    i => i.productId === shoe.id && String(i.size) === String(chosenSize.size)
  );

  if (existing) {
    if (existing.quantity < chosenSize.stock) {
      existing.quantity += 1;
    } else {
      alert(`Stok hanya tersisa ${chosenSize.stock}`);
    }
  } else {
    cart.value.push({
      productId: shoe.id,
      name: shoe.name,
      size: String(chosenSize.size),
      price: shoe.price,
      quantity: 1,
      maxStock: chosenSize.stock
    });
  }

  // Sesuaikan nilai input uang diterima minimal sebesar total tagihan
  if (amountPaid.value < total.value) {
    amountPaid.value = total.value;
  }
}

// Mengubah jumlah (quantity) barang di keranjang (+1 atau -1)
function updateQty(idx, delta) {
  const item = cart.value[idx];
  const newQty = item.quantity + delta;
  if (newQty <= 0) {
    cart.value.splice(idx, 1);
  } else if (newQty <= item.maxStock) {
    item.quantity = newQty;
  }
  if (amountPaid.value < total.value) {
    amountPaid.value = total.value;
  }
}

// Memproses pembayaran ke endpoint POST /api/transactions
async function checkout() {
  if (cart.value.length === 0) return;
  if (amountPaid.value < total.value) {
    alert('Uang pembayaran kurang!');
    return;
  }

  processing.value = true;
  try {
    const payload = {
      customerName: customerName.value.trim() || 'Pelanggan Umum',
      paymentMethod: 'Tunai',
      amountPaid: amountPaid.value,
      items: cart.value.map(i => ({
        productId: i.productId,
        name: i.name,
        size: i.size,
        price: i.price,
        quantity: i.quantity,
        subtotal: i.price * i.quantity
      }))
    };

    const res = await api.post('/transactions', payload);
    if (res.data.success) {
      completedTx.value = res.data.data;
      isReceiptOpen.value = true;
      cart.value = [];
      amountPaid.value = 0;
      await fetchShoes(); // Perbarui tampilan sisa stok sepatu setelah transaksi
    }
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal menyimpan transaksi');
  } finally {
    processing.value = false;
  }
}

// Memformat angka menjadi format mata uang Rupiah (contoh: Rp 1.549.000)
function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}
</script>
