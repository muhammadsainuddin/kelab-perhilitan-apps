<template>
  <Teleport to="body">
    <div v-if="show" :class="{ 'admin-pane': admin }" class="fixed inset-0 z-[100010] bg-slate-50 flex flex-col" role="dialog" aria-modal="true" aria-labelledby="aktiviti-panel-tajuk">
      <header class="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex justify-between items-start gap-3 shrink-0">
        <div><p class="text-xs font-bold text-emerald-700">{{ admin ? (tab === 'laporan' ? 'Laporan Acara' : 'Peserta acara & sukaneka') : 'Pendaftaran & aktiviti saya' }}</p><h2 id="aktiviti-panel-tajuk" class="dialog-title text-lg font-black text-slate-900">{{ acara?.nama_acara }}</h2><p v-if="!admin || tab !== 'laporan'" class="text-xs text-slate-500 mt-1">Pendaftaran acara merangkumi kehadiran keluarga. Penyertaan permainan adalah pilihan.</p></div>
        <button type="button" @click="$emit('tutup')" :disabled="busy || daftarBusy" class="secondary shrink-0" aria-label="Tutup aktiviti">Tutup</button>
      </header>
      <main class="overflow-y-auto flex-1 p-4 sm:p-6"><div class="max-w-5xl mx-auto space-y-5">
        <p v-if="error" role="alert" class="notice bg-rose-50 text-rose-800 border border-rose-200">{{ error }}</p>
        <p v-if="message" role="status" class="notice bg-emerald-50 text-emerald-800">{{ message }}</p>
        <p v-if="loading" class="text-sm text-slate-500">Memuatkan pendaftaran dan aktiviti…</p>
        <template v-else-if="data">
          <template v-if="admin">
            <div v-if="tab !== 'laporan'" class="grid grid-cols-3 gap-2 sm:gap-4">
              <div class="card !p-3"><p class="text-xs text-slate-500">Peserta acara</p><p class="text-2xl font-black text-slate-900">{{ jumlahOrang }}</p><p class="text-xs text-slate-500">{{ data.pendaftaran.length }} pendaftaran aktif</p></div>
              <div class="card !p-3"><p class="text-xs text-slate-500">Peserta permainan</p><p class="text-2xl font-black text-emerald-800">{{ jumlahPesertaPermainan }}</p><p class="text-xs text-slate-500">orang berbeza</p></div>
              <div class="card !p-3"><p class="text-xs text-slate-500">Penyertaan permainan</p><p class="text-2xl font-black text-emerald-800">{{ jumlahPenyertaan }}</p><p class="text-xs text-slate-500">semua permainan</p></div>
            </div>
            <nav class="flex flex-wrap gap-2" aria-label="Paparan peserta acara">
              <button v-for="item in tabs" :key="item.id" type="button" @click="tab = item.id" :disabled="busy || daftarBusy" :aria-pressed="tab === item.id" :class="tab === item.id ? 'primary' : 'secondary'">{{ item.label }}</button>
              <button type="button" @click="run(muat)" :disabled="busy || daftarBusy" class="secondary ml-auto">Muat semula</button>
            </nav>
            <DaftarPesertaAdmin v-if="tab === 'daftar'" :acara="acara" :syncing="busy" @sibuk="daftarBusy = $event" @disimpan="pesertaDidaftar" @urus="urusPesertaBaru" @laporan="tab = 'laporan'" />
            <LaporanPesertaAcara v-if="tab === 'laporan'" :data="data" :acara="acara" @sukan="$emit('sukan')" @saiz-disimpan="run(muat); emit('berubah')" @sibuk="daftarBusy = $event" @urus="id => urusPendaftaran(data.pendaftaran.find(p => Number(p.id) === Number(id)))" />
            <section v-if="tab === 'peserta'" class="space-y-3">
              <div class="card space-y-3"><h3 class="font-black">Siapa berdaftar untuk {{ acara?.kategori_acara === 'HARI_KELUARGA' ? 'Hari Keluarga' : 'acara ini' }}?</h3><p class="text-xs text-slate-500">Senarai ini merangkumi peserta yang hadir walaupun tidak menyertai sukaneka. Semak status bayaran pada setiap pendaftaran.</p>
                <div class="grid sm:grid-cols-2 gap-3"><label class="text-sm font-semibold">Cari peserta / pendaftar<input v-model="carianPeserta" type="search" class="field mt-1" placeholder="Nama ahli atau ahli keluarga"></label><label class="text-sm font-semibold">Penyertaan permainan<select v-model="filterPermainan" class="field mt-1"><option value="semua">Semua pendaftaran</option><option value="ada">Ada peserta permainan</option><option value="tiada">Belum menyertai permainan</option></select></label></div>
                <p class="text-xs text-slate-500">{{ pendaftaranDitapis.length }} daripada {{ data.pendaftaran.length }} pendaftaran</p>
              </div>
              <article v-for="p in pendaftaranDitapis" :key="p.id" class="card space-y-3">
                <div class="flex flex-wrap justify-between items-start gap-2"><div><h4 class="font-black text-slate-900">{{ p.nama }}</h4><p class="text-xs text-slate-500">Pendaftaran #{{ p.id }} · {{ p.bilangan_orang }} orang</p></div><span class="badge" :class="sah(p) ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'">{{ statusPendaftaranAcara(p.status_bayaran) }}</span></div>
                <ul v-if="p.peserta.length" class="space-y-3"><li v-for="orang in p.peserta" :key="orang.id" class="rounded-xl border border-slate-100 p-3"><p class="text-sm font-bold">{{ orang.nama }} <span class="text-xs font-normal text-slate-500">· {{ orang.hubungan }}<span v-if="orang.umur != null"> · {{ orang.umur }} tahun</span></span></p><p v-if="permainanOrang(p.id,orang.id).length" class="text-xs text-emerald-800 mt-1">Permainan: {{ permainanOrang(p.id,orang.id).join(' · ') }}</p><p v-else class="text-xs text-slate-500 mt-1">Hadir acara sahaja · Belum daftar permainan</p></li></ul>
                <p v-else class="text-xs text-amber-800">Pendaftaran lama: {{ p.bilangan_orang }} orang. Butiran individu belum direkodkan.</p>
                <button type="button" @click="urusPendaftaran(p)" :disabled="busy" class="secondary">Lihat / urus sukaneka keluarga ini</button>
              </article>
              <p v-if="!pendaftaranDitapis.length" class="card text-sm text-slate-500">Tiada pendaftaran sepadan.</p>
            </section>
          </template>

          <section v-if="(!admin || tab === 'aktiviti') && currentRegistration" class="card space-y-4">
            <div class="flex flex-wrap justify-between gap-2"><div><h3 class="font-black text-slate-900">{{ admin ? 'Keluarga yang dipilih' : 'Pendaftaran acara saya' }}</h3><p class="text-xs text-slate-500">Pendaftaran #{{ currentRegistration.id }} · {{ currentRegistration.bilangan_orang }} orang</p></div><span class="badge" :class="sah(currentRegistration) ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'">{{ statusPendaftaranAcara(currentRegistration.status_bayaran) }}</span></div>
            <label v-if="admin" class="block text-sm font-semibold">Pilih pendaftaran<select v-model="registrationId" :disabled="busy" class="field mt-1"><option v-for="p in data.pendaftaran" :key="p.id" :value="p.id">{{ p.nama }} ({{ p.bilangan_orang }} orang)</option></select></label>
            <p v-if="!sah(currentRegistration)" class="text-xs text-amber-800">Pendaftaran acara telah direkodkan. Bayaran belum disahkan. {{ admin ? 'Semak bayaran melalui senarai peserta acara.' : 'Kembali ke Pendaftaran Saya untuk melengkapkan atau menyemak bayaran.' }}</p>
            <ul class="space-y-3"><li v-for="p in roster" :key="p.id" class="rounded-xl bg-slate-50 p-3"><p class="text-sm font-bold text-slate-800">{{ p.nama }}</p><p class="text-xs text-slate-500">{{ p.hubungan }}<span v-if="p.umur != null"> · {{ p.umur }} tahun</span><span v-if="p.saiz_baju"> · Baju {{ p.saiz_baju }}</span></p><p v-if="permainanOrang(currentRegistration.id,p.id).length" class="text-xs font-semibold text-emerald-800 mt-2">Sudah daftar: {{ permainanOrang(currentRegistration.id,p.id).join(' · ') }}</p><p v-else class="text-xs text-slate-500 mt-2">Belum daftar permainan. Kehadiran acara tetap direkodkan.</p></li></ul>
            <template v-if="roster.length">
              <button type="button" @click="editUmur = !editUmur" :disabled="busy" class="secondary">{{ editUmur ? 'Tutup maklumat umur' : roster.some(p => p.umur == null) ? 'Lengkapkan umur untuk sertai permainan' : 'Kemaskini umur peserta' }}</button>
              <form v-if="editUmur" @submit.prevent="simpanUmur" class="space-y-3 border-t border-slate-100 pt-3">
                <p class="text-xs text-slate-500">Umur dalam tahun pada hari acara. Bayi bawah setahun: 0.</p>
                <label v-for="p in roster" :key="p.id" class="flex items-center justify-between gap-3 text-sm"><span>{{ p.nama }}</span><input v-model="ages[p.id]" type="number" min="0" max="120" step="1" required class="field w-24" :aria-label="`Umur ${p.nama}`"></label>
                <button :disabled="busy" class="primary">Simpan umur peserta</button>
              </form>
            </template>
            <p v-else class="text-sm text-amber-800">Pendaftaran lama ini belum mempunyai butiran individu untuk menyertai permainan.</p>
          </section>
          <p v-else-if="!admin || tab === 'aktiviti'" class="card text-sm text-slate-600">{{ admin ? 'Belum ada pendaftaran acara aktif. Peserta perlu didaftarkan dalam acara sebelum menyertai permainan.' : 'Daftar acara dahulu untuk memilih ahli keluarga yang menyertai permainan.' }}</p>

          <section v-if="admin && tab === 'tetapan'" class="card space-y-4">
            <div class="flex items-center justify-between gap-3"><h3 class="font-black text-slate-900">{{ form.id ? 'Kemaskini aktiviti' : 'Tambah aktiviti dalam acara' }}</h3><button v-if="form.id" type="button" @click="resetForm" class="text-sm text-slate-500">Batal sunting</button></div>
            <form @submit.prevent="simpanAktiviti" class="space-y-3">
              <div class="grid sm:grid-cols-2 gap-3"><label class="text-sm font-semibold">Nama aktiviti *<input v-model="form.nama" required maxlength="150" class="field mt-1" placeholder="Contoh: Lari dalam guni"></label><label class="text-sm font-semibold">Jenis<select v-model="form.jenis" class="field mt-1"><option value="INDIVIDU">Permainan individu</option><option value="PASUKAN">Permainan pasukan</option><option value="ATUR_CARA">Atur cara (tanpa pendaftaran)</option></select></label></div>
              <div v-if="form.jenis !== 'ATUR_CARA'" class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label class="text-sm font-semibold">Umur minimum<input v-model="form.umur_min" type="number" min="0" max="120" required class="field mt-1"></label><label class="text-sm font-semibold">Umur maksimum<input v-model="form.umur_max" type="number" :min="form.umur_min" max="120" required class="field mt-1"></label><label class="text-sm font-semibold">Kuota orang<input v-model="form.kuota" type="number" min="1" max="10000" required class="field mt-1"></label><label v-if="form.jenis === 'PASUKAN'" class="text-sm font-semibold">Maksimum sepasukan<input v-model="form.saiz_pasukan" type="number" min="2" max="100" required class="field mt-1"></label>
              </div>
              <div class="grid sm:grid-cols-2 gap-3"><label class="text-sm font-semibold">Tarikh & masa<input v-model="form.masa" type="datetime-local" class="field mt-1"></label><label class="text-sm font-semibold">Lokasi<input v-model="form.lokasi" maxlength="200" class="field mt-1" placeholder="Contoh: Padang utama"></label></div>
              <label class="block text-sm font-semibold">Catatan / syarat<textarea v-model="form.catatan" maxlength="2000" rows="2" class="field mt-1"></textarea></label><label class="block text-sm font-semibold">Pendaftaran<select v-model="form.status" class="field mt-1"><option value="BUKA">Buka</option><option value="TUTUP">Tutup</option></select></label>
              <button :disabled="busy" class="primary">{{ busy ? 'Menyimpan…' : form.id ? 'Simpan perubahan' : 'Tambah aktiviti' }}</button>
            </form>
          </section>

          <section v-if="!admin || tab === 'aktiviti'" class="space-y-4">
            <div class="flex flex-wrap items-center gap-2"><h3 class="font-black text-slate-900 mr-auto">Sukaneka & aktiviti ({{ data.aktiviti.length }})</h3><button v-if="!admin" type="button" @click="run(muat)" :disabled="busy" class="secondary">Muat semula</button></div>
            <label v-if="data.aktiviti.length" class="block text-sm font-semibold">Cari permainan / aktiviti<input v-model="carianAktiviti" type="search" class="field mt-1" placeholder="Contoh: Tarik tali"></label>
            <p v-if="!aktivitiDitapis.length" class="card text-sm text-slate-500">{{ data.aktiviti.length ? 'Tiada aktiviti sepadan dengan carian.' : 'Belum ada aktiviti terperinci. Urusetia akan mengumumkan aktiviti di sini.' }}</p>
            <article v-for="a in aktivitiDitapis" :key="a.id" class="card space-y-4">
              <div class="flex flex-wrap justify-between items-start gap-3"><div><p class="text-xs font-bold text-emerald-700">{{ jenisLabel(a.jenis) }} · {{ a.status === 'BUKA' ? 'Buka' : 'Tutup' }}</p><h4 class="text-lg font-black text-slate-900">{{ a.nama }}</h4></div><div v-if="admin" class="flex gap-2"><button type="button" @click="edit(a)" :disabled="busy" class="secondary">Sunting</button><button type="button" @click="padam(a)" :disabled="busy" class="text-xs font-bold text-rose-700">Padam</button></div></div>
              <div class="text-sm text-slate-600 space-y-1"><p v-if="a.masa">{{ formatMasa(a.masa) }}<span v-if="a.lokasi"> · {{ a.lokasi }}</span></p><p v-else-if="a.lokasi">{{ a.lokasi }}</p><template v-if="a.jenis !== 'ATUR_CARA'"><p>Umur {{ a.umur_min }}–{{ a.umur_max }} tahun · {{ a.jumlah }}/{{ a.kuota }} peserta</p><p v-if="a.jenis === 'PASUKAN'">Maksimum {{ a.saiz_pasukan }} orang setiap pasukan.</p></template><p v-if="a.catatan" class="whitespace-pre-line">{{ a.catatan }}</p></div>
              <div v-if="entriesSaya(a).length" class="notice bg-emerald-50 text-emerald-900 space-y-1"><p class="font-bold">{{ admin ? 'Keluarga dipilih: sudah berdaftar' : 'Sudah berdaftar' }}</p><p v-for="entry in entriesSaya(a)" :key="entry.id">{{ namaPeserta(entry) }}<span v-if="entry.pasukan"> · Pasukan {{ entry.pasukan }}</span></p><p class="text-xs">Penyertaan ini telah disimpan.</p></div>
              <p v-else-if="a.jenis !== 'ATUR_CARA' && currentRegistration" class="text-xs text-slate-500">{{ admin ? 'Keluarga dipilih belum menyertai permainan ini.' : 'Anda dan keluarga belum menyertai permainan ini.' }}</p>
              <div v-if="a.keputusan.length" class="notice bg-amber-50 text-amber-900 space-y-1"><h5 class="font-bold">Keputusan</h5><p v-for="(k,i) in a.keputusan" :key="i">Tempat {{ k.kedudukan }}: {{ k.nama }}</p></div>
              <template v-if="a.jenis !== 'ATUR_CARA' && roster.length && selections[a.id]">
                <p v-if="locked(a)" class="text-xs text-amber-800">{{ a.keputusan.length ? 'Penyertaan dikunci selepas keputusan direkodkan.' : 'Pendaftaran permainan telah ditutup.' }}</p>
                <button v-else-if="editingActivityId !== a.id" type="button" @click="editingActivityId = a.id" :disabled="busy" class="primary">{{ entriesSaya(a).length ? 'Ubah penyertaan' : 'Daftar permainan ini' }}</button>
                <form v-if="editingActivityId === a.id && !locked(a)" @submit.prevent="sertai(a)" class="border-t border-slate-100 pt-3 space-y-3">
                  <h5 class="font-bold text-sm">Pilih peserta daripada keluarga {{ admin ? 'dipilih' : 'anda' }}</h5>
                  <p v-if="roster.some(p => p.umur == null)" class="text-xs text-amber-800">Lengkapkan umur peserta di bahagian keluarga sebelum memilih permainan.</p>
                  <label v-for="p in roster" :key="p.id" class="flex items-start gap-3 rounded-xl border border-slate-100 p-3 text-sm"><input v-model="selections[a.id].ids" :value="p.id" type="checkbox" :disabled="busy || (!layak(a,p) && !selections[a.id].ids.includes(p.id))" class="mt-1 h-4 w-4"><span>{{ p.nama }}<span class="block text-xs text-slate-500">{{ p.umur == null ? 'Umur belum diisi' : `${p.umur} tahun` }}{{ p.umur != null && !layak(a,p) ? ' · Tidak memenuhi syarat umur' : '' }}</span></span></label>
                  <template v-if="a.jenis === 'PASUKAN'"><label class="block text-sm font-semibold">Nama pasukan<input v-model="selections[a.id].pasukan" :list="`pasukan-${a.id}`" :required="selections[a.id].ids.length > 0" :disabled="busy" maxlength="100" class="field mt-1" placeholder="Pilih pasukan atau masukkan nama baharu"><datalist :id="`pasukan-${a.id}`"><option v-for="team in a.pasukan" :key="team.nama" :value="team.nama">{{ team.jumlah }}/{{ a.saiz_pasukan }} orang</option></datalist></label><p v-if="a.pasukan.length" class="text-xs text-slate-500">Pasukan: {{ a.pasukan.map(t => `${t.nama} (${t.jumlah}/${a.saiz_pasukan})`).join(' · ') }}</p></template>
                  <div class="flex flex-wrap gap-2"><button :disabled="busy || !selections[a.id].ids.length" class="primary">{{ busy ? 'Menyimpan…' : 'Sahkan penyertaan' }}</button><button type="button" @click="batalSunting" :disabled="busy" class="secondary">Batal perubahan</button><button v-if="entriesSaya(a).length" type="button" @click="batalPenyertaan(a)" :disabled="busy" class="text-sm font-bold text-rose-700 px-3 py-2">Batalkan penyertaan permainan</button></div>
                  <p class="text-xs text-slate-500">Perubahan hanya disimpan selepas anda menekan Sahkan penyertaan.</p>
                </form>
              </template>
              <div v-if="admin && a.jenis !== 'ATUR_CARA'" class="border-t border-slate-100 pt-3 space-y-2"><h5 class="text-sm font-bold">Semua peserta permainan ini ({{ a.penyertaan.length }})</h5><p v-if="!a.penyertaan.length" class="text-xs text-slate-500">Belum ada peserta berdaftar untuk permainan ini.</p>
                <div v-for="entry in a.penyertaan" :key="entry.id" class="flex flex-wrap justify-between items-center gap-2 rounded-xl bg-slate-50 p-3"><div class="text-sm"><p class="font-bold">{{ namaPeserta(entry) }}</p><p class="text-xs text-slate-500">{{ orangEntry(entry)?.hubungan }}<span v-if="orangEntry(entry)?.umur != null"> · {{ orangEntry(entry).umur }} tahun</span><span v-if="entry.pasukan"> · Pasukan {{ entry.pasukan }}</span></p><p class="text-xs text-slate-500">Didaftarkan oleh: {{ namaPendaftaran(entry.penyertaan_id) }} · #{{ entry.penyertaan_id }}</p><p class="text-xs" :class="sah(pendaftaranEntry(entry)) ? 'text-emerald-800' : 'text-amber-800'">{{ statusPendaftaranAcara(pendaftaranEntry(entry)?.status_bayaran) }}</p></div><label class="text-xs">Kedudukan<select :value="entry.kedudukan ?? ''" @change="keputusan(a, entry, $event.target.value)" :disabled="busy" class="field mt-1" :aria-label="`Kedudukan ${namaPeserta(entry)}`"><option value="">Belum ditetapkan</option><option v-for="n in [1,2,3]" :key="n" :value="n">Tempat {{ n }}</option></select></label></div>
                <p v-if="a.jenis === 'PASUKAN'" class="text-xs text-slate-500">Kedudukan dikenakan kepada semua ahli dalam pasukan yang sama.</p>
              </div>
            </article>
          </section>
        </template>
      </div></main>
    </div>
  </Teleport>
