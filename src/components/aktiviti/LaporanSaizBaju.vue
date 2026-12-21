<script setup>
import { computed, ref, watch } from 'vue';
import api from '../../services/api';
import { kiraBaju, saizStandard, saizSah, ukuranKids } from '../../utils/acaraSaiz.js';
import { cetakLaporanPeserta } from '../../utils/acaraLaporan.js';
import PilihSaizBaju from './PilihSaizBaju.vue';
import UkuranBajuKids from './UkuranBajuKids.vue';

const props = defineProps({ acara:Object, laporan:Object, penapis:Array });
const emit = defineEmits(['disimpan','sibuk','reset','sah']);
const baju = computed(() => kiraBaju(props.laporan.peserta));
const kumpulan = computed(() => [
  { nama:'Standard', saiz:saizStandard, jumlah:baju.value.standard },
  { nama:'Kanak-kanak', saiz:ukuranKids.map(k => k.saiz), jumlah:baju.value.kids },
]);
const ralat = ref(''), mesej = ref(''), sibuk = ref(false);
const pilihan = ref(null), saizBaru = ref(''), semakSahaja = ref(false);
const senarai = computed(() => props.laporan.peserta.filter(p => !semakSahaja.value || !saizSah(p.saiz_baju)));
watch(() => props.laporan, () => { pilihan.value = null; });
function cetak() {
  ralat.value = '';
  try { cetakLaporanPeserta({ acara:props.acara, laporan:props.laporan, penapis:props.penapis, mod:'saiz' }); }
  catch (e) { ralat.value = e.message || 'Cetakan gagal. Cuba semula.'; }
}
function edit(p) {
  ralat.value = mesej.value = '';
  pilihan.value = p.key;
  saizBaru.value = saizSah(p.saiz_baju);
}
async function simpan(p) {
  if (sibuk.value || !saizBaru.value) return;
  sibuk.value = true;
  emit('sibuk', true);
  ralat.value = '';
  try {
    await api.put(`/acara/admin/${props.acara.id}/pendaftaran/${p.pendaftaran_id}/saiz`, {
      peserta_id:p.id, saiz_asal:p.saiz_baju ?? null, saiz_baju:saizBaru.value,
    });
    pilihan.value = null;
    mesej.value = 'Saiz baju telah disimpan.';
    emit('disimpan');
  } catch (e) {
    ralat.value = e.response?.data?.message || 'Gagal menyimpan saiz baju.';
  } finally {
    sibuk.value = false;
    emit('sibuk', false);
  }
}
</script>

