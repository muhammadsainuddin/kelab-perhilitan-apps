<template>
  <section v-show="bahagian === 'aktiviti'" class="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
    <h4 class="text-xs font-black text-gray-600 uppercase tracking-widest border-b border-gray-100 pb-3">Aktiviti &amp; Pakej Peserta</h4>
    <label class="block text-xs font-bold text-gray-600">
      Senarai aktiviti
      <textarea v-model="aktiviti" rows="5" maxlength="10000" class="field mt-2 font-normal" placeholder="Battle of the Band&#10;Pertandingan karaoke antara PTJ&#10;Majlis Makan Malam&#10;Sukaneka&#10;Cabutan bertuah"></textarea>
      <span class="block text-[11px] text-gray-400 font-normal mt-1">Satu aktiviti setiap baris. Pilihan; contohnya sukaneka, karaoke atau makan malam.</span>
    </label>
    <label class="block text-xs font-bold text-gray-600">
      Pakej yang diterima setiap peserta
      <textarea v-model="form.pakej_peserta" rows="3" maxlength="5000" class="field mt-2 font-normal" placeholder="Tshirt, makan malam, sarapan dan makan tengah hari"></textarea>
    </label>
  </section>

  <section v-show="bahagian === 'bayaran'" class="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
    <label class="flex items-start gap-3 text-sm text-gray-700">
      <input v-if="form.kategori_acara === 'HARI_KELUARGA'" type="checkbox" checked disabled class="mt-1">
      <input v-else v-model="form.perlu_saiz_baju" type="checkbox" class="mt-1 accent-emerald-700">
      <span>Wajib isi saiz baju setiap peserta<span class="block text-xs text-gray-500 mt-1">{{ form.kategori_acara === 'HARI_KELUARGA' ? 'Wajib untuk Hari Keluarga, termasuk ahli keluarga dan tetamu.' : form.kategori_acara === 'SUKAN' ? 'Seorang atlet untuk setiap pendaftaran. Saiz jersi standard XS hingga 5XL.' : 'Peserta perlu memilih saiz semasa pendaftaran.' }}</span></span>
    </label>
    <label class="flex items-start gap-3 text-sm text-gray-700">
      <input v-model="form.wajib_yuran_tahunan" type="checkbox" class="mt-1 accent-emerald-700">
      <span>Pendaftar utama wajib menjelaskan yuran tahunan<span class="block text-xs text-gray-400 mt-1">Yuran tahunan berasingan daripada bayaran penyertaan acara.</span></span>
    </label>
    <h4 class="text-xs font-black text-gray-600 uppercase tracking-widest border-b border-gray-100 pb-3 pt-2">Bayaran penyertaan</h4>
    <label class="block text-xs font-bold text-gray-600">Kaedah bayaran
      <select v-model="form.kaedah_bayaran" class="field mt-2">
        <option value="PERCUMA">Percuma</option>
        <option value="QR_MANUAL">QR manual — semakan resit oleh admin</option>
        <option value="TOYYIBPAY_FPX">FPX ToyyibPay — perbankan dalam talian</option>
      </select>
    </label>
    <template v-if="form.kaedah_bayaran !== 'PERCUMA'">
      <p class="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">Jumlah bayaran dikira mengikut bilangan peserta. Penyertaan disahkan selepas bayaran diterima.</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label class="block text-xs font-bold text-gray-600">Harga setiap peserta (RM) *
          <input v-model="form.harga_seorang" type="number" min="0.01" max="99999999.99" step="0.01" inputmode="decimal" class="field mt-2" placeholder="15.00">
        </label>
        <label v-if="form.kaedah_bayaran === 'QR_MANUAL'" class="block text-xs font-bold text-gray-600">Nama penerima bayaran *
          <input v-model="form.nama_penerima" maxlength="150" class="field mt-2" placeholder="Nama seperti dalam apps bank">
        </label>
      </div>
      <p class="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Contoh: 4 peserta × {{ wang(form.harga_seorang) }} = <strong>{{ wang(Number(form.harga_seorang || 0) * 4) }}</strong></p>
      <div v-if="form.kaedah_bayaran === 'TOYYIBPAY_FPX'" class="rounded-xl bg-sky-50 border border-sky-100 p-4 space-y-2 text-sm text-sky-900">
        <p class="font-bold">Bayaran melalui perbankan dalam talian</p>
        <p>Jumlah bayaran mengikut bilangan peserta dalam satu pendaftaran. Peserta akan membayar melalui FPX ToyyibPay.</p>
        <p class="text-xs">Pengesahan bayaran melalui ToyyibPay. Gambar QR dan muat naik resit manual tidak diperlukan.</p>
      </div>
      <template v-if="form.kaedah_bayaran === 'QR_MANUAL'">
      <div class="rounded-xl border border-gray-200 p-4 space-y-3">
        <label class="block text-xs font-bold text-gray-600">Gambar QR bayaran *
          <input type="file" accept="image/png,image/jpeg,image/webp" class="block mt-2 w-full text-xs font-normal" @change="pilihQr">
        </label>
        <p class="text-[11px] text-gray-400">PNG, JPG atau WEBP, maksimum 20MB. QR disimpan berasingan daripada poster acara.</p>
        <p v-if="qrError" role="alert" class="text-xs text-rose-600">{{ qrError }}</p>
        <img v-if="qrPreview" :src="qrPreview" alt="Pratonton QR bayaran" class="w-56 max-w-full h-56 object-contain bg-white border border-gray-100 rounded-xl p-2">
        <button v-if="qrFile" type="button" class="text-xs font-bold text-rose-600" @click="emit('update:qrFile', null)">Batal gambar baru</button>
      </div>
      <details class="rounded-xl border border-gray-200 p-3" :open="!!form.arahan_bayaran || !!form.tarikh_akhir_resit || Number(form.tempoh_bayaran_jam) !== 24">
      <summary class="text-sm font-semibold text-gray-600 cursor-pointer mb-3">Arahan &amp; tempoh bayaran <span class="text-xs font-normal">(pilihan, lalai 24 jam)</span></summary>
      <label class="block text-xs font-bold text-gray-600">Arahan bayaran
        <textarea v-model="form.arahan_bayaran" maxlength="5000" rows="3" class="field mt-2 font-normal" placeholder="Semak nama penerima sebelum membayar. Bayar jumlah penuh dan muat naik resit yang jelas."></textarea>
      </label>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label class="block text-xs font-bold text-gray-600">Tempoh hantar resit (jam)
          <input v-model.number="form.tempoh_bayaran_jam" type="number" min="1" max="168" step="1" class="field mt-2">
          <span class="block mt-1 text-[11px] font-normal text-gray-400">Dari masa pendaftaran; maksimum 168 jam.</span>
        </label>
        <label class="block text-xs font-bold text-gray-600">Tarikh akhir penghantaran resit
          <input v-model="form.tarikh_akhir_resit" type="date" :min="form.tarikh_tutup || undefined" :max="form.tarikh_tamat || form.tarikh_acara || undefined" class="field mt-2">
          <span class="block mt-1 text-[11px] font-normal text-gray-400">Pilihan. Had terakhir walaupun tempoh jam belum tamat.</span>
        </label>
      </div>
      </details>
      </template>
    </template>
  </section>
