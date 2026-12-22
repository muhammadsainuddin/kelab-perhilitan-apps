<script setup>
import { computed, ref, watch } from 'vue';
import AdminIcon from '../../views/admin/AdminIcon.vue';
import { statusPendaftaranAcara } from '../../utils/acaraBayaran.js';
import { bayaranSah } from '../../utils/acaraLaporan.js';
import { saizSah } from '../../utils/acaraSaiz.js';

const props = defineProps({ pendaftaran:Array, aktiviti:Array, busy:Boolean });
defineEmits(['urus','sunting','kunci']);
const akses = ref('');
const carian = ref(''), permainan = ref(''), bayaran = ref('');
const halaman = ref(1), had = ref(10), kawasan = ref(null);
const ditapis = computed(() => Boolean(carian.value.trim() || permainan.value || bayaran.value || akses.value));
const ringkasStatus = status => ({ PERCUMA:'Percuma', DISAHKAN:'Disahkan', MENUNGGU_BAYARAN:'Belum bayar',
  MENUNGGU_SEMAKAN:'Dalam semakan', DITOLAK:'Semak resit' }[status] || statusPendaftaranAcara(status) || '—');

// Kumpulkan semua penyertaan sebelum mencari atau membahagikan halaman.
const keluarga = computed(() => {
  const aktivitiOrang = new Map();
  for (const a of props.aktiviti) {
    for (const entry of a.penyertaan) {
      const key = `${entry.penyertaan_id}:${entry.peserta_id}`;
      if (!aktivitiOrang.has(key)) aktivitiOrang.set(key, []);
      aktivitiOrang.get(key).push(a.nama + (entry.pasukan ? ` (${entry.pasukan})` : ''));
    }
  }
  return props.pendaftaran.map(p => {
    const peserta = p.peserta.map(o => ({
      ...o, permainan:aktivitiOrang.get(`${p.id}:${o.id}`) || [],
    }));
    const jumlah = Math.max(peserta.length, Number(p.bilangan_orang) || 1);
    if (jumlah > peserta.length) {
      peserta.push({ id:'belum-lengkap', nama:`Butiran ${jumlah - peserta.length} peserta belum direkodkan`, lama:true, permainan:[] });
    }
    const teks = [`#${p.id}`, p.nama, p.ptj, ...peserta.map(o => o.nama)].join(' ').toLocaleLowerCase('ms');
    return { p, peserta, jumlah, teks, adaPermainan:peserta.some(o => o.permainan.length) };
  });
});
const hasil = computed(() => {
  const kata = carian.value.trim().toLocaleLowerCase('ms');
  return keluarga.value.filter(k =>
    k.teks.includes(kata)
    && (!akses.value || !!Number(k.p.kunci_penyertaan) === (akses.value === 'kunci'))
    && (!permainan.value || k.adaPermainan === (permainan.value === 'ada'))
    && (!bayaran.value || bayaranSah(k.p.status_bayaran) === (bayaran.value === 'sah'))
  );
});
const bilHalaman = computed(() => Math.max(1, Math.ceil(hasil.value.length / had.value)));
const mula = computed(() => (halaman.value - 1) * had.value);
const senarai = computed(() => hasil.value.slice(mula.value, mula.value + had.value));
watch([carian, permainan, bayaran, akses, had], () => { halaman.value = 1; });
watch(bilHalaman, max => { halaman.value = Math.min(halaman.value, max); });
watch([halaman, hasil, had], () => {
  kawasan.value?.scrollTo(0,0);
}, { flush:'post' });
function bukaHalaman(n) {
  halaman.value = n;
  if (kawasan.value.getBoundingClientRect().top < 0) kawasan.value.scrollIntoView({ block:'start' });
}
function reset() { carian.value = permainan.value = bayaran.value = akses.value = ''; }
</script>

