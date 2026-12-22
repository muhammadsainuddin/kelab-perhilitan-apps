<template>
  <section class="family-table" aria-label="Semua peserta acara">
    <header>
      <h3>Semua peserta acara <span>{{ laporan.rumusan.orang }}</span></h3>
      <button v-if="daftar" class="clear" @click="$emit('semua')">Pendaftaran #{{ daftar }} <AdminIcon name="close"/></button>
      <button class="print" @click="cetak" :disabled="busy || !laporan.peserta.length">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 8V3h12v5M6 18H3V8h18v10h-3M6 14h12v7H6zM16 11h2"/></svg>
        Cetak senarai
      </button>
    </header>
    <div class="tools">
      <label class="search"><AdminIcon name="search"/><input v-model="carian" type="search" aria-label="Cari peserta, pendaftar atau nombor pendaftaran" placeholder="Cari peserta, pendaftar atau no. pendaftaran"></label>
      <select v-model="jenis" aria-label="Jenis aktiviti">
        <option value="">Semua aktiviti</option>
        <option v-for="a in aktiviti" :key="a.id" :value="a.id">{{ a.nama }} ({{ a.penyertaan.length }})</option>
        <option value="tiada">Belum sertai aktiviti</option>
      </select>
      <select v-if="pilihan?.sub_sukaneka?.length" v-model="sub" aria-label="Permainan sukaneka">
        <option value="">Semua permainan sukaneka</option>
        <option v-for="s in pilihan.sub_sukaneka" :key="s" :value="s">{{ s }}</option>
      </select>
      <button v-if="jenis || carian || daftar" class="reset" @click="reset">Set semula</button>
    </div>
    <p v-if="ralat" role="alert">{{ ralat }}</p>
    <div ref="scroll" class="scroll" tabindex="0" role="region" aria-label="Senarai peserta dan aktiviti">
      <table>
        <thead><tr>
          <th class="reg">Pendaftaran</th><th class="person">Nama peserta</th><th class="age">Umur</th><th class="shirt">Saiz baju</th>
          <th class="relation">Hubungan</th><th class="owner">Pendaftar</th>
          <th>Aktiviti</th><th v-if="tunjukSub">Permainan sukaneka</th><th class="action">Tindakan</th>
        </tr></thead>
        <tbody>
          <tr v-for="p in laporan.peserta" :key="p.key">
            <td class="reg">#{{ p.pendaftaran_id }}</td>
            <td>
              <button v-if="p.lengkap" :disabled="busy" class="name" @click="$emit('sunting',p)">{{ p.nama }}</button>
              <span v-else>{{ p.nama }}</span>
            </td>
            <td class="age">{{ p.umur ?? '—' }}</td>
            <td class="shirt">{{ p.saiz_baju || '—' }}</td>
            <td>{{ p.hubungan || '—' }}</td>
            <td>{{ p.pendaftar }}</td>
            <td>
              <div class="labels" v-if="p.permainan.length">
                <span v-for="e in p.permainan.filter(dipapar)" :key="e.aktiviti_id" :class="{game:adaSub(e)}">
                  {{ e.aktiviti }}{{ e.pasukan ? ' · ' + e.pasukan : '' }}
                </span>
              </div>
              <span v-else class="quiet">Belum menyertai</span>
            </td>
            <td v-if="tunjukSub">
              <template v-for="e in p.permainan.filter(adaSub)" :key="e.aktiviti_id">
                <div v-if="e.sub_sukaneka?.length">{{ sub || e.sub_sukaneka.join(' · ') }}</div>
                <span v-else class="quiet">Belum dipilih</span>
              </template>
              <span v-if="!p.permainan.some(adaSub)" class="quiet">—</span>
            </td>
            <td class="action">
              <button v-if="p.lengkap" :disabled="busy" class="edit" :aria-label="'Kemas kini ' + p.nama" @click="$emit('sunting',p)"><AdminIcon name="edit"/>Kemas kini</button>
              <span v-else>—</span>
            </td>
          </tr>
          <tr v-if="!laporan.peserta.length"><td class="empty" :colspan="tunjukSub ? 9 : 8">Tiada peserta sepadan.</td></tr>
        </tbody>
      </table>
    </div>
    <footer>{{ laporan.rumusan.orang }} daripada {{ jumlah }} peserta <span>·</span> {{ laporan.rumusan.pendaftaran }} pendaftaran</footer>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import AdminIcon from '../../views/admin/AdminIcon.vue';
import { binaLaporanPeserta, cetakLaporanPeserta } from '../../utils/acaraLaporan.js';

