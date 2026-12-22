<template>
  <Teleport to="body">
    <div v-if="show" :class="{ 'admin-pane': admin }" class="fixed inset-0 z-[100010] bg-slate-50 flex flex-col" role="dialog" aria-modal="true" aria-labelledby="aktiviti-panel-tajuk">
      <header v-if="admin" class="family-header">
        <div>
          <p>Hari Keluarga <AdminIcon name="right"/> {{ tab === 'laporan' ? 'Laporan Acara' : 'Pengurusan peserta' }}</p>
          <h2 id="aktiviti-panel-tajuk">{{ acara?.nama_acara }}</h2>
        </div>
        <div v-if="data" class="lock-controls">
          <div>
            <strong>{{ kunciSemua ? 'Pendaftaran baharu dikunci' : 'Kemas kini ahli' }}</strong>
            <small>{{ bilKunci }} daripada {{ data.pendaftaran.length }} pendaftaran dikunci</small>
          </div>
          <button type="button" :class="{ confirm:!kunciSemua }" :disabled="busy || daftarBusy" @click="ubahKunci(!kunciSemua)">
            <AdminIcon :name="kunciSemua ? 'unlock' : 'lock'"/>{{ kunciSemua ? 'Buka semua' : 'Sahkan & kunci semua' }}
          </button>
        </div>
        <div class="family-actions">
          <button type="button" @click="run(muat)" :disabled="loading || busy || daftarBusy" aria-label="Muat semula" title="Muat semula">
            <AdminIcon name="refresh"/><span>Muat semula</span>
          </button>
          <button type="button" @click="emit('tutup')" :disabled="busy || daftarBusy" aria-label="Tutup aktiviti" title="Tutup">
            <AdminIcon name="close"/>
          </button>
        </div>
      </header>
      <header v-else class="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex justify-between items-start gap-3 shrink-0">
        <div>
          <p class="text-xs font-bold text-emerald-700">Pendaftaran &amp; aktiviti saya</p>
          <h2 id="aktiviti-panel-tajuk" class="dialog-title text-lg font-black text-slate-900">{{ acara?.nama_acara }}</h2>
          <p class="text-xs text-slate-500 mt-1">Pendaftaran acara merangkumi kehadiran keluarga. Penyertaan permainan adalah pilihan.</p>
        </div>
        <button type="button" @click="emit('tutup')" :disabled="busy" class="secondary shrink-0" aria-label="Tutup aktiviti">Tutup</button>
      </header>
      <main class="overflow-y-auto flex-1" :class="admin ? 'family-main' : 'p-4 sm:p-6'">
        <div :class="admin ? ['family-view', { 'family-index': ['peserta','aktiviti'].includes(tab) }] : 'max-w-5xl mx-auto space-y-5'">
        <p v-if="error" role="alert" class="notice bg-rose-50 text-rose-800 border border-rose-200">{{ error }}</p>
        <p v-if="message" role="status" class="notice bg-emerald-50 text-emerald-800">{{ message }}</p>
        <p v-if="loading" class="text-sm text-slate-500">Memuatkan pendaftaran dan aktiviti…</p>
        <template v-else-if="data">
          <template v-if="admin">
            <div v-if="tab !== 'laporan'" class="family-counts">
              <div>
                <AdminIcon name="users"/><div>Peserta acara<small>{{ data.pendaftaran.length }} pendaftaran aktif</small></div>
                <strong>{{ jumlahOrang }}</strong>
              </div>
              <div>
                <AdminIcon name="check"/><div>Peserta aktiviti<small>Individu berbeza</small></div>
                <strong>{{ jumlahPesertaPermainan }}</strong>
              </div>
              <div>
                <AdminIcon name="flag"/><div>Penyertaan aktiviti<small>Semua aktiviti</small></div>
                <strong>{{ jumlahPenyertaan }}</strong>
              </div>
            </div>
            <nav class="family-tabs" aria-label="Paparan peserta acara">
              <button v-for="item in tabs" :key="item.id" type="button"
                @click="fokusDaftar = null; tab = item.id" :disabled="busy || daftarBusy" :aria-pressed="tab === item.id">
                <AdminIcon :name="item.icon"/>{{ item.label }}
              </button>
              <button type="button" class="register" @click="tab = 'daftar'" :disabled="busy || daftarBusy" :aria-pressed="tab === 'daftar'">
                <AdminIcon name="add"/>Daftar peserta
              </button>
            </nav>
            <DaftarPesertaAdmin v-if="tab === 'daftar'" :acara="acara" :syncing="busy" @sibuk="daftarBusy = $event" @disimpan="pesertaDidaftar" @urus="urusPesertaBaru" @laporan="tab = 'laporan'" />
            <LaporanPesertaAcara v-if="tab === 'laporan'" :data="data" :acara="acara" @saiz-disimpan="run(muat); emit('berubah')" @sibuk="daftarBusy = $event" @urus="id => urusPendaftaran(data.pendaftaran.find(p => Number(p.id) === Number(id)))" />
            <JadualKeluarga v-show="tab === 'peserta'" :pendaftaran="data.pendaftaran" :aktiviti="data.aktiviti"
              :busy="busy" @urus="urusPendaftaran" @sunting="suntingPeserta" @kunci="p => ubahKunci(!Number(p.kunci_penyertaan),p)" />
            <JadualAktiviti v-if="tab === 'aktiviti'" :data="data" :busy="busy"
              :daftar="fokusDaftar" @semua="fokusDaftar = null" @sunting="suntingPeserta" />
          </template>

          <section v-if="!admin && currentRegistration" class="card space-y-4">
            <p v-if="dikunci" class="notice bg-amber-50 text-amber-900" role="status">
              Penyertaan dikunci oleh admin. Hubungi urus setia jika perlu mengubah maklumat peserta atau aktiviti.
            </p>
            <div><h3 class="font-black text-slate-900">Pendaftaran acara saya</h3><p class="text-xs text-slate-500">Pendaftaran #{{ currentRegistration.id }} · {{ statusPendaftaranAcara(currentRegistration.status_bayaran) }}</p></div>
            <p v-if="!sah(currentRegistration)" class="text-xs text-amber-800">Pendaftaran acara telah direkodkan. Bayaran belum disahkan. Kembali ke Pendaftaran Saya untuk melengkapkan atau menyemak bayaran.</p>
            <ul v-if="roster.length" class="space-y-3">
              <li v-for="p in roster" :key="p.id" class="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <div class="min-w-0 flex-1 break-words">
                  <p class="text-sm font-bold text-slate-800">{{ p.nama }}</p>
                  <p class="text-sm text-slate-600">{{ p.hubungan }} · {{ p.umur == null ? 'Umur belum diisi' : p.umur + ' tahun' }} · {{ p.saiz_baju || 'Saiz belum diisi' }}</p>
                  <p class="text-xs text-emerald-800">{{ permainanOrang(currentRegistration.id,p.id).join(' · ') || 'Belum menyertai aktiviti' }}</p>
                </div>
                <button v-if="!dikunci" :disabled="busy" type="button" class="secondary shrink-0" :aria-label="'Kemas kini ' + p.nama" @click="suntingPeserta(p,currentRegistration)">Kemas kini</button>
              </li>
            </ul>
            <p v-else class="text-sm text-amber-800">Pendaftaran lama ini belum mempunyai butiran individu untuk menyertai permainan.</p>
          </section>
          <p v-else-if="!admin" class="card text-sm text-slate-600">Daftar acara dahulu untuk memilih ahli keluarga yang menyertai permainan.</p>

          <section v-if="admin && tab === 'tetapan'" class="card space-y-4">
            <div class="flex items-center justify-between gap-3"><h3 class="font-black text-slate-900">{{ form.id ? 'Kemaskini aktiviti' : 'Tambah aktiviti dalam acara' }}</h3><button v-if="form.id" type="button" @click="resetForm" class="text-sm text-slate-500">Batal sunting</button></div>
            <form @submit.prevent="simpanAktiviti" class="space-y-3">
              <div class="grid sm:grid-cols-2 gap-3"><label class="text-sm font-semibold">Nama aktiviti *<input v-model="form.nama" required maxlength="150" class="field mt-1" placeholder="Contoh: Sukaneka atau Makan malam"></label><label class="text-sm font-semibold">Jenis<select v-model="form.jenis" class="field mt-1"><option value="INDIVIDU">Individu (termasuk makan malam)</option><option value="PASUKAN">Pasukan</option><option value="ATUR_CARA">Atur cara (tanpa pendaftaran)</option></select></label></div>
              <label v-if="adaSub" class="block text-sm font-semibold">Permainan sukaneka
                <textarea v-model="senaraiSub" class="field mt-1" rows="4" placeholder="Satu permainan setiap baris"></textarea>
                <span class="text-xs font-normal">Satu nama setiap baris. Kosongkan untuk sukaneka tanpa subpermainan.</span>
              </label>
              <div v-if="form.jenis !== 'ATUR_CARA'" class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label class="text-sm font-semibold">Umur minimum<input v-model="form.umur_min" type="number" min="0" max="120" required class="field mt-1"></label><label class="text-sm font-semibold">Umur maksimum<input v-model="form.umur_max" type="number" :min="form.umur_min" max="120" required class="field mt-1"></label><label class="text-sm font-semibold">Kuota orang<input v-model="form.kuota" type="number" min="1" max="10000" required class="field mt-1"></label><label v-if="form.jenis === 'PASUKAN'" class="text-sm font-semibold">Maksimum sepasukan<input v-model="form.saiz_pasukan" type="number" min="2" max="100" required class="field mt-1"></label>
              </div>
              <div class="grid sm:grid-cols-2 gap-3"><label class="text-sm font-semibold">Tarikh & masa<input v-model="form.masa" type="datetime-local" class="field mt-1"></label><label class="text-sm font-semibold">Lokasi<input v-model="form.lokasi" maxlength="200" class="field mt-1" placeholder="Contoh: Padang utama"></label></div>
              <label class="block text-sm font-semibold">Catatan / syarat<textarea v-model="form.catatan" maxlength="2000" rows="2" class="field mt-1"></textarea></label><label class="block text-sm font-semibold">Pendaftaran<select v-model="form.status" class="field mt-1"><option value="BUKA">Buka</option><option value="TUTUP">Tutup</option></select></label>
              <button :disabled="busy" class="primary">{{ busy ? 'Menyimpan…' : form.id ? 'Simpan perubahan' : 'Tambah aktiviti' }}</button>
            </form>
          </section>

          <section v-if="!admin || tab === 'tetapan'" class="space-y-4">
            <div class="flex flex-wrap items-center gap-2"><h3 class="font-black text-slate-900 mr-auto">Sukaneka & aktiviti ({{ data.aktiviti.length }})</h3><button v-if="!admin" type="button" @click="run(muat)" :disabled="busy" class="secondary">Muat semula</button></div>
            <label v-if="data.aktiviti.length" class="block text-sm font-semibold">Cari permainan / aktiviti<input v-model="carianAktiviti" type="search" class="field mt-1" placeholder="Contoh: Tarik tali"></label>
            <p v-if="!aktivitiDitapis.length" class="card text-sm text-slate-500">{{ data.aktiviti.length ? 'Tiada aktiviti sepadan dengan carian.' : 'Belum ada aktiviti terperinci. Urusetia akan mengumumkan aktiviti di sini.' }}</p>
            <article v-for="a in aktivitiDitapis" :key="a.id" class="card space-y-4">
              <div class="flex flex-wrap justify-between items-start gap-3"><div><p class="text-xs font-bold text-emerald-700">{{ jenisLabel(a.jenis) }} · {{ a.status === 'BUKA' ? 'Buka' : 'Tutup' }}</p><h4 class="text-lg font-black text-slate-900">{{ a.nama }}</h4></div><div v-if="admin" class="flex gap-2"><button type="button" @click="edit(a)" :disabled="busy" class="secondary">Sunting</button><button type="button" @click="padam(a)" :disabled="busy" class="text-xs font-bold text-rose-700">Padam</button></div></div>
              <div class="text-sm text-slate-600 space-y-1"><p v-if="a.masa">{{ formatMasa(a.masa) }}<span v-if="a.lokasi"> · {{ a.lokasi }}</span></p><p v-else-if="a.lokasi">{{ a.lokasi }}</p><template v-if="a.jenis !== 'ATUR_CARA'"><p>Umur {{ a.umur_min }}–{{ a.umur_max }} tahun · {{ a.jumlah }}/{{ a.kuota }} peserta</p><p v-if="a.jenis === 'PASUKAN'">Maksimum {{ a.saiz_pasukan }} orang setiap pasukan.</p></template><p v-if="a.catatan" class="whitespace-pre-line">{{ a.catatan }}</p></div>
              <div v-if="!admin && entriesSaya(a).length" class="notice bg-emerald-50 text-emerald-900 space-y-1">
                <p class="font-bold">Sudah berdaftar</p>
                <p v-for="entry in entriesSaya(a)" :key="entry.id">{{ namaPeserta(entry) }}<span v-if="entry.pasukan"> · Pasukan {{ entry.pasukan }}</span><span v-if="entry.sub_sukaneka?.length"> · {{ entry.sub_sukaneka.join(', ') }}</span></p>
              </div>
              <p v-else-if="!admin && a.jenis !== 'ATUR_CARA' && currentRegistration" class="text-xs text-slate-500">Anda dan keluarga belum menyertai permainan ini.</p>
              <p v-if="admin && a.sub_sukaneka?.length" class="text-sm text-emerald-800">{{ a.sub_sukaneka.join(' · ') }}</p>
              <div v-if="a.keputusan.length" class="notice bg-amber-50 text-amber-900 space-y-1"><h5 class="font-bold">Keputusan</h5><p v-for="(k,i) in a.keputusan" :key="i">Tempat {{ k.kedudukan }}: {{ k.nama }}</p></div>
              <template v-if="!admin && !dikunci && a.jenis !== 'ATUR_CARA' && roster.length && selections[a.id]">
                <p v-if="locked(a)" class="text-xs text-amber-800">{{ a.keputusan.length ? 'Penyertaan dikunci selepas keputusan direkodkan.' : 'Pendaftaran permainan telah ditutup.' }}</p>
                <button v-else-if="editingActivityId !== a.id" type="button" @click="editingActivityId = a.id" :disabled="busy" class="primary">{{ entriesSaya(a).length ? 'Ubah penyertaan' : 'Daftar permainan ini' }}</button>
                <form v-if="editingActivityId === a.id && !locked(a)" @submit.prevent="sertai(a)" class="border-t border-slate-100 pt-3 space-y-3">
                  <h5 class="font-bold text-sm">Pilih peserta daripada keluarga anda</h5>
                  <p v-if="roster.some(p => p.umur == null)" class="text-xs text-amber-800">Lengkapkan umur peserta di bahagian keluarga sebelum memilih permainan.</p>
                  <label v-for="p in roster" :key="p.id" class="flex items-start gap-3 rounded-xl border border-slate-100 p-3 text-sm"><input v-model="selections[a.id].ids" :value="p.id" type="checkbox" :disabled="busy || (!layak(a,p) && !selections[a.id].ids.includes(p.id))" class="mt-1 h-4 w-4"><span>{{ p.nama }}<span class="block text-xs text-slate-500">{{ p.umur == null ? 'Umur belum diisi' : `${p.umur} tahun` }}{{ p.umur != null && !layak(a,p) ? ' · Tidak memenuhi syarat umur' : '' }}</span></span></label>
                  <template v-if="a.jenis === 'PASUKAN'"><label class="block text-sm font-semibold">Nama pasukan<input v-model="selections[a.id].pasukan" :list="`pasukan-${a.id}`" :required="selections[a.id].ids.length > 0" :disabled="busy" maxlength="100" class="field mt-1" placeholder="Pilih pasukan atau masukkan nama baharu"><datalist :id="`pasukan-${a.id}`"><option v-for="team in a.pasukan" :key="team.nama" :value="team.nama">{{ team.jumlah }}/{{ a.saiz_pasukan }} orang</option></datalist></label><p v-if="a.pasukan.length" class="text-xs text-slate-500">Pasukan: {{ a.pasukan.map(t => `${t.nama} (${t.jumlah}/${a.saiz_pasukan})`).join(' · ') }}</p></template>
                  <div class="flex flex-wrap gap-2"><button :disabled="busy || !selections[a.id].ids.length" class="primary">{{ busy ? 'Menyimpan…' : 'Sahkan penyertaan' }}</button><button type="button" @click="batalSunting" :disabled="busy" class="secondary">Batal perubahan</button><button v-if="entriesSaya(a).length" type="button" @click="batalPenyertaan(a)" :disabled="busy" class="text-sm font-bold text-rose-700 px-3 py-2">Batalkan penyertaan permainan</button></div>
                  <p class="text-xs text-slate-500">Perubahan hanya disimpan selepas anda menekan Sahkan penyertaan.</p>
                </form>
              </template>
              <details v-if="admin && a.penyertaan.length && (a.keputusan.length || !makanMalam(a))" class="border-t border-slate-100 pt-3 space-y-2">
                <summary class="cursor-pointer text-sm font-semibold">Urus keputusan ({{ a.penyertaan.length }} peserta)</summary>
                <div v-for="entry in a.penyertaan" :key="entry.id" class="flex flex-wrap justify-between items-center gap-2 rounded-xl bg-slate-50 p-3"><div class="text-sm"><p class="font-bold">{{ namaPeserta(entry) }}</p><p class="text-xs text-slate-500">{{ orangEntry(entry)?.hubungan }}<span v-if="orangEntry(entry)?.umur != null"> · {{ orangEntry(entry).umur }} tahun</span><span v-if="entry.pasukan"> · Pasukan {{ entry.pasukan }}</span></p><p class="text-xs text-slate-500">Didaftarkan oleh: {{ namaPendaftaran(entry.penyertaan_id) }} · #{{ entry.penyertaan_id }}</p><p class="text-xs" :class="sah(pendaftaranEntry(entry)) ? 'text-emerald-800' : 'text-amber-800'">{{ statusPendaftaranAcara(pendaftaranEntry(entry)?.status_bayaran) }}</p></div><label class="text-xs">Kedudukan<select :value="entry.kedudukan ?? ''" @change="keputusan(a, entry, $event.target.value)" :disabled="busy" class="field mt-1" :aria-label="`Kedudukan ${namaPeserta(entry)}`"><option value="">Belum ditetapkan</option><option v-for="n in [1,2,3]" :key="n" :value="n">Tempat {{ n }}</option></select></label></div>
                <p v-if="a.jenis === 'PASUKAN'" class="text-xs text-slate-500">Kedudukan dikenakan kepada semua ahli dalam pasukan yang sama.</p>
              </details>
            </article>
          </section>
        </template>
        </div></main>
        <SuntingAktivitiPeserta v-if="data" ref="popup" :admin="admin" :acara="acara" :aktiviti="data.aktiviti" @disimpan="selepasSimpan"/>
    </div>
  </Teleport>