<template>
  <section class="family-table" aria-label="Keluarga dan pendaftaran">
    <div class="tools">
      <label class="search">
        <AdminIcon name="search"/>
        <input v-model="carian" type="search" aria-label="Cari peserta atau pendaftar" placeholder="Cari nama, no. pendaftaran atau PTJ">
      </label>
      <select v-model="permainan" aria-label="Penyertaan permainan">
        <option value="">Semua pendaftaran</option>
        <option value="ada">Ada peserta permainan</option>
        <option value="tiada">Belum menyertai permainan</option>
      </select>
      <select v-model="bayaran" aria-label="Status bayaran">
        <option value="">Semua bayaran</option>
        <option value="sah">Disahkan / percuma</option>
        <option value="belum">Belum disahkan</option>
      </select>
      <select v-model="akses" aria-label="Kebenaran ahli">
        <option value="">Semua akses</option>
        <option value="buka">Boleh diubah</option>
        <option value="kunci">Dikunci</option>
      </select>
      <button v-if="ditapis" type="button" @click="reset">Set semula</button>
    </div>
    <div ref="kawasan" class="scroll" tabindex="0" role="region" aria-label="Jadual peserta Hari Keluarga">
      <table>
        <caption class="sr-only">Peserta mengikut pendaftaran keluarga. Bayaran dan tindakan dikongsi oleh peserta dalam pendaftaran yang sama.</caption>
        <colgroup>
          <col class="reg-col"><col class="name-col"><col class="relation-col"><col class="age-col">
          <col class="size-col"><col><col class="pay-col"><col class="lock-col"><col class="action-col">
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Pendaftaran</th><th scope="col">Nama peserta</th><th scope="col">Hubungan</th>
            <th scope="col" class="number">Umur</th><th scope="col" class="number">Saiz baju</th>
            <th scope="col">Permainan</th><th scope="col">Status bayaran</th><th scope="col">Akses ahli</th><th scope="col" class="number">Tindakan</th>
          </tr>
        </thead>
        <tbody v-for="{ p, peserta, jumlah } in senarai" :key="p.id">
          <tr v-for="(orang, i) in peserta" :key="orang.id">
            <th v-if="i === 0" scope="rowgroup" :rowspan="peserta.length" class="reg">
              #{{ p.id }}<small>{{ jumlah }} orang</small>
            </th>
            <td class="name">
              <strong v-if="orang.lama" class="missing">{{ orang.nama }}</strong>
              <button v-else type="button" class="edit-person" :aria-label="'Kemas kini ' + orang.nama" :disabled="busy" @click="$emit('sunting',orang,p)">
                {{ orang.nama }} <AdminIcon name="edit"/>
              </button>
              <small v-if="!i && p.nama && p.nama !== orang.nama">Pendaftar: {{ p.nama }}</small>
              <small v-if="!i && p.ptj">{{ p.ptj }}</small>
            </td>
            <td class="relation">{{ orang.hubungan || '—' }}</td>
            <td class="number age">{{ orang.umur ?? '—' }}<span v-if="orang.umur != null"> tahun</span></td>
            <td class="number size"><span>Saiz </span><b :class="{ missing:!saizSah(orang.saiz_baju) }">{{ saizSah(orang.saiz_baju) || orang.saiz_baju || '—' }}</b></td>
            <td class="games">
              <template v-if="orang.permainan.length">
                <span v-for="(nama, index) in orang.permainan" :key="index">{{ nama }}</span>
              </template>
              <span v-else class="muted">{{ orang.lama ? '—' : 'Acara sahaja' }}</span>
            </td>
            <td v-if="i === 0" :rowspan="peserta.length" class="payment">
              <span :class="{ confirmed:bayaranSah(p.status_bayaran) }" :title="statusPendaftaranAcara(p.status_bayaran)">
                {{ ringkasStatus(p.status_bayaran) }}
              </span>
            </td>
            <td v-if="i === 0" :rowspan="peserta.length" class="permission">
              <span :class="{locked:Number(p.kunci_penyertaan)}">
                <AdminIcon :name="Number(p.kunci_penyertaan) ? 'lock' : 'unlock'"/>
                {{ Number(p.kunci_penyertaan) ? 'Dikunci' : 'Boleh diubah' }}
              </span>
              <button type="button" :disabled="busy" @click="$emit('kunci',p)"
                :aria-label="(Number(p.kunci_penyertaan) ? 'Benarkan ubah' : 'Sahkan dan kunci') + ' pendaftaran #' + p.id">
                {{ Number(p.kunci_penyertaan) ? 'Benarkan ubah' : 'Sahkan & kunci' }}
              </button>
            </td>
            <td v-if="i === 0" :rowspan="peserta.length" class="actions">
              <button type="button" :disabled="busy" :aria-label="'Urus sukaneka ' + p.nama" @click="$emit('urus',p)">
                Urus <AdminIcon name="right"/>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="!senarai.length" class="empty" role="status">{{ ditapis ? 'Tiada pendaftaran sepadan. Cuba tukar carian atau penapis.' : 'Belum ada pendaftaran untuk acara ini.' }}</p>
    </div>
    <footer>
      <p aria-live="polite">{{ hasil.length ? mula+1 : 0 }}–{{ mula+senarai.length }} daripada {{ hasil.length }} pendaftaran</p>
      <label>Setiap halaman
        <select v-model.number="had"><option v-for="n in [10,20,50]" :key="n" :value="n">{{ n }}</option></select>
      </label>
      <div>
        <button type="button" aria-label="Halaman sebelumnya" :disabled="halaman <= 1" @click="bukaHalaman(halaman-1)"><AdminIcon name="left"/></button>
        <span>Halaman {{ halaman }} / {{ bilHalaman }}</span>
        <button type="button" aria-label="Halaman seterusnya" :disabled="halaman >= bilHalaman" @click="bukaHalaman(halaman+1)"><AdminIcon name="right"/></button>
      </div>
    </footer>
  </section>