</template>

<script setup>
import { useAdminConfirm } from '../../composables/useAdminConfirm';
const confirmAdmin = useAdminConfirm();
import { ref, computed, watch, nextTick } from 'vue';
import api from '../../services/api';
import LaporanPesertaAcara from './LaporanPesertaAcara.vue';
import DaftarPesertaAdmin from './DaftarPesertaAdmin.vue';
import { statusPendaftaranAcara } from '../../utils/acaraBayaran';
const props = defineProps({ show: Boolean, acara: Object, admin: Boolean, tabAwal: { type:String, default:'laporan' } });
const emit = defineEmits(['tutup','berubah','sukan']);
const daftarBusy = ref(false);
const data = ref(null), loading = ref(false), busy = ref(false), error = ref(''), message = ref('');
const registrationId = ref(null), ages = ref({}), selections = ref({});
const tab = ref('laporan'), carianPeserta = ref(''), filterPermainan = ref('semua'), carianAktiviti = ref('');
const editUmur = ref(false), editingActivityId = ref(null);
const tabs = [{id:'daftar',label:'+ Daftar peserta'}, {id:'laporan',label:'Laporan Acara'}, {id:'peserta',label:'Keluarga & pendaftaran'}, {id:'aktiviti',label:'Peserta sukaneka & aktiviti'}, {id:'tetapan',label:'Tambah / tetapan aktiviti'}];
const defaults = () => ({ nama: '', jenis: 'INDIVIDU', umur_min: 0, umur_max: 120, kuota: 100, saiz_pasukan: 8, masa: '', lokasi: '', catatan: '', status: 'BUKA' });
const form = ref(defaults());
const base = computed(() => `/acara/${props.admin ? 'admin/' : ''}${props.acara?.id}/aktiviti`);
const currentRegistration = computed(() => data.value?.pendaftaran.find(p => Number(p.id) === Number(registrationId.value)));
const roster = computed(() => currentRegistration.value?.peserta || []);
const jumlahOrang = computed(() => (data.value?.pendaftaran || []).reduce((sum,p) => sum + Number(p.bilangan_orang),0));
const jumlahPenyertaan = computed(() => (data.value?.aktiviti || []).reduce((sum,a) => sum + a.penyertaan.length,0));
const jumlahPesertaPermainan = computed(() => new Set((data.value?.aktiviti || []).flatMap(a => a.penyertaan.map(e => `${e.penyertaan_id}:${e.peserta_id}`))).size);
const permainanOrang = (registration,person) => (data.value?.aktiviti || []).flatMap(a => a.penyertaan.filter(e => Number(e.penyertaan_id) === Number(registration) && e.peserta_id === person).map(e => a.nama + (e.pasukan ? ` (${e.pasukan})` : '')));
const pendaftaranDitapis = computed(() => (data.value?.pendaftaran || []).filter(p => {
  const match = [p.nama,...p.peserta.map(orang => orang.nama)].some(nama => nama.toLocaleLowerCase().includes(carianPeserta.value.trim().toLocaleLowerCase()));
  const hasGames = (data.value?.aktiviti || []).some(a => a.penyertaan.some(e => Number(e.penyertaan_id) === Number(p.id)));
  return match && (filterPermainan.value === 'semua' || (filterPermainan.value === 'ada' ? hasGames : !hasGames));
}));
const aktivitiDitapis = computed(() => (data.value?.aktiviti || []).filter(a => a.nama.toLocaleLowerCase().includes(carianAktiviti.value.trim().toLocaleLowerCase())));
const entriesSaya = a => a.penyertaan.filter(e => Number(e.penyertaan_id) === Number(registrationId.value));
const sync = () => {
  ages.value = Object.fromEntries(roster.value.map(p => [p.id, p.umur ?? '']));
  selections.value = Object.fromEntries((data.value?.aktiviti || []).map(a => { const mine = entriesSaya(a); return [a.id, { ids: mine.map(e => e.peserta_id), pasukan: mine[0]?.pasukan || '' }]; }));
};
const muat = async () => {
  const url = base.value; const response = await api.get(url);
  if (!props.show || url !== base.value) return;
  data.value = response.data.data;
  if (!data.value.pendaftaran.some(p => Number(p.id) === Number(registrationId.value))) registrationId.value = data.value.pendaftaran[0]?.id ?? null;
  sync();
};
watch(registrationId, () => { sync(); editingActivityId.value = null; editUmur.value = false; });
watch(() => [props.show, props.acara?.id], async ([show]) => {
  if (!show) return;
  data.value = null; error.value = ''; message.value = ''; loading.value = true; form.value = defaults(); registrationId.value = null;
  tab.value = props.tabAwal; daftarBusy.value = false; carianPeserta.value = ''; carianAktiviti.value = ''; filterPermainan.value = 'semua'; editUmur.value = false; editingActivityId.value = null;
  try { await muat(); } catch (e) { error.value = e.response?.data?.message || 'Gagal memuatkan aktiviti.'; } finally { loading.value = false; }
}, { immediate: true });
const run = async action => { if (busy.value) return; busy.value = true; error.value = ''; message.value = ''; try { await action(); } catch (e) { error.value = e.response?.data?.message || 'Permintaan gagal. Sila cuba semula.'; } finally { busy.value = false; } };
const scrollTop = async () => { await nextTick(); document.getElementById('aktiviti-panel-tajuk')?.closest('[role="dialog"]')?.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' }); };
const urusPendaftaran = p => { registrationId.value = p.id; tab.value = 'aktiviti'; scrollTop(); };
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
const resetForm = () => { form.value = defaults(); };
const edit = a => { form.value = { ...a, masa: a.masa || '' }; tab.value = 'tetapan'; scrollTop(); };
const simpanAktiviti = () => run(async () => { const id = form.value.id; await api[id ? 'put' : 'post'](`${base.value}${id ? `/${id}` : ''}`, form.value); resetForm(); await muat(); tab.value = 'aktiviti'; message.value = 'Aktiviti disimpan.'; });
const simpanUmur = () => run(async () => { await api.put(`${base.value}/umur`, { penyertaan_id: registrationId.value, peserta: roster.value.map(p => ({ id: p.id, umur: ages.value[p.id] })) }); await muat(); editUmur.value = false; message.value = 'Umur peserta disimpan. Anda boleh memilih permainan yang layak.'; });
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
const jenisLabel = jenis => ({ INDIVIDU: 'Individu', PASUKAN: 'Pasukan', ATUR_CARA: 'Atur cara' })[jenis];
const formatMasa = masa => new Date(masa + '+08:00').toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', dateStyle: 'medium', timeStyle: 'short' });
</script>

<style scoped>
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