</template>

<script setup>
import { useAdminConfirm } from '../../composables/useAdminConfirm';
const confirmAdmin = useAdminConfirm();
import { ref, computed, watch, nextTick } from 'vue';
import api from '../../services/api';
import AdminIcon from '../../views/admin/AdminIcon.vue';
import JadualKeluarga from './JadualKeluarga.vue';
import JadualAktiviti from './JadualAktiviti.vue';
import SuntingAktivitiPeserta from './SuntingAktivitiPeserta.vue';
import LaporanPesertaAcara from './LaporanPesertaAcara.vue';
import DaftarPesertaAdmin from './DaftarPesertaAdmin.vue';
import { statusPendaftaranAcara } from '../../utils/acaraBayaran';
const props = defineProps({ show: Boolean, acara: Object, admin: Boolean, tabAwal: { type:String, default:'laporan' } });
const emit = defineEmits(['tutup','berubah']);
const daftarBusy = ref(false);
const data = ref(null), loading = ref(false), busy = ref(false), error = ref(''), message = ref('');
const registrationId = ref(null), selections = ref({});
const popup = ref(null);
const suntingPeserta = (orang, daftar) => popup.value.buka(orang, daftar);
const tab = ref('laporan'), carianAktiviti = ref('');
const editingActivityId = ref(null);
const tabs = [
  { id:'peserta', label:'Keluarga & pendaftaran', icon:'users' },
  { id:'aktiviti', label:'Peserta sukaneka & aktiviti', icon:'flag' },
  { id:'laporan', label:'Laporan Acara', icon:'chart' },
  { id:'tetapan', label:'Tambah / tetapan aktiviti', icon:'settings' },
];
const defaults = () => ({ nama: '', jenis: 'INDIVIDU', umur_min: 0, umur_max: 120, kuota: 100, saiz_pasukan: 8, masa: '', lokasi: '', catatan: '', status: 'BUKA' });
const form = ref(defaults());
const fokusDaftar = ref(null);
const presetSub = 'Lari dalam guni\nBawa bola pingpong\nTiup tepung';
const senaraiSub = ref(presetSub);
const adaSub = computed(() => form.value.jenis !== 'ATUR_CARA' && /\bsukan\s*eka\b/i.test(form.value.nama));
const base = computed(() => `/acara/${props.admin ? 'admin/' : ''}${props.acara?.id}/aktiviti`);
const currentRegistration = computed(() => data.value?.pendaftaran.find(p => Number(p.id) === Number(registrationId.value)));
const dikunci = computed(() => !!Number(currentRegistration.value?.kunci_penyertaan));
const kunciSemua = computed(() => !!Number(data.value?.acara?.kunci_penyertaan));
const bilKunci = computed(() => data.value?.pendaftaran.filter(p => Number(p.kunci_penyertaan)).length || 0);
const roster = computed(() => currentRegistration.value?.peserta || []);
const jumlahOrang = computed(() => (data.value?.pendaftaran || []).reduce((sum,p) => sum + Number(p.bilangan_orang),0));
const jumlahPenyertaan = computed(() => (data.value?.aktiviti || []).reduce((sum,a) => sum + a.penyertaan.length,0));
const jumlahPesertaPermainan = computed(() => new Set((data.value?.aktiviti || []).flatMap(a => a.penyertaan.map(e => `${e.penyertaan_id}:${e.peserta_id}`))).size);
const permainanOrang = (registration,person) => (data.value?.aktiviti || []).flatMap(a => a.penyertaan.filter(e => Number(e.penyertaan_id) === Number(registration) && e.peserta_id === person).map(e => a.nama + (e.pasukan ? ` (${e.pasukan})` : '')));
const aktivitiDitapis = computed(() => (data.value?.aktiviti || []).filter(a => a.nama.toLocaleLowerCase().includes(carianAktiviti.value.trim().toLocaleLowerCase())));
const entriesSaya = a => a.penyertaan.filter(e => Number(e.penyertaan_id) === Number(registrationId.value));
const sync = () => {
  selections.value = Object.fromEntries((data.value?.aktiviti || []).map(a => { const mine = entriesSaya(a); return [a.id, { ids: mine.map(e => e.peserta_id), pasukan: mine[0]?.pasukan || '' }]; }));
};
const muat = async () => {
  const url = base.value; const response = await api.get(url);
  if (!props.show || url !== base.value) return;
  data.value = response.data.data;
  if (!data.value.pendaftaran.some(p => Number(p.id) === Number(registrationId.value))) registrationId.value = data.value.pendaftaran[0]?.id ?? null;
  sync();
};
watch(registrationId, () => { sync(); editingActivityId.value = null; });
watch(() => [props.show, props.acara?.id], async ([show]) => {
  if (!show) return;
  data.value = null; error.value = ''; message.value = ''; loading.value = true; form.value = defaults(); registrationId.value = null;
  fokusDaftar.value = null; senaraiSub.value = presetSub;
  tab.value = props.tabAwal; daftarBusy.value = false; carianAktiviti.value = ''; editingActivityId.value = null;
  try { await muat(); } catch (e) { error.value = e.response?.data?.message || 'Gagal memuatkan aktiviti.'; } finally { loading.value = false; }
}, { immediate: true });
const run = async action => { if (busy.value) return; busy.value = true; error.value = ''; message.value = ''; try { await action(); } catch (e) { error.value = e.response?.data?.message || 'Permintaan gagal. Sila cuba semula.'; } finally { busy.value = false; } };
const scrollTop = async () => { await nextTick(); document.getElementById('aktiviti-panel-tajuk')?.closest('[role="dialog"]')?.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' }); };
const urusPendaftaran = p => { if (p) { fokusDaftar.value = p.id; tab.value = 'aktiviti'; scrollTop(); } };
async function ubahKunci(kunci, p = null) {
  if (busy.value || daftarBusy.value) return;
  const skop = p ? `pendaftaran #${p.id} (${p.nama})` : `semua pendaftaran bagi ${props.acara.nama_acara}`;
  const label = kunci ? 'Sahkan & kunci' : p ? 'Benarkan ubah' : 'Buka semua';
  const kesan = kunci
    ? 'Ahli tidak boleh mengubah saiz baju, umur, nama, hubungan atau aktiviti, dan tidak boleh membatalkan penyertaan.'
    : 'Ahli boleh mengubah maklumat peserta termasuk saiz baju dan penyertaan sehingga dikunci semula.';
  const tambahan = p ? ' Perubahan ini hanya terpakai kepada keluarga tersebut.' : kunci
    ? ' Pendaftaran baharu oleh ahli juga ditutup. Semua keluarga akan dikunci walaupun senarai ditapis.'
    : ' Pendaftaran baharu tertakluk pada tarikh dan syarat acara. Untuk satu keluarga sahaja, pilih Batal dan gunakan Benarkan ubah dalam Keluarga & pendaftaran.';
  const soalan = kunci ? `Sahkan dan kunci ${skop}?` : `Benarkan ahli mengubah ${skop}?`;
  if (!await confirmAdmin(`${soalan} ${kesan}${tambahan}`,label)) return;
  await run(async () => {
    const url = `/acara/admin/${props.acara.id}${p ? `/pendaftaran/${p.id}` : ''}/kunci-penyertaan`;
    await api.put(url,{ kunci });
    emit('berubah');
    await muat();
    message.value = kunci ? `Pengesahan selesai. Kemas kini ahli dikunci untuk ${skop}.` : `Kemas kini ahli dibenarkan untuk ${skop}.`;
  });
}
const selepasSimpan = () => run(async () => {
  emit('berubah');
  await muat();
  message.value = 'Maklumat peserta disimpan.';
});
const pesertaDidaftar = async p => {
  emit('berubah');
  await run(async () => { await muat(); registrationId.value = p.id; message.value = 'Peserta dan keluarga telah disimpan. Laporan peserta dikemaskini.'; });
};
const urusPesertaBaru = id => run(async () => {
  await muat();
  const p = data.value?.pendaftaran.find(p => Number(p.id) === Number(id));
  if (!p) throw new Error('Pendaftaran belum dapat dimuatkan. Cuba Muat semula.');
  urusPendaftaran(p);
});
const resetForm = () => { form.value = defaults(); senaraiSub.value = presetSub; };
const edit = a => {
  form.value = { ...a, masa: a.masa || '' };
  senaraiSub.value = adaSub.value && a.sub_sukaneka ? a.sub_sukaneka.join('\n') : presetSub;
  tab.value = 'tetapan'; scrollTop();
};
const simpanAktiviti = () => run(async () => {
  const id = form.value.id;
  const sub_sukaneka = adaSub.value ? senaraiSub.value.split('\n').map(v => v.trim()).filter(Boolean) : [];
  const payload = Object.fromEntries(Object.keys(defaults()).map(k => [k, form.value[k]]));
  await api[id ? 'put' : 'post'](`${base.value}${id ? `/${id}` : ''}`, { ...payload, sub_sukaneka });
  resetForm(); await muat(); message.value = 'Aktiviti disimpan.';
});
const sertai = a => run(async () => { await api.put(`${base.value}/${a.id}/penyertaan`, { penyertaan_id: registrationId.value, peserta_ids: selections.value[a.id].ids, pasukan: selections.value[a.id].pasukan }); await muat(); editingActivityId.value = null; message.value = `Penyertaan ${a.nama} berjaya disimpan. Nama peserta tertera pada permainan ini.`; });
const batalSunting = () => { sync(); editingActivityId.value = null; };
const batalPenyertaan = async a => { if (await confirmAdmin(`Batalkan penyertaan keluarga ini untuk ${a.nama}? Pendaftaran acara kekal.`)) run(async () => { await api.put(`${base.value}/${a.id}/penyertaan`, { penyertaan_id: registrationId.value, peserta_ids: [] }); await muat(); editingActivityId.value = null; message.value = `Penyertaan ${a.nama} dibatalkan. Pendaftaran acara kekal.`; }); };
const padam = async a => { if (await confirmAdmin(`Padam aktiviti "${a.nama}"?`, 'Padam')) run(async () => { await api.delete(`${base.value}/${a.id}`); if (form.value.id === a.id) resetForm(); await muat(); message.value = 'Aktiviti dipadam.'; }); };
const keputusan = (a,e,value) => run(async () => { try { await api.put(`${base.value}/${a.id}/keputusan`, { peserta_id: e.id, kedudukan: value || null }); message.value = 'Keputusan disimpan.'; } finally { await muat(); } });
const layak = (a,p) => p.umur != null && Number(p.umur) >= Number(a.umur_min) && Number(p.umur) <= Number(a.umur_max);
const hariIni = () => new Date(Date.now()+8*3600000).toISOString().slice(0,10);
const locked = a => a.keputusan.length > 0 || (!props.admin && (a.status !== 'BUKA' || props.acara?.status !== 'AKTIF' || ((props.acara?.tarikh_tamat || props.acara?.tarikh_acara) && (props.acara.tarikh_tamat || props.acara.tarikh_acara) < hariIni())));
const sah = p => ['DISAHKAN','PERCUMA'].includes(p?.status_bayaran);
const pendaftaranEntry = e => data.value?.pendaftaran.find(p => Number(p.id) === Number(e.penyertaan_id));
const orangEntry = e => pendaftaranEntry(e)?.peserta.find(p => p.id === e.peserta_id);
const namaPendaftaran = id => data.value?.pendaftaran.find(p => Number(p.id) === Number(id))?.nama || '';
const namaPeserta = e => orangEntry(e)?.nama || 'Peserta';
const makanMalam = a => /\bmakan\s+malam\b/i.test(a.nama);
const jenisLabel = jenis => ({ INDIVIDU: 'Individu', PASUKAN: 'Pasukan', ATUR_CARA: 'Atur cara' })[jenis];
const formatMasa = masa => new Date(masa + '+08:00').toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', dateStyle: 'medium', timeStyle: 'short' });
</script>

<style scoped>
.family-header {
  display:flex; align-items:center; justify-content:space-between; gap:16px; flex:none;
  padding:15px 2.5%; background:#eef8f2; border-bottom:1px solid #d6e5dc;
}
.family-header p { display:flex; align-items:center; gap:6px; font-size:13px; color:#39644f }
.family-header p svg { width:14px }
.family-header h2 { font-size:clamp(20px,1.8vw,27px); font-weight:600; letter-spacing:-.4px; line-height:1.25; margin-top:3px; overflow-wrap:anywhere }
.family-actions,.family-tabs,.family-counts > div { display:flex; align-items:center; gap:10px }
.family-actions button,.family-tabs button {
  cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:8px;
  min-height:38px; padding:7px 12px; font-size:14px; font-weight:500; white-space:nowrap;
}
.family-actions button { background:white; border:1px solid #d2ded6 }
.family-actions button:last-child { width:38px; padding:0 }
.family-actions button:hover,.family-tabs button:hover { background:#e6f3eb }
.lock-controls { display:flex; align-items:center; margin-left:auto; gap:14px; flex:none }
.lock-controls strong,.lock-controls small { display:block; line-height:1.4 }
.lock-controls strong { font-size:14px; font-weight:600; color:#17462e }
.lock-controls small { font-size:13px; color:#466657 }
.lock-controls button { cursor:pointer; display:flex; align-items:center; gap:7px; background:white; border:1px solid #bfd4c6; padding:8px 12px; font-size:14px; font-weight:500; color:#086947 }
.lock-controls button.confirm { color:white; background:#08734e; border-color:#086947 }
.lock-controls button:hover { filter:brightness(.94) }
@media(max-width:1100px) {
  .family-header { flex-wrap:wrap; gap:10px }
  .family-header > :first-child { flex:1; min-width:0 }
  .lock-controls { order:3; width:100%; justify-content:space-between; gap:6px }
  .lock-controls button { padding:7px 9px; font-size:13px; flex:none }
  .lock-controls small { font-size:12px }
}
@media(max-width:430px) {
  .lock-controls strong { font-size:12px }
  .lock-controls button svg { display:none }
}
.family-main { background:#f6f8f7; min-height:0; overscroll-behavior:contain }
.family-view { width:95%; margin:auto; padding:18px 0; display:flex; flex-direction:column; gap:16px }
.family-counts { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px }
.family-counts > div,.family-tabs {
  background:white; border:1px solid #dfe6e1; border-radius:8px; box-shadow:0 1px 2px #153c2708;
}
.family-counts > div { padding:13px 18px; gap:14px; font-size:15px; font-weight:500; line-height:1.4 }
.family-counts svg { width:38px; height:38px; padding:8px; background:#e9f6ee; color:#08734e; border-radius:8px; flex:none }
.family-counts small { display:block; font-size:13px; margin-top:2px; color:#506459; font-weight:400 }
.family-counts strong { margin-left:auto; font-size:26px; font-weight:600; font-variant-numeric:tabular-nums }
.family-tabs { padding:0 12px; gap:4px; overflow-x:auto; scrollbar-width:thin }
.family-tabs button:not(.register) { position:relative; padding:15px 14px; color:#46574f; border-radius:0 }
.family-tabs button[aria-pressed=true]:not(.register) { color:#066743; font-weight:600 }
.family-tabs button[aria-pressed=true]:not(.register)::after {
  content:''; position:absolute; inset:auto 10px 0; height:3px; background:#08734e; border-radius:2px;
}
.family-tabs .register { margin-left:auto; color:white; background:#08734e; border:1px solid #0b684a; padding:7px 15px }
.family-tabs .register:hover { background:#085f42 }
.family-tabs svg { flex:none }
.family-tabs button:focus-visible { outline-offset:-3px }
.family-view .card { border-color:#dfe6e1; border-radius:9px }
.family-view .primary { background:#08734e }
.family-view .primary,.family-view .secondary { font-size:14px; font-weight:500 }
@media(min-width:960px) and (min-height:650px) {
  .family-index { height:100% }
  .family-index > :not(.family-table) { flex-shrink:0 }
}
@media(max-width:1120px) {
  .family-tabs button:not(.register) { padding-inline:10px }
  .family-counts > div { padding:11px 12px; gap:10px }
}
@media(max-width:1020px) {
  .family-tabs { flex-wrap:wrap; padding:7px }
  .family-tabs button:not(.register) { padding-block:9px }
  .family-tabs button:not(.register) svg { display:none }
  .family-counts svg { display:none }
}
@media(max-width:720px) {
  .family-header { padding-block:12px; gap:8px }
  .family-header p { font-size:12px; gap:3px }
  .family-header h2 { font-size:17px }
  .family-actions { gap:5px }
  .family-actions button { padding:8px }
  .family-actions span { display:none }
  .family-view { gap:10px; padding:10px 0 }
  .family-counts { gap:6px }
  .family-counts > div { padding:8px; flex-direction:column-reverse; align-items:start; justify-content:flex-end; gap:3px; font-size:13px }
  .family-counts strong { margin:0; font-size:22px; color:#096846 }
  .family-counts small { display:none }
  .family-tabs { display:grid; grid-template-columns:1fr 1fr; gap:2px 5px }
  .family-tabs button:not(.register) { font-size:13px; padding:5px; white-space:normal; line-height:1.25 }
  .family-tabs .register { grid-column:1/-1; width:100%; margin-top:4px }
}
.card { background: white; border: 1px solid #e2e8f0; border-radius: 18px; padding: 18px; }
.notice { padding:12px; border-radius:12px; font-size:14px; }
.badge { padding:6px 10px; border-radius:12px; font-size:12px; font-weight:700; align-self:start; }
.field { display:block; width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; background:white; color:#0f172a; font-size:14px; }
input.w-24 { width:6rem; }
.field:focus { outline:2px solid #a7f3d0; border-color:#047857; }
.primary,.secondary { padding:12px 14px; border-radius:10px; font-size:13px; font-weight:700; }
.primary { background:#0f4c3a; color:white; }.secondary { background:#f1f5f9; color:#334155; }
button:disabled,input:disabled { opacity:.5; cursor:not-allowed; }
</style>