</template>

<style scoped>
.family-table {
  display:flex; flex-direction:column; min-height:0; flex:1 0 auto;
  background:#fff; border:1px solid #dce3de; border-radius:9px; overflow:hidden;
  font-size:14px; color:#192620; box-shadow:0 1px 3px #14392708;
}
.tools,footer,footer > div,footer label,button { display:flex; align-items:center; gap:9px }
.tools { padding:14px 16px; border-bottom:1px solid #dce3de }
.search { position:relative; flex:1; min-width:0 }
.search svg { position:absolute; left:12px; top:50%; transform:translateY(-50%); color:#46594f }
.tools input,select { border:1px solid #c3cec7; border-bottom-color:#82948a; padding:7px 11px; background:white }
.tools input { width:100%; padding-left:39px }
.tools input::placeholder { color:#607068 }
.tools select { max-width:26% }
button { justify-content:center; border:1px solid #cfdad3; background:white; padding:7px 12px; font-weight:500; cursor:pointer }
button:disabled { cursor:default; opacity:.4 }
button:not(:disabled):hover { background:#e3f4eb; color:#076342; border-color:#afcebc }
.scroll { overflow:auto; flex:1; scrollbar-width:thin; scrollbar-color:#afbeb5 transparent }
.scroll:focus-visible { outline:2px solid #08734e; outline-offset:-2px }
table { width:100%; min-width:930px; table-layout:fixed; border-spacing:0; border-collapse:separate; line-height:1.4 }
.reg-col { width:118px }
.name-col { width:21% }
.lock-col { width:145px }
.permission { vertical-align:top }
.permission span { display:flex; align-items:center; gap:6px; font-size:13px; color:#53665b }
.permission span.locked { color:#075c40; font-weight:600 }
.permission svg { width:15px }
.permission button { margin-top:5px; padding:4px 9px; color:#086546; font-size:13px; white-space:nowrap }
.relation-col { width:112px }
.age-col { width:72px }
.size-col { width:92px }
.pay-col { width:154px }
.action-col { width:106px }
th,td { text-align:left; padding:12px 14px; overflow-wrap:anywhere }
thead th {
  position:sticky; top:0; z-index:1; font-weight:600; font-size:14px; background:#f1f5f2;
  color:#35483d; border-bottom:1px solid #d9e2dc;
}
tbody + tbody tr:first-child > * { border-top:1px solid #dbe4de }
tbody tr + tr td { border-top:1px solid #edf1ee }
tbody:hover { background:#f5faf7 }
tbody tr:hover { background:#ebf6ef }
.number,.actions { text-align:center; padding-inline:6px; font-variant-numeric:tabular-nums }
.reg { font-weight:600; color:#106444; border-right:1px solid #e6ede8; padding-left:18px }
.reg,.actions,.payment { vertical-align:top; padding-top:16px }
.name strong,.name .edit-person { font-size:15px; font-weight:500 }
.name .edit-person { padding:0; border:none; background:transparent; text-align:left; justify-content:flex-start; overflow-wrap:anywhere }
.name .edit-person svg { width:15px; flex:none; color:#08734e }
.name .edit-person:hover:not(:disabled) { text-decoration:underline; background:transparent }
small { display:block; font-size:13px; font-weight:400; color:#53665b; margin-top:3px }
.size b { font-weight:600 }
.size span,.age span { display:none }
.missing { color:#89570b }
.games { color:#244d3b }
.games span + span::before { content:' · '; color:#6a937c; white-space:pre }
.muted { color:#65746b }
.payment span {
  display:inline-flex; gap:6px; align-items:center; color:#86540c; background:#fff2d9;
  padding:4px 9px; font-size:13px; font-weight:500; border-radius:5px;
}
.payment span::before { content:''; width:6px; height:6px; background:currentColor; border-radius:50%; flex:none }
.payment .confirmed { color:#076141; background:#e3f4e9 }
.actions { padding:12px 6px }
.actions button { margin:auto; color:#086546; min-height:34px; gap:4px; padding:5px 10px }
.actions svg { width:15px }
.empty { text-align:center; padding:44px 16px; color:#53665b }
footer { justify-content:space-between; flex-wrap:wrap; border-top:1px solid #dce3de; padding:9px 16px; color:#46594f; font-size:13px }
footer p { margin-right:auto }
footer label { margin-right:14px }
footer label select { min-height:32px; padding:3px 7px; font-size:14px }
footer button { padding:7px; border:1px solid transparent }
@media(min-width:960px) and (min-height:650px) {
  .family-table { flex:1 1 0; min-height:248px }
}
@media(max-width:1150px) {
  .reg-col { width:105px }
  .name-col { width:20% }
  .lock-col { width:132px }
  .age-col { width:60px }
  .size-col { width:80px }
  .relation-col { width:96px }
  .action-col { width:88px }
  .pay-col { width:136px }
  th,td { padding-inline:9px }
  .reg { padding-left:12px }
}
@media(max-width:870px) {
  .tools { flex-wrap:wrap; padding:12px }
  .tools .search { flex-basis:100% }
  .tools select { flex:1; min-width:0; max-width:none; padding-inline:5px; font-size:14px }
  footer label { display:none }
}
@media(max-width:760px) {
  .family-table { flex:none }
  .scroll { overflow:visible }
  .tools,.family-table footer { gap:7px; padding:10px }
  .tools button { width:100% }
  table,tbody { display:block; min-width:0 }
  colgroup { display:none }
  thead { position:absolute; clip-path:inset(50%); width:1px; height:1px; overflow:hidden }
  tr { display:grid; grid-template-columns:1fr auto auto; gap:5px 10px; padding:12px; align-items:center }
  tbody tr + tr { border-top:1px solid #e7eee9 }
  tbody + tbody { border-top:4px solid #eef4f0 }
  .family-table tbody tr > th,.family-table tbody tr > td { border:none; padding:0; min-width:0 }
  .reg { grid-row:1; grid-column:1; display:flex; gap:6px; align-items:center; flex-wrap:wrap }
  .reg small { margin:0 }
  .payment { grid-row:1; grid-column:2 }
  .payment span { font-size:12px; padding:4px 6px }
  .actions { grid-row:1; grid-column:3 }
  .permission { grid-column:1/-1; grid-row:2; display:flex; align-items:center; justify-content:space-between; gap:7px }
  .permission button { margin:0 }
  .actions button { padding:5px 7px }
  .name,.games { grid-column:1/-1 }
  .family-table tbody tr > .name { padding-top:4px }
  .age span,.size span { display:inline }
  .relation,.age,.size { font-size:13px; color:#46594f }
  .games { font-size:13px }
  .games::before { content:'Permainan · '; color:#52675b }
  footer { justify-content:center }
  footer p { width:100%; text-align:center; margin:0 }
}
@media(max-width:360px) {
  .tools select { flex-basis:100% }
  tr { column-gap:6px }
  .actions svg { display:none }
}
@media(max-width:550px) {
  .tools select:first-of-type { flex-basis:100% }
  .tools select { min-height:36px }
}
</style>
