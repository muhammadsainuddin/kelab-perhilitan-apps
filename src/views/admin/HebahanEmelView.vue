<template>
  <div class="hebahan space-y-5 pb-10">
    <div v-if="ralat" class="alert" role="alert">{{ ralat }} <button @click="muat">Cuba lagi</button></div>
    <div v-if="notis" role="status" class="notice">{{ notis }}</div>
    <p v-if="!info && !ralat" role="status">Memuatkan senarai penerima…</p>
    <template v-if="info">
      <div v-if="!info.configured" class="alert">Resend belum dikonfigurasi. Hubungi pentadbir pelayan sebelum menghantar.</div>
      <div v-if="q.sela" class="notice">{{ q.sela.sebab }}. Giliran disemak semula pada {{ waktu(q.sela.sehingga) }}.</div>
      <div class="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <form class="panel" @submit.prevent="pratonton">
          <div class="flex items-center gap-3 mb-5">
            <div class="stamp">
              <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7h5l11-4v15L8 14H3zM8 7v7m-3 0 2 7h4l-2-7M21 9v3" stroke-linejoin="round"/></svg>
            </div>
            <div><h2>Pengumuman baharu</h2><p>Daripada noreply@kelabperhilitan.my</p></div>
          </div>
          <label for="tajuk">Tajuk e-mel</label>
          <input id="tajuk" :disabled="busy" v-model="tajuk" type="text" placeholder="Contoh: Mesyuarat Agung Tahunan Kelab" maxlength="120" required>
          <label class="mt-4" for="mesej">Isi pengumuman</label>
          <textarea id="mesej" :disabled="busy" v-model="mesej" rows="8" maxlength="5000" required
            placeholder="Tulis maklumat penting seperti tarikh, lokasi dan tindakan yang perlu diambil."></textarea>
          <div class="flex justify-between gap-3 mt-1 mb-5">
            <p>Salam pembuka dan tandatangan urus setia disertakan.</p><p class="shrink-0">{{ mesej.length }}/5000</p>
          </div>
          <div class="flex flex-wrap justify-end gap-2">
            <button type="button" :disabled="busy || !sah || !info.configured" @click="hantar(true)">Hantar ujian kepada saya</button>
            <button class="utama" :disabled="busy || !sah">Pratonton dan semak</button>
          </div>
        </form>
        <aside class="space-y-4">
          <section class="panel audience">
            <h2>Semua ahli aktif</h2>
            <div class="count">{{ fmt(a.layak) }} <span>alamat unik</span></div>
            <p>Setiap penerima mendapat e-mel berasingan.</p>
            <dl class="mt-4">
              <div><dt>Rekod aktif</dt><dd>{{ fmt(a.jumlah) }}</dd></div>
              <div><dt>Tiada alamat e-mel</dt><dd>{{ fmt(a.kosong) }}</dd></div>
              <div><dt>Format tidak sah</dt><dd>{{ a.tidakSah }}</dd></div>
              <div><dt>Alamat pendua</dt><dd>{{ a.pendua }}</dd></div>
            </dl>
            <details v-if="a.domain?.length" class="mt-3 text-[13px]">
              <summary class="cursor-pointer font-semibold text-emerald-800">Semak domain penerima ({{ a.domain.length }})</summary>
              <dl class="my-2">
                <div v-for="[domain,n] in a.domain" :key="domain"><dt class="break-all">{{ domain }}</dt><dd>{{ n }}</dd></div>
              </dl>
              <p>Betulkan alamat yang tersalah taip di <router-link class="underline" to="/admin/ahli">Rekod Ahli</router-link> sebelum menjadualkan hebahan.</p>
            </details>
          </section>
          <section class="panel">
            <h2>Had hebahan harian</h2>
            <div class="flex items-baseline justify-between mt-3"><strong>{{ q.harian }} / {{ q.had }} digunakan</strong><p>Baki {{ q.baki }}</p></div>
            <progress :value="q.harian" :max="q.had" aria-label="Had harian"></progress>
            <p>Giliran bersambung automatik setiap hari pada 8 pagi waktu Malaysia. Ujian turut dikira.</p>
            <p class="mt-2">Resend Free berkongsi kuota 100 sehari dan 3,000 sebulan dengan e-mel sistem. Baki sebenar akaun mungkin lebih rendah.</p>
          </section>
        </aside>
      </div>
      <section class="panel">
        <div class="flex justify-between items-center gap-3">
          <h2>Sejarah penghantaran</h2>
          <button :disabled="busy" @click="muat">Muat semula</button>
        </div>
        <div v-if="!info.rekod.length" class="empty">
          <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.3" fill="none"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>
          <strong>Belum ada hebahan</strong>
          <p>Kemajuan setiap kumpulan akan dipaparkan di sini.</p>
        </div>
        <template v-else>
          <p class="my-3">“Diterima” bermaksud Resend menerima permintaan penghantaran. Pengesahan peti masuk boleh disemak di Resend.</p>
          <article v-for="r in info.rekod" :key="r.id" class="job">
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="tag" :class="r.status">{{ status[r.status] }}</span>
                <span v-if="r.ujian" class="tag">Ujian</span>
                <span class="muted">{{ waktu(r.dicipta) }}</span>
              </div>
              <h3>{{ r.tajuk }}</h3>
              <p>{{ r.diterima }} daripada {{ r.jumlah }} diterima · {{ r.gagal }} gagal · {{ r.langkau }} dilangkau · {{ r.semak }} perlu disemak</p>
              <progress :max="r.jumlah" :value="r.diterima + r.gagal + r.langkau + r.semak" :aria-label="r.tajuk"></progress>
              <p v-if="r.catatan" role="alert">{{ r.catatan }}</p>
              <p v-else-if="r.status==='AKTIF' && !q.baki">Menunggu kuota seterusnya.</p>
            </div>
            <div class="flex gap-2" v-if="['AKTIF','JEDA'].includes(r.status)">
              <button :disabled="busy" @click="ubah(r, r.status==='JEDA' ? 'AKTIF':'JEDA')">{{ r.status==='JEDA' ? 'Sambung':'Jeda' }}</button>
              <button class="danger" :disabled="busy" @click="ubah(r,'BATAL')">Batalkan</button>
            </div>
          </article>
        </template>
      </section>
      <dialog ref="dialog" aria-labelledby="semak" @cancel="busy && $event.preventDefault()">
        <div class="p-5">
          <h2 id="semak">Semak sebelum menghantar</h2>
          <p class="mt-1">{{ a.layak }} alamat unik · Sekurang-kurangnya {{ Math.ceil(a.layak/q.had) }} hari pada had {{ q.had }} sehari.</p>
          <p v-if="kumpulan">Anggaran penerima mengikut hari jika kuota penuh tersedia — {{ kumpulan }}.</p>
          <p>E-mel yang sudah dihantar tidak boleh ditarik balik.</p>
        </div>
        <iframe sandbox="" :srcdoc="html" title="Pratonton e-mel"></iframe>
        <div class="flex flex-wrap gap-2 justify-end p-4">
          <button :disabled="busy" @click="dialog.close()">Kembali</button>
          <button class="utama" :disabled="busy || !info.configured || !a.layak" @click="hantar(false)">Jadualkan untuk {{ a.layak }} penerima</button>
        </div>
      </dialog>
    </template>
  </div>
