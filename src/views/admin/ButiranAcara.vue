<script setup>
import { computed, onMounted, ref } from 'vue';
import { labelKategoriAcara } from '../../utils/acaraKategori';
import AdminIcon from './AdminIcon.vue';
import { wajibSaiz } from '../../utils/acaraSaiz.js';
import { hariKeluarga } from '../../utils/acaraKategori.js';

const props = defineProps({
  acara: { type: Object, required: true },
  poster: String, apiBase: String, aktiviti: Array, sukan: Array,
});
const emit = defineEmits(['tutup', 'aktiviti', 'peserta', 'edit', 'laporan', 'padam']);
const dialog = ref(null);
const pratonton = ref(null);
const gagalPoster = ref(false);
const penuh = computed(() => props.acara.had_peserta && Number(props.acara.jumlah_orang) >= Number(props.acara.had_peserta));
const adaSukan = computed(() => props.acara.jenis_acara === 'SUKAN' && props.sukan.length);
const tarikh = t => t ? new Date(t).toLocaleDateString('ms-MY', {day:'numeric', month:'short', year:'numeric'}) : '—';
const tempoh = computed(() => {
  const { tarikh_acara: mula, tarikh_tamat: tamat } = props.acara;
  if (!mula || !tamat || tarikh(mula) === tarikh(tamat)) return tarikh(mula);
  const awal = new Date(mula);
  const akhir = new Date(tamat);
  const bulanSama = awal.getFullYear() === akhir.getFullYear() && awal.getMonth() === akhir.getMonth();
  return (bulanSama ? awal.getDate() : tarikh(mula)) + ' – ' + tarikh(tamat);
});
const status = { AKTIF: 'Aktif', TUTUP: 'Tutup', SELESAI: 'Selesai' };
function tindakan(nama) {
  dialog.value.close();
  emit(nama, props.acara);
  emit('tutup');
}
onMounted(() => dialog.value.showModal());
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="event-dialog" aria-labelledby="nama-acara"
      @cancel="emit('tutup')" @click.self="emit('tutup')">
      <div class="surface">
        <button class="close" aria-label="Tutup butiran acara" autofocus @click="emit('tutup')"><AdminIcon name="close"/></button>
        <div class="body">
          <header>
            <button v-if="poster && !gagalPoster" class="poster" title="Besarkan poster" aria-label="Besarkan poster"
              @click="pratonton.showModal()">
              <img :src="poster" alt="" @error="gagalPoster = true">
              <AdminIcon name="expand"/>
            </button>
            <div>
              <div class="category">
                <span :class="['status', acara.status]">{{ status[acara.status] || acara.status }}</span>
                {{ labelKategoriAcara(acara) }}
                <span v-if="acara.kategori_jantina && acara.kategori_jantina !== 'Semua'">· {{ acara.kategori_jantina }}</span>
              </div>
              <h2 id="nama-acara">{{ acara.nama_acara }}</h2>
              <p v-if="acara.lokasi" class="location"><AdminIcon name="pin"/>{{ acara.lokasi }}</p>
            </div>
          </header>

          <dl class="stats">
            <div>
              <dt><AdminIcon name="calendar"/>Tarikh acara</dt>
              <dd>{{ tempoh }}</dd>
            </div>
            <div><dt><AdminIcon name="clock"/>Tutup pendaftaran</dt><dd>{{ tarikh(acara.tarikh_tutup) }}</dd></div>
            <div><dt><AdminIcon name="modules"/>Pendaftaran</dt><dd>{{ acara.jumlah_pendaftaran || 0 }}</dd></div>
            <div>
              <dt><AdminIcon name="users"/>Jumlah peserta</dt>
              <dd>{{ acara.jumlah_orang || 0 }}<template v-if="acara.had_peserta"> / {{ acara.had_peserta }}</template>
                <small v-if="penuh">Penuh</small>
              </dd>
              <progress v-if="acara.had_peserta" :value="acara.jumlah_orang || 0" :max="acara.had_peserta" aria-label="Kapasiti peserta"/>
            </div>
          </dl>

          <div class="details">
            <section>
              <h3>Tetapan penyertaan</h3>
              <dl class="fields">
                <dt>Bayaran</dt>
                <dd v-if="!acara.kaedah_bayaran || acara.kaedah_bayaran === 'PERCUMA'" class="free">Percuma</dd>
                <dd v-else>{{ acara.kaedah_bayaran === 'TOYYIBPAY_FPX' ? 'FPX ToyyibPay' : 'QR manual' }} · RM{{ Number(acara.harga_seorang).toFixed(2) }} seorang</dd>
                <dt>Yuran tahunan</dt><dd>{{ Number(acara.wajib_yuran_tahunan ?? 1) ? 'Wajib selesai' : 'Tidak diwajibkan' }}</dd>
                <dt>Saiz baju</dt><dd>{{ wajibSaiz(acara) ? 'Wajib diisi' : 'Tidak diwajibkan' }}</dd>
                <template v-if="acara.nama_urusetia"><dt>Urus setia</dt><dd>{{ acara.nama_urusetia }}</dd></template>
              </dl>
              <template v-if="acara.pakej_peserta"><h3>Pakej peserta</h3><p>{{ acara.pakej_peserta }}</p></template>
            </section>
            <section v-if="aktiviti.length || adaSukan">
              <template v-if="aktiviti.length">
                <h3>Aktiviti <span>{{ aktiviti.length }}</span></h3>
                <ol><li v-for="(item, i) in aktiviti" :key="i">{{ item }}</li></ol>
              </template>
              <template v-if="adaSukan">
                <h3>Sukan disertai <span>{{ sukan.length }}</span></h3>
                <ol><li v-for="(item, i) in sukan" :key="i">{{ item }}</li></ol>
                <p v-if="acara.benarkan_pelbagai_sukan">Boleh daftar lebih daripada satu sukan.</p>
              </template>
            </section>
          </div>
          <section class="extra" v-if="acara.kaedah_bayaran === 'QR_MANUAL'">
            <h3>Bayaran QR</h3>
            <div class="payment">
              <img v-if="acara.qr_bayaran" :src="apiBase + '/uploads/images/' + acara.qr_bayaran" alt="QR bayaran acara" width="190">
              <div>
                <p>Penerima: {{ acara.nama_penerima }}</p>
                <p v-if="acara.arahan_bayaran">{{ acara.arahan_bayaran }}</p>
                <p>Tempoh resit: {{ acara.tempoh_bayaran_jam }} jam selepas daftar</p>
                <p v-if="acara.tarikh_akhir_resit">Tarikh akhir: {{ tarikh(acara.tarikh_akhir_resit) }}</p>
              </div>
            </div>
          </section>
          <p v-if="acara.kaedah_bayaran === 'TOYYIBPAY_FPX'" class="extra">Bayaran perbankan dalam talian melalui ToyyibPay mengikut bilangan peserta. Tiada resit manual diperlukan.</p>
          <section v-if="acara.keterangan" class="extra"><h3>Keterangan</h3><p>{{ acara.keterangan }}</p></section>
        </div>
        <footer>
          <button class="danger" @click="emit('padam', acara)"><AdminIcon name="trash"/>Padam</button>
          <button @click="tindakan('edit')"><AdminIcon name="edit"/>Kemas kini</button>
          <button @click="tindakan('laporan')"><AdminIcon name="chart"/>Laporan Acara</button>
          <button v-if="hariKeluarga(acara)" class="games" @click="tindakan('aktiviti')"><AdminIcon name="flag"/>Peserta &amp; sukaneka</button>
          <button class="primary" @click="tindakan('peserta')"><AdminIcon name="users"/>Peserta &amp; bayaran</button>
        </footer>
      </div>
    </dialog>
    <dialog v-if="poster" ref="pratonton" class="poster-full" aria-label="Poster acara" @click.self="pratonton.close()">
      <button class="close" aria-label="Tutup poster" @click="pratonton.close()"><AdminIcon name="close"/></button>
      <img :src="poster" :alt="acara.nama_acara">
    </dialog>
  </Teleport>
