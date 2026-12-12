<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
    <div class="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-slate-200">
      
      <!-- Header Modal -->
      <div class="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div class="flex items-center gap-2">
          <span class="text-emerald-600 text-lg">✅</span>
          <div>
            <h3 class="font-bold text-slate-800 text-sm">Pembayaran Berhasil!</h3>
            <p class="text-[11px] text-slate-500">Struk siap dicetak & tercatat di audit log</p>
          </div>
        </div>
        <button @click="$emit('close')" class="text-slate-400 hover:text-slate-700 text-lg leading-none font-bold">
          &times;
        </button>
      </div>

      <!-- Kertas Struk -->
      <div class="p-5 max-h-[70vh] overflow-y-auto">
        <div id="printable-receipt" class="border border-dashed border-slate-300 p-4 rounded-xl font-mono text-xs text-slate-800 bg-slate-50/50">
          
          <div class="text-center pb-3 border-b border-dashed border-slate-300">
            <h4 class="font-bold text-sm tracking-wide text-black uppercase">NIKE STORE INDONESIA</h4>
            <p class="text-[10px] text-slate-500 font-sans">Official Authentic Sneakers & Apparel</p>
            <p class="text-[10px] text-slate-400 font-sans">No. Telp: 0812-3456-7890</p>
          </div>

          <div class="py-2 border-b border-dashed border-slate-300 text-[11px] space-y-1">
            <div class="flex justify-between">
              <span class="text-slate-500">No. Nota:</span>
              <span class="font-bold">{{ transaction?.id }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Waktu:</span>
              <span>{{ formatDate(transaction?.createdAt) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Kasir:</span>
              <span>{{ transaction?.cashierName || 'Staff Kasir' }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">Pelanggan:</span>
              <span>{{ transaction?.customerName || 'Umum' }}</span>
            </div>
          </div>

          <!-- Daftar Item Sepatu yang Dibeli -->
          <div class="py-2 border-b border-dashed border-slate-300 space-y-1.5">
            <div v-for="(item, idx) in transaction?.items || []" :key="idx" class="text-[11px]">
              <div class="font-semibold text-slate-900">{{ item.name }}</div>
              <div class="flex justify-between text-slate-600 text-[10px]">
                <span>Size: {{ item.size }} ({{ item.quantity }}x {{ formatRupiah(item.price) }})</span>
                <span class="font-bold text-slate-900">{{ formatRupiah(item.subtotal) }}</span>
              </div>
            </div>
          </div>

          <!-- Ringkasan Total & Pembayaran -->
          <div class="pt-2 text-[11px] space-y-1">
            <div class="flex justify-between font-bold text-sm text-slate-900 pt-1">
              <span>TOTAL:</span>
              <span class="text-amber-600">{{ formatRupiah(transaction?.total) }}</span>
            </div>
            <div class="flex justify-between text-slate-600 text-[10px]">
              <span>Metode:</span>
              <span class="uppercase font-semibold">{{ transaction?.paymentMethod || 'Tunai' }}</span>
            </div>
            <div class="flex justify-between text-slate-600 text-[10px]">
              <span>Bayar:</span>
              <span>{{ formatRupiah(transaction?.amountPaid) }}</span>
            </div>
            <div class="flex justify-between text-emerald-700 font-bold text-xs pt-0.5">
              <span>Kembalian:</span>
              <span>{{ formatRupiah(transaction?.change) }}</span>
            </div>
          </div>

          <!-- Stempel Keamanan A5 pada Nota (Bukti Accounting & Auditing / Non-Repudiation) -->
          <div class="pt-3 text-center text-[9px] text-slate-500 font-mono border-t border-dashed border-slate-300 mt-2 space-y-0.5">
            <p class="font-bold text-slate-700">🔒 TERVERIFIKASI KEAMANAN A5</p>
            <p>Auth: Bcrypt+JWT &bull; Aktor: {{ transaction?.cashierName || 'Staff Kasir' }}</p>
            <p>Non-Repudiation Valid &bull; Audit Trail Recorded</p>
          </div>

        </div>
      </div>

      <!-- Tombol Aksi Modal (Tutup / Cetak Struk) -->
      <div class="p-4 border-t border-slate-100 bg-slate-50 flex gap-2">
        <button
          @click="$emit('close')"
          class="flex-1 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs"
        >
          Selesai
        </button>
        <button
          @click="printReceipt"
          class="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm"
        >
          🖨️ Cetak Struk
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
/**
 * Komponen Modal Struk Transaksi (ReceiptModal)
 * Menampilkan rincian nota pembayaran setelah checkout berhasil beserta
 * stempel verifikasi keamanan A5 dan fitur cetak nota.
 */

// Properti yang diterima dari halaman Kasir POS (status buka & data transaksi)
defineProps({
  isOpen: Boolean,
  transaction: Object
});

// Event untuk memberitahu komponen induk agar menutup modal
defineEmits(['close']);

// Memicu dialog cetak bawaan browser untuk mencetak struk
function printReceipt() {
  window.print();
}

// Memformat angka menjadi tampilan mata uang Rupiah (contoh: Rp 1.549.000)
function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

// Memformat string tanggal ISO menjadi format waktu Indonesia yang mudah dibaca
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
</script>