</template>

<script setup>
import { useAdminConfirm } from '../../composables/useAdminConfirm';
const confirmAdmin = useAdminConfirm();
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import api from '../../services/api';

const url = '/admin/hebahan';
const info = ref(null), tajuk = ref(''), mesej = ref(''), html = ref(''), dialog = ref(null);
const busy = ref(false), ralat = ref(''), notis = ref('');
const a = computed(() => info.value?.ringkasan);
const q = computed(() => info.value?.kuota);
const kumpulan = computed(() => {
  const n = Math.ceil(a.value.layak / q.value.had);
  if (n < 2 || n > 7) return '';
  return Array.from({ length:n }, (_, i) => Math.min(q.value.had, a.value.layak - i*q.value.had)).join(' + ');
});
const sah = computed(() => tajuk.value.trim() && mesej.value.trim());
const status = { AKTIF: 'Dalam giliran', JEDA: 'Dijeda', SELESAI: 'Selesai', BATAL: 'Dibatalkan' };
const fmt = n => Number(n).toLocaleString('ms-MY');
const waktu = t => new Date(t.replace(' ', 'T') + 'Z').toLocaleString('ms-MY', {
  timeZone: 'Asia/Kuala_Lumpur', dateStyle: 'medium', timeStyle: 'short',
});
const borang = () => ({ tajuk: tajuk.value, mesej: mesej.value });
let timer, permintaan, ujianId, versi, seq = 0;
watch([tajuk, mesej], () => { permintaan = ujianId = null; notis.value = ''; });
function gagal(err) {
  ralat.value = err.response?.data?.message || 'Sambungan terganggu. Semak sejarah sebelum mencuba lagi.';
}
async function muat() {
  const current = ++seq;
  try {
    const { data } = await api.get(url);
    if (current === seq) { info.value = data; ralat.value = ''; }
  } catch (err) { if (current === seq) gagal(err); }
}
async function pratonton() {
  if (busy.value || !sah.value) return;
  busy.value = true;
  try {
    const { data } = await api.post(url + '/pratonton', borang());
    permintaan ||= data.permintaan;
    versi = a.value.versi;
    html.value = data.html;
    dialog.value.showModal();
  } catch (err) { gagal(err); }
  finally { busy.value = false; }
}
async function hantar(ujian) {
  if (busy.value || !sah.value) return;
  busy.value = true;
  notis.value = '';
  try {
    if (ujian && !ujianId) ujianId = (await api.post(url + '/pratonton', borang())).data.permintaan;
    const { data } = await api.post(url, {
      ...borang(), ujian, sahkan: !ujian, versi, permintaan: ujian ? ujianId : permintaan,
    });
    if (ujian) ujianId = null;
    else { tajuk.value = ''; mesej.value = ''; }
    await muat();
    notis.value = ujian ? 'E-mel ujian dijadualkan ke alamat profil anda.' : `Hebahan dijadualkan untuk ${data.jumlah} penerima.`;
  } catch (err) { await muat(); gagal(err); }
  finally { dialog.value?.close(); busy.value = false; }
}
async function ubah(r, status) {
  if (status === 'BATAL' && !await confirmAdmin(`Batalkan baki penghantaran “${r.tajuk}”? E-mel yang sedang diproses mungkin masih dihantar.`)) return;
  busy.value = true;
  try { await api.patch(url + '/' + r.id, { status }); await muat(); }
  catch (err) { gagal(err); }
  finally { busy.value = false; }
}
onMounted(() => {
  muat();
  timer = setInterval(() => {
    if (q.value?.sela && Date.parse(q.value.sela.sehingga.replace(' ', 'T') + 'Z') > Date.now()) return;
    if (!document.hidden && !busy.value && !dialog.value?.open && info.value?.rekod.some(r => r.status==='AKTIF')) muat();
  }, 12000);
});
onBeforeUnmount(() => clearInterval(timer));
</script>