<template>
  <section class="shirt-report" aria-label="Laporan saiz baju">
    <header>
      <div>
        <h3>Laporan saiz baju</h3>
        <p>{{ laporan.rumusan.orang }} peserta · <strong>{{ baju.jumlah }} helai</strong> untuk cetakan</p>
      </div>
      <button type="button" class="print" @click="cetak" :disabled="!baju.jumlah || sibuk || pilihan !== null">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 8V3h12v5M6 18H3V8h18v10h-3M6 14h12v7H6zM16 11h2"/></svg>
        Cetak saiz / Simpan PDF
      </button>
    </header>
    <div v-if="penapis.length" class="notice">Penapis aktif · {{ penapis.join(' · ') }} <button type="button" @click="emit('reset')">Tunjuk semua</button></div>
    <div class="groups">
      <div v-for="g in kumpulan" :key="g.nama">
        <h4>{{ g.nama }} <span>{{ g.jumlah }} helai</span></h4>
        <dl>
          <div v-for="s in g.saiz" :key="s" :class="{ used: baju.kuantiti[s] }">
            <dt>{{ s }}</dt><dd>{{ baju.kuantiti[s] }}</dd>
          </div>
        </dl>
      </div>
    </div>
    <p class="caption">Satu baju setiap peserta. Cetakan pembekal hanya mengandungi ringkasan kuantiti dan carta ukuran.</p>
    <div v-if="laporan.rumusan.belumDisahkan" class="notice">
      Termasuk {{ laporan.rumusan.belumDisahkan }} peserta yang belum disahkan bayarannya.
      <button type="button" @click="emit('sah')">Pilih disahkan / percuma sahaja</button>
    </div>
    <p v-if="baju.semak" class="notice">{{ baju.semak }} peserta belum mempunyai saiz yang sah dan belum dikira dalam tempahan.</p>
    <p v-if="ralat" role="alert" class="notice">{{ ralat }}</p>
    <p v-else-if="mesej" role="status">{{ mesej }}</p>
    <details class="names">
      <summary>Semak &amp; kemas kini saiz peserta</summary>
      <label><input type="checkbox" v-model="semakSahaja" :disabled="pilihan !== null"> Saiz belum lengkap sahaja</label>
      <ul>
        <li v-for="p in senarai" :key="p.key">
          <div><b>{{ p.nama }}</b><p>#{{ p.pendaftaran_id }} · {{ p.pendaftar }} · {{ p.ptj }}</p></div>
          <form v-if="pilihan === p.key" @submit.prevent="simpan(p)">
            <PilihSaizBaju v-model="saizBaru"/>
            <button type="submit" :disabled="sibuk || !saizBaru">Simpan</button>
            <button type="button" :disabled="sibuk" @click="pilihan = null">Batal</button>
          </form>
          <div v-else class="action">
            {{ p.saiz_baju || 'Belum diisi' }}
            <button v-if="p.lengkap" type="button" :disabled="pilihan !== null" @click="edit(p)">Kemas kini</button>
            <span v-else>Butiran peserta diperlukan</span>
          </div>
        </li>
        <li v-if="!senarai.length">Tiada peserta untuk dipaparkan.</li>
      </ul>
    </details>
    <UkuranBajuKids/>
  </section>
</template>

<style scoped>
.shirt-report { padding:22px; background:white; border:1px solid #d9e4de; border-radius:10px; color:#192620; font-size:15px }
header,h4,li,.action,form,button,.notice { display:flex; gap:12px; align-items:center; flex-wrap:wrap }
header,h4,li { justify-content:space-between }
h3 { font-size:22px; font-weight:600 }
p { color:#506159 }
strong,h4 span,button { color:#086747; font-weight:600 }
button { cursor:pointer; padding:7px 10px; background:#eaf5ef; font-size:14px; min-height:36px }
button:hover { background:#d4ebde }
button.print { color:white; background:#08734e; padding:11px 16px }
button.print:hover { background:#095e43 }
button:disabled { opacity:.55; cursor:default }
.groups { display:grid; grid-template-columns:1.65fr 1fr; gap:22px; margin:20px 0 12px }
h4 { margin-bottom:9px; font-weight:600 }
dl { display:grid; grid-template-columns:repeat(9,1fr); border:1px solid #dbe6df; border-radius:7px; overflow:hidden }
.groups > div + div dl { grid-template-columns:repeat(5,1fr) }
dl > div { text-align:center; color:#697970 }
dl > div + div { border-left:1px solid #e0e9e4 }
dt { font-weight:500; font-size:13px; padding:7px 1px; background:#f2f6f4; color:#344f41; white-space:nowrap }
dd { font-size:21px; padding:9px 0; font-variant-numeric:tabular-nums }
.used dd { color:#056a46; background:#edf9f1; font-weight:600 }
.caption,li p { font-size:14px }
.notice { margin-top:12px; padding:10px; color:#774506; background:#fff6e4; border-radius:6px }
.notice button { background:white }
.names { margin:14px 0 8px; border:1px solid #dbe6df; border-radius:7px }
summary { padding:12px; color:#086243; font-size:14px; font-weight:600; cursor:pointer }
.names > label { display:block; padding:0 14px 12px }
li { padding:10px 14px; border-top:1px solid #e0e9e4; overflow-wrap:anywhere }
ul { max-height:45vh; overflow:auto }
form { align-items:end }
@media(max-width:930px){.groups{grid-template-columns:1fr}}
@media(max-width:540px){
  .shirt-report {padding:14px}
  dl {grid-template-columns:repeat(5,1fr)}
  dt {font-size:12px}
  .groups { gap:14px }
}
</style>