const props = defineProps({ data:Object, busy:Boolean, daftar:[Number,String] });
const emit = defineEmits(['semua','sunting']);
const scroll = ref(), ralat = ref('');
const jenis = ref(''), sub = ref(''), carian = ref('');
const aktiviti = computed(() => props.data.aktiviti.filter(a => a.jenis !== 'ATUR_CARA'));
const pilihan = computed(() => aktiviti.value.find(a => a.id === jenis.value));
const tunjukSub = computed(() => pilihan.value ? !!pilihan.value.sub_sukaneka?.length : jenis.value !== 'tiada' && aktiviti.value.some(a => a.sub_sukaneka?.length));
const dipapar = e => !pilihan.value || e.aktiviti_id === pilihan.value.id;
const adaSub = e => dipapar(e) && aktiviti.value.some(a => a.id === e.aktiviti_id && a.sub_sukaneka?.length);
const jumlah = computed(() => props.data.pendaftaran.reduce((n,p) => n + Number(p.bilangan_orang),0));
const laporan = computed(() => binaLaporanPeserta(props.data, {
  ikutDaftar:true, carian:carian.value, daftar:props.daftar, aktiviti:pilihan.value?.id, sub:sub.value,
  penyertaan:jenis.value === 'tiada' ? 'tiada' : ''
}));
watch(jenis, () => { sub.value = ''; });
watch(aktiviti, () => {
  if (jenis.value !== 'tiada' && !pilihan.value) jenis.value = '';
  if (!pilihan.value?.sub_sukaneka?.includes(sub.value)) sub.value = '';
});
watch([jenis, sub, carian, () => props.daftar], () => { if (scroll.value) scroll.value.scrollTop = 0; });
function reset() { jenis.value = ''; carian.value = ''; emit('semua'); }
function cetak() {
  ralat.value = '';
  const tajuk = [pilihan.value?.nama || (jenis.value === 'tiada' ? 'Belum sertai aktiviti' : 'Semua peserta acara'), sub.value].filter(Boolean).join(' · ');
  const penapis = [props.daftar && `Pendaftaran #${props.daftar}`, carian.value && `Carian “${carian.value}”`].filter(Boolean);
  try {
    cetakLaporanPeserta({ acara:props.acara, laporan:laporan.value, mod:'aktiviti', tajuk, penapis, aktiviti:pilihan.value, sub:sub.value });
  } catch (e) { ralat.value = e.message; }
}
</script>

<style scoped>
.family-table { min-height:0; display:flex; flex-direction:column; flex:1 1 auto; background:white; border:1px solid #dce3de; border-radius:9px; overflow:hidden; font-size:14px; color:#1c2821 }
header,.tools,button,h3,footer { display:flex; align-items:center; gap:9px }
header { padding:14px 17px 0; flex-wrap:wrap }
h3 { font-size:18px; font-weight:600 }
h3 span,.clear { color:#066346; background:#e5f4ea; padding:3px 8px; border-radius:5px; font-size:13px }
button { cursor:pointer; font-weight:500; justify-content:center }
button:disabled { opacity:.55; cursor:default }
.print { margin-left:auto; color:white; background:#08734e; padding:8px 15px; border:1px solid #066747 }
.print:hover { background:#065839 }
.tools { padding:12px 17px 15px; border-bottom:1px solid #dce3de }
.search { position:relative; flex:1; min-width:0 }
.search svg { position:absolute; left:11px; top:50%; transform:translateY(-50%); color:#46594f }
input,select,.reset,.edit { border:1px solid #c7d2cb; background:white; padding:7px 11px; min-height:36px }
input,select { border-bottom-color:#83958a; font:inherit }
input { width:100%; padding-left:39px }
input::placeholder,.quiet { color:#66756d }
select { min-width:200px; max-width:28% }
.scroll { overflow:auto; flex:1; scrollbar-width:thin; scrollbar-color:#afbeb5 transparent }
table { width:100%; min-width:1020px; table-layout:fixed; border-spacing:0; border-collapse:separate; line-height:1.45 }
td,th { padding:12px; text-align:left; overflow-wrap:anywhere; border-bottom:1px solid #e5ece7 }
th { position:sticky; top:0; z-index:1; background:#f1f6f3; font-weight:600; color:#35483d; border-bottom-color:#d9e2dc }
.reg { width:116px; padding-left:17px }
td.reg { color:#186849; font-weight:600 }
.person { width:19% }
.shirt { width:80px; text-align:center; padding-inline:4px }
.age { width:62px; text-align:center; padding-inline:4px }
.relation { width:110px }
.owner { width:18% }
.action { width:131px; text-align:center; padding-inline:6px }
.name { text-align:left; font-weight:600; line-height:1.45; color:#172b20 }
.name:hover { text-decoration:underline; color:#08734e }
.labels { display:flex; gap:5px; flex-wrap:wrap }
.labels span { padding:3px 8px; font-size:13px; color:#365570; background:#eff5fb; border-radius:5px }
.labels .game { color:#096441; background:#e4f5ea }
.edit { margin:auto; padding:6px 10px; font-size:13px; gap:6px; min-height:33px }
.edit svg,.clear svg { width:16px }
.edit:hover,.reset:hover { background:#e5f4ea; border-color:#8ac7a6 }
tbody tr:hover { background:#f4faf6 }
footer { padding:11px 17px; border-top:1px solid #dce3de; color:#475b50; font-size:13px }
.empty { text-align:center; padding:42px }
p[role=alert] { padding:10px 17px; color:#912733 }
@media(max-width:959px),(max-height:649px) {
  .scroll { flex:auto; max-height:65dvh }
  .tools { flex-wrap:wrap }
  .search { flex-basis:100% }
  select { flex:1; max-width:100%; min-width:145px }
  .person { position:sticky; left:0; z-index:2 }
  td:nth-child(2) { position:sticky; left:0; background:white; border-right:1px solid #dce3de }
}
@media(max-width:580px) {
  .tools,header { padding-inline:10px }
  h3 { font-size:16px }
  .print { padding:6px 9px; font-size:13px }
  .person { width:155px }
  input[type=search] { font-size:13px; padding-right:4px }
  .reg { width:105px; padding-left:9px }
}
</style>
