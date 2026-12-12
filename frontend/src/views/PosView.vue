<template>
  <div class="max-w-6xl mx-auto p-4 sm:p-6 space-y-5 font-sans">
    
    <!-- BAR ATAS: WIDGET KEAMANAN (A5) PERSIS GAMBAR 2 & INFO -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      
      <!-- WIDGET KEAMANAN (A5) - PERSIS GAMBAR 2 -->
      <router-link
        to="/audit"
        class="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs flex items-center justify-between hover:border-slate-200 hover:shadow-sm transition group cursor-pointer"
        title="Klik untuk membuka Pusat Audit Keamanan A5"
      >
        <div>
          <span class="text-[11px] font-bold tracking-wider text-slate-400 uppercase block">KEAMANAN (A5)</span>
          <span class="text-3xl font-extrabold text-[#388e3c] mt-1 block">Aktif (100%)</span>
          <span class="text-xs text-slate-500 mt-0.5 block">Audit Trail & RBAC Siap</span>
        </div>

        <div class="w-14 h-14 rounded-2xl bg-[#fbf5e8] border border-[#f0e3c8] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition">
          <div class="w-8 h-8 rounded-full bg-[#2e7d32] text-white flex items-center justify-center text-sm font-black shadow-xs">
            ✓
          </div>
        </div>
      </router-link>

      <!-- Info Toko & Kasir -->
      <div class="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs flex items-center justify-between md:col-span-2">
        <div>
          <span class="text-[11px] font-bold tracking-wider text-slate-400 uppercase block">STATUS SISTEM</span>
          <h2 class="text-lg font-bold text-slate-800 mt-0.5">Toko Sepatu Nike Luxury POS</h2>
          <p class="text-xs text-slate-500 mt-0.5">
            Sesi aktif kasir: <strong>{{ authStore.user?.name || 'Kasir' }}</strong> &bull; Dilindungi Token JWT & Audit Logger
          </p>
        </div>

        <router-link
          to="/audit"
          class="px-3.5 py-2 rounded-xl bg-[#faf4e6] border border-[#e4cc9a] text-[#936923] text-xs font-bold hover:bg-[#f5ebd2] transition flex items-center gap-1.5 shrink-0"
        >
          <span>🛡️</span>
          <span>Buka Audit Log</span>
        </router-link>
      </div>

    </div>

    <!-- MAIN BODY: KATALOG & KERANJANG -->
    <div class="flex flex-col md:flex-row gap-5 items-start">
      
      <!-- KIRI: DAFTAR SEPATU NIKE -->
      <div class="flex-1 w-full space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="font-bold text-sm text-slate-800">Katalog Sepatu Nike</h2>
          <span class="text-xs text-slate-400">Pilih model & nomor ukuran</span>
        </div>

        <!-- State Loading -->
        <div v-if="loading" class="p-12 text-center bg-white rounded-2xl border border-slate-100">
          <p class="text-xs text-slate-400">Memuat produk sepatu Nike...</p>
        </div>

        <!-- State Error -->
        <div v-else-if="errorMessage" class="p-8 text-center bg-white rounded-2xl border border-red-200 text-red-600 text-xs space-y-3">
          <p>{{ errorMessage }}</p>
          <button
            @click="reLogin"
            class="px-4 py-1.5 bg-[#d5b374] hover:bg-[#c5a467] text-white font-bold rounded-xl text-xs"
          >
            Masuk Ulang (Login)
          </button>
        </div>

        <!-- Grid Sepatu Nike -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div
            v-for="shoe in shoes"
            :key="shoe.id"
            class="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-xs p-3.5 flex flex-col justify-between hover:border-slate-200 transition"
          >
            <div class="flex gap-3">
              <img
                :src="shoe.image"
                :alt="shoe.name"
                class="w-20 h-20 rounded-xl object-cover bg-slate-50 shrink-0 border border-slate-100"
              />
              <div class="flex-1 min-w-0">
                <h3 class="font-bold text-xs text-slate-800 leading-snug">{{ shoe.name }}</h3>
                <p class="text-[#b58c42] font-black text-sm mt-1">{{ formatRupiah(shoe.price) }}</p>
              </div>
            </div>

            <!-- Ukuran & Tombol Tambah -->
            <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 text-xs">
                <span class="text-slate-400 text-[11px]">Size:</span>
                <select
                  v-model="selectedSizes[shoe.id]"
                  class="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 focus:outline-none"
                >
                  <option v-for="s in shoe.sizes" :key="s.size" :value="s">
                    EU {{ s.size }} (sisa {{ s.stock }})
                  </option>
                </select>
              </div>

              <button
                @click="addToCart(shoe)"
                class="px-3.5 py-1.5 bg-[#d5b374] hover:bg-[#c5a467] active:bg-[#b89150] text-white font-bold text-xs rounded-xl transition shadow-xs"
              >
                + Beli
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- KANAN: KERANJANG KASIR & PEMBAYARAN -->
      <div class="w-full md:w-80 shrink-0 bg-white rounded-3xl border border-slate-100 p-5 shadow-xs space-y-3.5">
        <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <h2 class="font-bold text-sm text-slate-800">Keranjang Kasir</h2>
          <button v-if="cart.length > 0" @click="cart = []" class="text-[11px] text-red-500 hover:underline">
            Kosongkan
          </button>
        </div>

        <!-- Item List -->
        <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
          <div v-if="cart.length === 0" class="py-10 text-center text-slate-400 text-xs">
            Keranjang kasir kosong.<br>Pilih sepatu dan klik <strong>+ Beli</strong>.
          </div>

          <div
            v-for="(item, idx) in cart"
            :key="item.productId + '-' + item.size"
            class="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
          >
            <div class="flex-1 pr-2">
              <p class="font-bold text-slate-800 truncate">{{ item.name }}</p>
              <p class="text-[10px] text-slate-500">Size {{ item.size }} &bull; {{ formatRupiah(item.price) }}</p>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                @click="updateQty(idx, -1)"
                class="w-5 h-5 bg-white border border-slate-200 rounded text-slate-700 hover:bg-slate-100 flex items-center justify-center font-bold"
              >
                -
              </button>
              <span class="w-4 text-center font-bold text-slate-800 text-[11px]">{{ item.quantity }}</span>
              <button
                @click="updateQty(idx, 1)"
                class="w-5 h-5 bg-white border border-slate-200 rounded text-slate-700 hover:bg-slate-100 flex items-center justify-center font-bold"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <!-- Total & Bayar -->
        <div class="border-t border-slate-100 pt-3 space-y-2.5 text-xs">
          <div class="flex justify-between font-medium text-slate-600">
            <span>Total Tagihan:</span>
            <span class="text-base font-black text-[#b58c42]">{{ formatRupiah(total) }}</span>
          </div>

          <div>
            <label class="block text-[11px] text-slate-500 mb-1">Uang Diterima (Rp):</label>
            <input
              v-model.number="amountPaid"
              type="number"
              class="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 font-bold text-slate-800 focus:outline-none focus:border-[#c5a467]"
            />
          </div>

          <div class="flex justify-between items-center text-[11px] text-emerald-800 font-bold bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
            <span>Kembalian:</span>
            <span>{{ formatRupiah(change) }}</span>
          </div>

          <button
            @click="checkout"
            :disabled="cart.length === 0 || amountPaid < total || processing"
            class="w-full py-2.5 bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold rounded-xl text-xs transition shadow-xs disabled:opacity-40"
          >
            {{ processing ? 'Memproses Transaksi...' : 'Bayar & Cetak Struk' }}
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
      customerName: 'Pelanggan Umum',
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
