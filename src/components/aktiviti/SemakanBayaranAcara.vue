<template>
  <Teleport to="body">
    <div v-if="peserta" class="admin-dialog fixed inset-0 z-[100010] flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-label="Semakan bayaran acara">
      <div class="w-full dialog-wide flex flex-col bg-white rounded-2xl overflow-hidden">
        <header class="p-4 border-b flex justify-between gap-3"><div><h3 class="dialog-title font-black">Bayaran &amp; peserta acara</h3><p class="text-sm text-gray-500">{{ peserta.nama_pegawai }}</p></div><button @click="emit('tutup')" :disabled="busy" aria-label="Tutup semakan" class="p-2 bg-gray-100 rounded-xl">✕</button></header>
        <div class="p-5 space-y-4 overflow-y-auto">
          <p v-if="error" role="alert" class="rounded-xl bg-rose-50 text-rose-800 p-3 text-sm">{{ error }}</p>
          <p class="font-bold text-emerald-800">{{ statusPendaftaranAcara(peserta.status_bayaran || 'PERCUMA') }} · {{ wangAcara(peserta.jumlah_bayaran) }}</p>
          <p class="text-xs text-gray-500">Yuran tahunan: {{ peserta.is_paid ? 'Selesai' : 'Belum selesai' }}. Status ini berasingan daripada bayaran acara.</p>
          <ol class="list-decimal pl-5 text-sm space-y-1"><li v-for="(orang, index) in semuaPeserta" :key="index">{{ orang.nama }} · {{ orang.hubungan }}<span v-if="orang.saiz_baju"> · Tshirt {{ orang.saiz_baju }}</span></li></ol>
          <p class="text-sm">Bilangan: {{ peserta.bilangan_orang || 1 }} orang</p>
          <p v-if="peserta.rujukan_bayaran" class="text-sm break-all">Rujukan: {{ peserta.rujukan_bayaran }}</p>
          <p v-if="peserta.tarikh_bayaran" class="text-sm">Tarikh bayaran: {{ peserta.tarikh_bayaran }}</p>
          <p v-if="peserta.sebab_tolak" class="text-sm text-rose-700">Sebab penolakan: {{ peserta.sebab_tolak }}</p>
          <p v-if="loading" class="text-sm text-gray-500">Memuatkan resit…</p>
          <template v-if="resitUrl">
            <iframe v-if="resitMime === 'application/pdf'" :src="resitUrl" title="Resit bayaran acara" class="w-full h-[50vh] border rounded-xl"></iframe>
            <img v-else :src="resitUrl" alt="Resit bayaran acara" class="w-full max-h-[55vh] object-contain border rounded-xl">
            <button @click="simpanResit" :disabled="busy" class="text-sm font-bold text-emerald-800 underline">Simpan / kongsi resit</button>
          </template>
          <div v-if="peserta.status_bayaran === 'MENUNGGU_SEMAKAN' && peserta.kaedah_bayaran_snapshot === 'QR_MANUAL'" class="space-y-3 border-t pt-4">
            <label class="flex gap-2 text-sm"><input v-model="telahSemak" type="checkbox">Saya telah menyemak penerima, jumlah bayaran dan rujukan transaksi pada resit.</label>
            <label class="block text-sm font-semibold">Sebab penolakan (jika resit tidak sah)<textarea v-model="sebab" maxlength="1000" rows="2" class="block w-full mt-1 border border-gray-200 rounded-xl p-3 font-normal"></textarea></label>
            <div class="flex gap-2"><button @click="semak('TOLAK')" :disabled="busy || !sebab.trim()" class="flex-1 bg-rose-50 text-rose-800 rounded-xl p-3 font-bold text-sm disabled:opacity-40">Tolak resit</button><button @click="semak('SAH')" :disabled="busy || !telahSemak || !resitUrl" class="flex-1 bg-emerald-800 text-white rounded-xl p-3 font-bold text-sm disabled:opacity-40">Sahkan bayaran</button></div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue';
import api from '../../services/api';
import { statusPendaftaranAcara, wangAcara, simpanFailAcara } from '../../utils/acaraBayaran';
const props = defineProps({ peserta: Object });
const emit = defineEmits(['tutup','disemak']);
const loading = ref(false), busy = ref(false), error = ref(''), sebab = ref(''), telahSemak = ref(false);
const resitUrl = ref(''), resitMime = ref(''), resitBlob = ref(null);
const semuaPeserta = computed(() => { try { const v = props.peserta?.peserta_json; return Array.isArray(v) ? v : JSON.parse(v || '[]'); } catch { return []; } });
const clear = () => { if (resitUrl.value) URL.revokeObjectURL(resitUrl.value); resitUrl.value = ''; resitBlob.value = null; };
watch(() => props.peserta, async p => {
  clear(); error.value = ''; sebab.value = ''; telahSemak.value = false;
  if (!p?.resit_file) return;
  loading.value = true;
  try { const response = await api.get(`/acara/pendaftaran/${p.id}/resit`, { responseType: 'blob' }); if (props.peserta?.id !== p.id) return; resitBlob.value = response.data; resitMime.value = response.data.type; resitUrl.value = URL.createObjectURL(response.data); }
  catch { error.value = 'Resit gagal dimuatkan. Sila cuba buka semula.'; }
  finally { loading.value = false; }
}, { immediate: true });
onBeforeUnmount(clear);
const semak = async keputusan => {
  if (busy.value) return; busy.value = true; error.value = '';
  try { await api.put(`/acara/admin/semak-resit/${props.peserta.id}`, { keputusan, sebab: sebab.value }); emit('disemak'); emit('tutup'); }
  catch (e) { error.value = e.response?.data?.message || 'Gagal menyimpan keputusan.'; }
  finally { busy.value = false; }
};
const simpanResit = async () => { try { await simpanFailAcara(resitBlob.value, `resit-acara-${props.peserta.id}.${resitMime.value === 'application/pdf' ? 'pdf' : 'png'}`); } catch { error.value = 'Gagal menyimpan resit.'; } };
</script>