</template>

<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue';
const form = defineModel({ type: Object, required: true });
const props = defineProps({ qrFile: { default: null }, apiBase: String, bahagian: { type: String, default: 'aktiviti' } });
const emit = defineEmits(['update:qrFile']);
const qrError = ref('');
const localPreview = ref('');
const aktiviti = computed({
  get: () => form.value.senarai_aktiviti.join('\n'),
  set: value => { form.value.senarai_aktiviti = value.split('\n'); }
});
const wang = value => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(Number(value) || 0);
const qrPreview = computed(() => localPreview.value || (form.value.qr_bayaran ? `${props.apiBase}/uploads/images/${form.value.qr_bayaran}` : ''));
watch(() => props.qrFile, file => {
  if (localPreview.value) URL.revokeObjectURL(localPreview.value);
  localPreview.value = file ? URL.createObjectURL(file) : '';
});
onBeforeUnmount(() => { if (localPreview.value) URL.revokeObjectURL(localPreview.value); });
const pilihQr = event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  qrError.value = '';
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) {
    qrError.value = 'Pilih gambar PNG, JPG atau WEBP maksimum 20MB.';
    return;
  }
  emit('update:qrFile', file);
};
</script>

<style scoped>
.field { width: 100%; border: 1px solid #e5e7eb; border-radius: 12px; padding: 12px; font-size: 14px; background: white; color: #111827; }
.field:focus { outline: 2px solid #10b98155; border-color: #10b981; }
</style>