<style scoped>
.hebahan {color:#173b30;font-size:14px}
.panel,dialog {background:white;border:1px solid var(--line);border-radius:8px;box-shadow:0 1px 2px #13291c09}
.panel {padding:clamp(16px,2vw,25px);min-width:0}
h2 {font-size:18px;font-weight:600;letter-spacing:-.3px}
p,.muted {font-size:13px;line-height:1.55;color:#50685e;overflow-wrap:anywhere}
.stamp {display:grid;place-items:center;width:40px;height:40px;flex-shrink:0;border-radius:7px;color:var(--accent);background:#e8f5ed}
label {display:block;font-weight:600;margin-bottom:6px}
input,textarea {display:block;width:100%;background:white;color:#132d24;border:1px solid #cbdcd4;border-bottom-color:#789587;padding:10px 12px;line-height:1.55}
textarea {resize:vertical;min-height:145px}
input:focus,textarea:focus {outline:0}
button {background:white;border:1px solid #cddbd5;box-shadow:0 1px 2px #122d2410;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer}
button:hover {background:#f2f9f5}
button.utama {background:#087555;color:white;border-color:#076849}
button.utama:hover {background:#086748}
button:disabled {opacity:.52;cursor:not-allowed}
.danger {color:#9d3434}
@media (max-width: 480px) {
  form button, dialog button {width:100%}
  iframe {height:42dvh}
}
.count {font-size:32px;font-weight:600;color:#096949}
.count span {font-size:14px}
dl div,.job {display:flex;justify-content:space-between;gap:12px;border-top:1px solid #dfebe5;padding:6px 0;font-size:13px}
dd {font-weight:600}
progress {display:block;width:100%;height:6px;accent-color:#11835d;border-radius:8px;overflow:hidden;margin:9px 0 12px}
progress::-webkit-progress-bar {background:#e4ede8}
progress::-webkit-progress-value {background:#11835d}
.empty {text-align:center;color:#4e7564;margin:24px 0 8px}
.empty svg {margin:0 auto 10px}
.job {padding:17px 0;align-items:center;flex-wrap:wrap}
.job>div:first-child {flex:1 1 300px}
.job progress {margin-bottom:0}
h3 {font-size:15px;font-weight:600;margin:7px 0 3px;overflow-wrap:anywhere}
.tag {background:#edf2f1;border-radius:5px;padding:2px 8px;font-size:12px}
.AKTIF,.SELESAI,.notice {background:#dcf5e8;color:#0b5d42}
.JEDA {background:#fff3d6;color:#805413}
.alert,.notice {padding:13px 16px;border-radius:8px}
.alert {background:#ffeded;color:#98322b}
dialog {width:min(900px,96vw);font-size:15px;max-height:94dvh;margin:auto;color:inherit;background:white;box-shadow:0 16px 72px #13332526}
dialog::backdrop {background:#09291f55;backdrop-filter:blur(5px)}
iframe {width:100%;height:55dvh;border:0}
</style>