</template>

<style scoped>
dialog {
  --green:#08734e; --line:#dde6e0; --quiet:#506159;
  margin:auto; padding:0; border:0; border-radius:12px; background:white; color:#192620;
  font:400 16px/1.5 'Segoe UI',system-ui,sans-serif; box-shadow:0 20px 72px #0c281e40;
  max-height:none; max-width:none;
}
dialog::backdrop { background:#12271f70; backdrop-filter:blur(3px) }
.event-dialog { width:min(1000px,calc(100% - 40px)); overflow:hidden }
.surface { display:flex; flex-direction:column; max-height:calc(100dvh - 48px); overflow-wrap:anywhere }
.body { overflow:auto; overscroll-behavior:contain; padding:28px 32px }
button { display:inline-flex; align-items:center; justify-content:center; cursor:pointer; border-radius:6px }
button:focus-visible { outline:2px solid var(--green); outline-offset:2px }
svg { flex:none }
.close { position:absolute; right:16px; top:14px; z-index:1; width:38px; height:38px; background:white }
.close svg { width:23px; height:23px }
.close:hover,footer button:hover { background:#edf4ef }
header,.location,.category,.stats dt,.payment { display:flex; align-items:center; gap:8px }
header { padding-right:36px; gap:28px }
.poster { position:relative; flex:none; width:30%; height:166px; background:#f0f4f1; overflow:hidden; cursor:zoom-in }
.poster img { width:100%; height:100%; object-fit:contain }
.poster svg { position:absolute; bottom:8px; right:8px; background:#11281dba; color:white; padding:5px; width:29px; height:29px; border-radius:5px }
.poster-full { background:transparent; width:94vw; height:94dvh; box-shadow:none }
.poster-full img { width:100%; height:100%; object-fit:contain }
.poster-full::backdrop { background:#081710dd }
.category { font-size:14px; color:var(--quiet); gap:12px; flex-wrap:wrap }
.status,h3 span { background:#eef2ef; color:#3e584c; padding:3px 10px; border-radius:5px; font-size:14px; font-weight:600 }
.status::before { content:''; display:inline-block; width:7px; height:7px; border-radius:50%; margin:0 7px 2px 0; background:currentColor }
.status.AKTIF,h3 span { background:#def4e7; color:#076442 }
.status.TUTUP,small { background:#fff1d2; color:#855600 }
h2 { font-size:clamp(23px,2.2vw,30px); font-weight:600; letter-spacing:-.5px; line-height:1.24; margin:10px 0 }
.location,dt { color:var(--quiet) }
.location svg,.stats svg,.free,li::marker { color:var(--green) }
.stats { display:grid; grid-template-columns:1.45fr 1fr .88fr 1fr; padding:18px 0; margin:24px 0; background:#f2f8f4; border:1px solid #dbeae0; border-radius:9px }
.stats > div { padding:0 20px }
.stats > div + div { border-left:1px solid #d6e6dc }
.stats dt { font-size:14px }
.stats dd { font-size:18px; margin-top:5px; font-weight:600 }
small { margin-left:6px; font-size:13px; padding:2px 6px; border-radius:4px }
progress { display:block; margin-top:5px; width:100%; height:6px; accent-color:var(--green) }
.details { display:grid; grid-template-columns:1fr 1fr; gap:32px }
.details section:only-child { grid-column:1/-1 }
.details section + section { padding-left:32px; border-left:1px solid var(--line) }
h3 { display:flex; align-items:center; gap:10px; font-size:19px; line-height:1.35; font-weight:600; margin-bottom:13px }
h3:not(:first-child) { margin-top:20px }
.fields { display:grid; grid-template-columns:34% 1fr; gap:10px 14px }
.fields dd { font-weight:500 }
ol { list-style:decimal; padding-left:25px }
li { padding-left:6px; margin-bottom:10px }
li::marker { font-weight:600 }
p { white-space:pre-line }
.extra { margin-top:22px; padding-top:18px; border-top:1px solid var(--line) }
.payment { gap:24px; flex-wrap:wrap }
.payment div { flex:1 1 245px }
footer { display:flex; gap:10px; background:#f7f9f8; padding:18px 28px; border-top:1px solid var(--line) }
footer button { gap:8px; padding:9px 14px; min-height:42px; font-size:15px; font-weight:500; background:white; border:1px solid #d1dcd5 }
.danger { color:#b3242b; margin-right:auto; border-color:transparent; background:transparent }
.danger:hover { background:#fcebee }
.primary { background:var(--green); color:white; border-color:#086144 }
.primary:hover { background:#095e43 }
@media(min-width:821px) and (max-height:760px) {
  .body { padding-block:20px }
  .poster { height:135px }
  .stats { margin:18px 0; padding:14px 0 }
  footer { padding-block:14px }
}
@media(max-width:960px){
  footer { padding:14px; gap:6px; justify-content:center }
  footer button { padding:7px 9px; font-size:14px; gap:5px }
  .stats { grid-template-columns:1.3fr 1fr .9fr 1fr }
  .stats > div { padding:0 12px }
  .stats dd { font-size:16px }
  .body { padding:24px }
}
@media(max-width:820px) {
  .event-dialog { width:calc(100% - 16px) }
  .surface { max-height:calc(100dvh - 16px) }
  .body { padding:20px 16px }
  .close { right:6px; top:6px }
  header { padding:0; gap:14px; align-items:flex-start }
  .poster { width:23%; height:110px }
  .category { padding-right:32px; gap:6px; font-size:13px }
  .status { padding:2px 6px; font-size:13px }
  .stats { grid-template-columns:1fr 1fr; row-gap:16px; margin:20px 0; padding:14px 0 }
  .stats > div:nth-child(3) { border:0 }
  .stats dt { gap:5px; font-size:13px }
  .details { grid-template-columns:1fr; gap:20px }
  .details section + section { padding:18px 0 0; border:0; border-top:1px solid var(--line) }
  footer { display:grid; grid-template-columns:repeat(6,1fr); padding:10px }
  footer button { grid-column:span 2; padding:6px; line-height:1.25 }
  .games,.primary { grid-row:1; grid-column:span 3 }
  .primary:nth-child(4) { grid-column:span 6 }
  .danger { margin:0 }
}
@media(max-width:550px) {
  header { flex-direction:column }
  .poster { width:100%; height:clamp(130px,21dvh,200px) }
  .close { box-shadow:0 1px 5px #10291f24 }
  .stats dt { align-items:flex-start }
  h2 { font-size:21px }
  .location { font-size:15px }
  footer button:nth-child(-n+3) svg { display:none }
}
@media(max-height:520px) {
  .surface { overflow:auto; display:block }
  .body { overflow:visible }
}
</style>
