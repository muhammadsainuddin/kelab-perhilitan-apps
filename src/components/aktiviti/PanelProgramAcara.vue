<script setup>
import { computed, onMounted, ref } from 'vue';
import api from '../../services/api';
import { acaraSukan } from '../../utils/acaraKategori.js';
import { wajibSaiz } from '../../utils/acaraSaiz.js';
import { statusPendaftaranAcara } from '../../utils/acaraBayaran.js';
import { binaLaporanPeserta, cetakLaporanPeserta } from '../../utils/acaraLaporan.js';
import DaftarPesertaAdmin from './DaftarPesertaAdmin.vue';
import LaporanSaizBaju from './LaporanSaizBaju.vue';

const props = defineProps({ acara:{type:Object,required:true}, tabAwal:String });
const emit = defineEmits(['tutup','berubah','laporan']);
const daftar = ref(props.tabAwal === 'daftar');
const sibuk = ref(false), ralat = ref(''), data = ref(null), bayaran = ref('');
const laporan = computed(() => binaLaporanPeserta(data.value,{bayaran:bayaran.value}));
const sukan = computed(() => acaraSukan(props.acara));

async function muat() {
  if (sukan.value) return emit('laporan');
  daftar.value = false;
  ralat.value = '';
  sibuk.value = true;
  try {
    const res = await api.get(`/acara/admin/${props.acara.id}/aktiviti`);
    data.value = res.data.data;
  } catch (e) {
    data.value = null;
    ralat.value = e.response?.data?.message || 'Gagal memuatkan laporan.';
  } finally { sibuk.value = false; }
}
function cetak() {
  try { cetakLaporanPeserta({acara:props.acara, laporan:laporan.value, mod:'program'}); }
  catch (e) { ralat.value = e.message || 'Cetakan gagal.'; }
}
onMounted(() => { if (!daftar.value) muat(); });
</script>

<template>
  <Teleport to="body">
    <div class="admin-pane fixed inset-0 z-[100010] flex flex-col bg-gray-50" role="dialog" aria-modal="true" aria-labelledby="program-title">
      <header class="border-b flex justify-between items-start gap-4 px-5 py-4">
        <div><p class="text-emerald-800">{{ daftar ? (sukan ? 'Pendaftaran atlet' : 'Pendaftaran program') : 'Laporan Acara' }}</p>
          <h2 id="program-title" class="dialog-title">{{ acara.nama_acara }}</h2>
        </div>
        <button :disabled="sibuk" @click="emit('tutup')">Tutup</button>
      </header>
      <main class="flex-1 overflow-y-auto p-4">
        <div class="max-w-5xl mx-auto space-y-4">
          <p v-if="ralat" role="alert" class="text-red-800">{{ ralat }}</p>
          <DaftarPesertaAdmin v-if="daftar" :acara="acara" @disimpan="emit('berubah')" @sibuk="sibuk = $event" @urus="muat" @laporan="muat"/>
          <template v-else>
            <div class="flex items-center flex-wrap gap-3">
              <button :disabled="sibuk" @click="daftar = true">+ Daftar peserta</button>
              <button :disabled="sibuk" @click="muat">Muat semula</button>
              <button class="print ml-auto" :disabled="!data || sibuk" @click="cetak">Cetak peserta / Simpan PDF</button>
            </div>
            <template v-if="data">
              <LaporanSaizBaju v-if="wajibSaiz(acara)" :acara="acara" :laporan="laporan" :penapis="bayaran ? ['Disahkan / percuma'] : []"
                @reset="bayaran = ''" @sah="bayaran = 'sah'" @disimpan="muat(); emit('berubah')" @sibuk="sibuk = $event"/>
              <section class="bg-white border border-gray-200 rounded-lg p-5 overflow-x-auto">
                <h3 class="text-lg font-semibold mb-4">{{ laporan.rumusan.orang }} peserta · {{ laporan.rumusan.pendaftaran }} pendaftaran · {{ laporan.rumusan.ptj }} PTJ</h3>
                <table class="w-full text-left"><thead><tr><th>Nama peserta</th><th>PTJ</th><th>Bayaran</th></tr></thead>
                  <tbody><tr v-for="p in laporan.peserta" :key="p.key"><td>{{ p.nama }}</td><td>{{ p.ptj }}</td><td>{{ statusPendaftaranAcara(p.status_bayaran) }}</td></tr></tbody>
                </table>
              </section>
            </template>
          </template>
        </div>
      </main>
    </div>
  </Teleport>
</template>

<style scoped>
header button,main > div > div > button { background:white; border:1px solid #d0ded6; padding:9px 14px; cursor:pointer }
main > div > div > .print { color:white; background:#08734e }
th,td { padding:12px; border-bottom:1px solid #e0e9e4 }
th { background:#f4f8f6; font-weight:600 }
</style>
