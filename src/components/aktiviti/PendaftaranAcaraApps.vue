<template>
  <Teleport to="body">
    <div v-if="show" :inert="ajakanAktiviti || paparanAktiviti" :aria-hidden="ajakanAktiviti || paparanAktiviti ? true : undefined" class="fixed inset-0 z-[100000] bg-black/60 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="pendaftaran-tajuk">
      <div class="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-xl max-h-[95dvh] flex flex-col overflow-hidden">
        <header class="p-5 border-b border-gray-100 flex items-start justify-between gap-3 shrink-0">
          <div><p class="text-xs font-bold text-emerald-700">{{ pendaftaran ? 'Pendaftaran saya' : 'Sertai acara' }}</p><h2 id="pendaftaran-tajuk" class="text-lg font-black text-gray-900">{{ acara?.nama_acara }}</h2></div>
          <button type="button" @click="emit('tutup')" :disabled="busy || loading" aria-label="Tutup pendaftaran" class="p-2 rounded-xl bg-gray-100 font-bold disabled:opacity-40">✕</button>
        </header>
        <div class="overflow-y-auto p-5 space-y-4">
          <p v-if="error" role="alert" class="bg-rose-50 border border-rose-200 rounded-xl p-3 text-sm text-rose-800">{{ error }}</p>
          <p v-if="message" role="status" class="bg-emerald-50 rounded-xl p-3 text-sm text-emerald-800">{{ message }}</p>
          <button v-if="keluarga" ref="butangAktiviti" type="button" @click="paparanAktiviti = true" :disabled="busy || loading" class="secondary w-full">{{ dikunci ? 'Lihat aktiviti' : 'Lihat aktiviti & sertai permainan' }}</button>
          <p v-if="loading" class="text-sm text-gray-500">Memuatkan pendaftaran…</p>
          <template v-else-if="pendaftaran">
            <p class="font-bold rounded-xl p-3" :class="['DISAHKAN','PERCUMA'].includes(pendaftaran.status_bayaran) ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'">{{ statusPendaftaranAcara(pendaftaran.status_bayaran) }}</p>
            <p v-if="pendaftaran.sumber_pendaftaran === 'ADMIN'" class="text-xs text-emerald-800">Pendaftaran ini dibuat oleh urusetia bagi pihak anda.</p>
            <p class="text-2xl font-black text-gray-900">{{ wangAcara(pendaftaran.jumlah_bayaran) }}</p>
            <p class="text-sm text-gray-500">{{ pendaftaran.bilangan_orang }} peserta × {{ wangAcara(pendaftaran.harga_seorang) }} seorang</p>
            <p v-if="dikunci" role="status" class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <strong class="block">Penyertaan dikunci oleh admin</strong>
              Hubungi urus setia jika perlu mengubah saiz baju, maklumat peserta atau penyertaan.
            </p>
            <ul v-if="keluargaAktif" class="space-y-2 text-sm text-gray-700">
              <li v-for="(orang,index) in pendaftaran.peserta" :key="orang.id || index" class="flex items-center gap-2 rounded-xl bg-slate-50 p-3">
                <div class="min-w-0 flex-1 break-words">
                  <p class="font-semibold">{{ orang.nama }}</p>
                  <p>{{ orang.hubungan }}<span v-if="orang.umur != null"> · {{ orang.umur }} tahun</span><span v-if="orang.saiz_baju"> · Baju {{ orang.saiz_baju }}</span></p>
                </div>
                <button v-if="bolehSunting" type="button" :disabled="busy || loadingRingkasan"
                  class="shrink-0 rounded-lg border border-emerald-200 bg-white px-3 py-2 font-semibold text-emerald-800"
                  :aria-label="'Kemas kini ' + orang.nama" @click="sunting(orang,index)">Kemas kini</button>
              </li>
            </ul>
            <ul v-else class="space-y-2 text-sm text-gray-700"><li v-for="(orang, index) in pendaftaran.peserta" :key="index">{{ index + 1 }}. {{ orang.nama }} · {{ orang.hubungan }}<span v-if="orang.umur != null"> &middot; {{ orang.umur }} tahun</span><span v-if="orang.saiz_baju"> · Tshirt {{ orang.saiz_baju }}</span></li></ul>
            <section v-if="keluargaAktif" class="rounded-2xl border border-emerald-200 p-4 space-y-3">
              <div class="flex items-center justify-between gap-2"><h3 class="text-sm font-black text-gray-900">Penyertaan sukaneka &amp; aktiviti keluarga</h3><button v-if="!dikunci" type="button" @click="paparanAktiviti = true" :disabled="busy" class="text-xs font-bold text-emerald-700">Urus aktiviti</button></div>
              <p v-if="loadingRingkasan" class="text-xs text-gray-500">Memuatkan penyertaan yang disimpan...</p>
              <div v-else-if="ralatRingkasan" class="space-y-2"><p class="text-xs text-amber-800">{{ ralatRingkasan }}</p><button type="button" @click="muatRingkasan" class="secondary">Cuba semula</button></div>
              <template v-else>
                <div v-for="a in ringkasanPermainan" :key="a.id" class="rounded-xl bg-emerald-50 p-3 space-y-1"><p class="text-xs font-bold text-emerald-800">Sudah berdaftar</p><h4 class="text-sm font-bold text-gray-900">{{ a.nama }}</h4><p v-for="entry in a.penyertaan" :key="entry.id" class="text-sm text-gray-700">{{ namaPesertaAktiviti(entry.peserta_id) }}<span v-if="entry.pasukan"> &middot; Pasukan {{ entry.pasukan }}</span></p><p v-if="a.masa" class="text-xs text-gray-500">{{ new Date(a.masa + '+08:00').toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' }) }}<span v-if="a.lokasi"> &middot; {{ a.lokasi }}</span></p></div>
                <p v-if="!ringkasanPermainan.length" class="text-sm text-gray-500">Belum ada penyertaan permainan. Pendaftaran kehadiran acara anda tetap direkodkan.</p>
                <button v-if="!dikunci" type="button" @click="paparanAktiviti = true" :disabled="busy" class="secondary w-full">{{ ringkasanPermainan.length ? 'Lihat / ubah penyertaan permainan' : 'Pilih aktiviti untuk keluarga' }}</button>
              </template>
            </section>
            <div v-if="individu && sukanBerdaftar.length" class="rounded-xl bg-emerald-50 text-emerald-900 p-4">
              <h3 class="font-semibold">Sukan dipilih</h3>
              <p class="text-sm">{{ sukanBerdaftar.join(' · ') }}</p>
            </div>
            <p v-if="pendaftaran.rujukan_bayaran" class="text-xs break-all text-gray-500">Rujukan: {{ pendaftaran.rujukan_bayaran }}</p>
            <p v-if="pendaftaran.sebab_tolak" class="bg-rose-50 text-rose-800 p-3 rounded-xl text-sm">{{ pendaftaran.sebab_tolak }}</p>
            <template v-if="!['BATAL','TAMAT_TEMPOH','DISAHKAN','PERCUMA'].includes(pendaftaran.status_bayaran)">
              <template v-if="pendaftaran.kaedah_bayaran_snapshot === 'QR_MANUAL'">
                <div class="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-3">
                  <h3 class="font-bold">Bayar melalui QR</h3>
                  <p class="text-sm">Penerima: <strong>{{ pendaftaran.nama_penerima }}</strong></p>
                  <img v-if="pendaftaran.qr_bayaran" :src="qrUrl" alt="QR bayaran acara" class="w-60 h-60 max-w-full object-contain mx-auto bg-white p-2">
                  <button type="button" :disabled="busy" @click="simpanQr" class="secondary w-full">Simpan / kongsi QR</button>
                  <p class="text-sm whitespace-pre-line">{{ pendaftaran.arahan_bayaran }}</p>
                </div>
                <form v-if="['MENUNGGU_BAYARAN','DITOLAK'].includes(pendaftaran.status_bayaran)" @submit.prevent="hantarResit" class="space-y-3">
                  <p v-if="pendaftaran.tamat_bayaran" class="text-xs text-amber-800">Hantar resit sebelum {{ formatMasa(pendaftaran.tamat_bayaran) }}.</p>
                  <label class="block text-sm font-semibold">Nombor rujukan transaksi *<input v-model="resit.rujukan" maxlength="100" required class="field mt-1"></label>
                  <label class="block text-sm font-semibold">Tarikh bayaran *<input v-model="resit.tarikh" type="date" :max="hariIni" required class="field mt-1"></label>
                  <label class="block text-sm font-semibold">Resit bayaran *<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" @change="pilihResit" required class="block w-full mt-2 text-xs"></label>
                  <p class="text-xs text-gray-500">Gambar atau PDF, maksimum 20MB. Pastikan penerima, jumlah dan rujukan jelas.</p>
                  <p v-if="resit.file" class="text-xs text-emerald-700">{{ resit.file.name }}</p>
                  <button :disabled="busy || !resit.file" class="primary w-full">{{ busy ? 'Menghantar…' : 'Hantar resit untuk semakan' }}</button>
                </form>
                <p v-else class="text-sm text-gray-600">Resit sudah diterima. Urusetia akan menyemak bayaran anda.</p>
              </template>
              <div v-else-if="pendaftaran.kaedah_bayaran_snapshot === 'TOYYIBPAY_FPX'" class="space-y-3">
                <p class="text-sm text-gray-600">Bayar jumlah penuh melalui FPX ToyyibPay. Status hanya disahkan selepas semakan bank. Tiada resit manual diperlukan.</p>
                <button type="button" :disabled="busy" @click="bayarFpx" class="primary w-full">{{ busy ? 'Memproses…' : `Bayar ${wangAcara(pendaftaran.jumlah_bayaran)} melalui FPX` }}</button>
                <button v-if="pendaftaran.bill" type="button" :disabled="busy" @click="semakFpx" class="secondary w-full">Semak status bayaran</button>
              </div>
            </template>
            <button v-if="pendaftaran.resit_file" type="button" :disabled="busy" @click="muatTurunResit" class="secondary w-full">Simpan / kongsi resit dihantar</button>
            <a v-if="pendaftaran.link_google_form" :href="pendaftaran.link_google_form" target="_blank" rel="noopener noreferrer" class="block text-sm text-emerald-700 underline">Isi borang maklumat tambahan</a>
            <button v-if="!dikunci && ['BATAL','TAMAT_TEMPOH'].includes(pendaftaran.status_bayaran) && !acara.pendaftaran_ditutup" @click="pendaftaran = null" class="primary w-full">Daftar semula</button>
            <button v-else-if="!dikunci && ['MENUNGGU_BAYARAN','PERCUMA'].includes(pendaftaran.status_bayaran) && !pendaftaran.bill && !pendaftaran.resit_file" @click="batal" :disabled="busy" class="text-sm text-rose-700 font-bold w-full py-2">Batalkan pendaftaran</button>
          </template>
          <form v-else @submit.prevent="hantar" class="space-y-4">
            <div class="bg-emerald-50 rounded-xl p-3 text-sm text-emerald-900">
              <p class="font-bold">{{ acara?.kaedah_bayaran === 'PERCUMA' ? 'Penyertaan percuma' : `${wangAcara(acara?.harga_seorang)} setiap peserta` }}</p>
              <p v-if="acara?.pakej_peserta" class="mt-1 whitespace-pre-line">{{ acara.pakej_peserta }}</p>
            </div>
            <p class="text-sm text-gray-500">Maklumat anda diambil daripada profil apps. <span v-if="keluarga">Tambah peserta lain jika hadir bersama keluarga atau tetamu.</span><span v-else-if="individu"> Pendaftaran sukan adalah secara individu.</span></p>
            <UkuranBajuKids v-if="!individu && wajibSaiz(acara)" />
            <fieldset v-for="(orang, index) in peserta" :key="orang.key" class="rounded-2xl border border-gray-200 p-4 space-y-3">
              <legend class="text-sm font-bold px-1">{{ index === 0 ? 'Anda (ahli)' : `Peserta ${index + 1}` }}</legend>
              <div v-if="index === 0" class="rounded-xl bg-emerald-50 p-3">
                <p class="text-sm font-bold text-emerald-900">{{ namaAhli || 'Nama profil belum lengkap' }}</p>
                <p class="text-xs text-emerald-700 mt-1">Diambil secara automatik daripada profil ahli anda.</p>
                <p v-if="!namaAhli" class="text-xs text-rose-700 mt-1">Sila lengkapkan nama dalam profil apps sebelum mendaftar.</p>
              </div>
              <label v-else class="block text-sm font-semibold">Nama penuh *<input v-model="orang.nama" maxlength="150" required class="field mt-1" autocomplete="name"></label>
              <label class="block text-sm font-semibold">Umur pada hari acara<input v-model="orang.umur" type="number" min="0" max="120" step="1" class="field mt-1" :placeholder="keluarga ? 'Tahun (untuk penyertaan permainan)' : 'Tahun'"></label>
              <div class="grid grid-cols-2 gap-3">
                <label v-if="keluarga && index > 0" class="block text-sm font-semibold">Hubungan *<select v-model="orang.hubungan" class="field mt-1"><option v-for="hubungan in ['Ahli','Pasangan','Anak','Tetamu']" :key="hubungan">{{ hubungan }}</option></select></label>
                <PilihSaizBaju :kids="!individu" v-if="wajibSaiz(acara)" v-model="orang.saiz_baju" />
              </div>
              <button v-if="index > 0" type="button" @click="peserta.splice(index, 1)" class="text-xs text-rose-600 font-bold">Buang peserta ini</button>
            </fieldset>
            <button v-if="!individu" type="button" @click="tambahPeserta" :disabled="peserta.length >= hadDaftar" class="secondary w-full">+ Tambah peserta</button>
            <p v-if="baki !== null" class="text-xs text-gray-500">Baki tempat: {{ baki }} orang. Tempat disahkan semasa pendaftaran dihantar.</p>
            <fieldset v-if="sukan.length" class="space-y-2"><legend class="text-sm font-bold mb-2">Pilih sukan *</legend><p class="text-xs text-gray-500">{{ Number(acara.benarkan_pelbagai_sukan) ? 'Boleh pilih lebih daripada satu.' : 'Pilih satu sahaja.' }}</p><label v-for="nama in sukan" :key="nama" class="flex gap-2 items-center text-sm"><input :type="Number(acara.benarkan_pelbagai_sukan) ? 'checkbox' : 'radio'" :checked="sukanDipilih.includes(nama)" name="sukan-acara" @change="pilihSukan(nama)">{{ nama }}</label></fieldset>
            <label class="block text-sm font-semibold">Nota kepada urusetia<textarea v-model="catatan" maxlength="2000" rows="2" class="field mt-1"></textarea></label>
            <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
              <p>{{ peserta.length }} peserta × {{ wangAcara(harga) }}</p><p class="text-xl font-black mt-1">Jumlah: {{ wangAcara(jumlah) }}</p>
              <p v-if="acara.kaedah_bayaran !== 'PERCUMA'" class="mt-1 text-xs text-gray-600">{{ acara.kaedah_bayaran === 'QR_MANUAL' ? 'Selepas daftar, bayar melalui QR dan hantar resit.' : 'Selepas daftar, teruskan bayaran melalui FPX ToyyibPay.' }}</p>
            </div>
            <button :disabled="busy || !bolehDaftar" class="primary w-full">{{ busy ? 'Menyimpan…' : acara?.kaedah_bayaran === 'PERCUMA' ? 'Sahkan pendaftaran' : 'Daftar & teruskan bayaran' }}</button>
            <p v-if="Number(acara?.wajib_yuran_tahunan) && !Number(profil?.is_paid)" class="text-xs text-rose-700">Jelaskan yuran tahunan dahulu untuk acara ini.</p>
          </form>
        </div>
      </div>
    </div>
    <div v-if="show && ajakanAktiviti" class="fixed inset-0 z-[100020] bg-black/60 flex items-center justify-center p-5" role="dialog" aria-modal="true" aria-labelledby="ajakan-aktiviti-tajuk" aria-describedby="ajakan-aktiviti-butiran" @keydown.esc.stop.prevent="tutupAjakan" @keydown.tab.prevent="tukarFokusAjakan">
      <div class="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl space-y-4">
        <div class="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-700" aria-hidden="true">
          <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6" /></svg>
        </div>
        <div class="space-y-2">
          <p class="text-xs font-bold text-emerald-700">Pendaftaran Hari Keluarga berjaya</p>
          <h2 id="ajakan-aktiviti-tajuk" class="text-xl font-black text-gray-900">Anda mahu daftar aktiviti?</h2>
          <p id="ajakan-aktiviti-butiran" class="text-sm text-gray-600">Pilih sukaneka atau permainan untuk anda dan ahli keluarga. Anda juga boleh daftar kemudian melalui butang aktiviti dalam acara ini.</p>
          <p v-if="!['DISAHKAN','PERCUMA'].includes(pendaftaran?.status_bayaran)" class="text-xs text-amber-800 bg-amber-50 rounded-xl p-3">Bayaran Hari Keluarga masih perlu dilengkapkan. Selepas memilih aktiviti, kembali ke pendaftaran untuk meneruskan bayaran.</p>
        </div>
        <div class="flex flex-col gap-2">
          <button ref="butangDaftarAktiviti" type="button" @click="teruskanAktiviti" class="primary w-full">Ya, daftar aktiviti</button>
          <button ref="butangKemudian" type="button" @click="tutupAjakan" class="secondary w-full">Kemudian</button>
        </div>
      </div>
    </div>
    <SuntingAktivitiPeserta v-if="show && bolehSunting && !paparanAktiviti" ref="popupPeserta"
      :acara="acara" :aktiviti="ringkasanPermainan" @disimpan="pesertaDisimpan"/>
  </Teleport>
  <PanelAktivitiAcara v-if="keluarga" :show="show && paparanAktiviti" :acara="acara" @tutup="tutupPanelAktiviti" />
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import api from '../../services/api';
import PanelAktivitiAcara from './PanelAktivitiAcara.vue';
import SuntingAktivitiPeserta from './SuntingAktivitiPeserta.vue';
import PilihSaizBaju from './PilihSaizBaju.vue';
import UkuranBajuKids from './UkuranBajuKids.vue';
import { hariKeluarga, acaraSukan } from '../../utils/acaraKategori.js';
import { wajibSaiz, saizProfil, saizBajuAcara } from '../../utils/acaraSaiz.js';
import { wangAcara, statusPendaftaranAcara, simpanFailAcara } from '../../utils/acaraBayaran';
const props = defineProps({ show: Boolean, acara: Object, profil: Object, semakSelepasBalik: Boolean });
const keluarga = computed(() => hariKeluarga(props.acara));
const individu = computed(() => acaraSukan(props.acara));
let pesertaKey = 0;
const emit = defineEmits(['tutup','berubah']);
const namaAhli = computed(() => [props.profil?.nama_penuh, props.profil?.nama_pegawai]
  .find(nama => typeof nama === 'string' && nama.trim())?.trim() || '');
const paparanAktiviti = ref(false), ajakanAktiviti = ref(false);
const butangAktiviti = ref(null), butangDaftarAktiviti = ref(null), butangKemudian = ref(null);
const tutupAjakan = async () => { ajakanAktiviti.value = false; await nextTick(); butangAktiviti.value?.focus(); };
const teruskanAktiviti = () => { ajakanAktiviti.value = false; paparanAktiviti.value = true; };
const tukarFokusAjakan = () => {
  (document.activeElement === butangDaftarAktiviti.value ? butangKemudian.value : butangDaftarAktiviti.value)?.focus();
};
watch(ajakanAktiviti, async value => { if (value) { await nextTick(); butangDaftarAktiviti.value?.focus(); } });
const pendaftaran = ref(null), peserta = ref([]), sukanDipilih = ref([]), catatan = ref('');
const ringkasanPermainan = ref([]), loadingRingkasan = ref(false), ralatRingkasan = ref('');
const busy = ref(false), loading = ref(false), error = ref(''), message = ref('');
const resit = ref({ file: null, rujukan: '', tarikh: '' });
const hariIni = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
const uploadBase = (import.meta.env.VITE_UPLOAD_URL || (import.meta.env.VITE_API_URL || 'http://localhost:5002/api').replace(/\/api\/?$/, '')).replace(/\/$/, '');
const qrUrl = computed(() => `${uploadBase}/uploads/images/${encodeURIComponent(pendaftaran.value?.qr_bayaran || '')}`);
function bacaSukan(value) {
  if (!individu.value) return [];
  try {
    const list = Array.isArray(value) ? value : JSON.parse(value || '[]');
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}
const sukan = computed(() => bacaSukan(props.acara?.senarai_sukan));
const sukanBerdaftar = computed(() => bacaSukan(pendaftaran.value?.sukan_dipilih));
const baki = computed(() => props.acara?.had_peserta == null ? null : Math.max(0, Number(props.acara.had_peserta) - Number(props.acara.jumlah_orang || 0)));
const hadDaftar = computed(() => Math.min(individu.value ? 1 : 100, baki.value ?? 100));
const harga = computed(() => props.acara?.kaedah_bayaran === 'PERCUMA' ? 0 : Number(props.acara?.harga_seorang || 0));
const jumlah = computed(() => Math.round(harga.value * 100) * peserta.value.length / 100);
const bolehDaftar = computed(() => !props.acara?.pendaftaran_ditutup && peserta.value.length > 0 && peserta.value.length <= hadDaftar.value
  && (!Number(props.acara?.wajib_yuran_tahunan) || Number(props.profil?.is_paid))
  && peserta.value.every((p, index) => (index === 0 ? namaAhli.value : p.nama.trim()) && (!wajibSaiz(props.acara) || saizBajuAcara.includes(p.saiz_baju))) && (!sukan.value.length || sukanDipilih.value.length));
const formatMasa = value => new Date(value.replace(' ', 'T') + 'Z').toLocaleString('ms-MY', { timeZone: 'Asia/Kuala_Lumpur' });
const tambahPeserta = () => { if (peserta.value.length < hadDaftar.value) peserta.value.push({ key: ++pesertaKey, nama: '', hubungan: 'Tetamu', saiz_baju: '', umur: '' }); };
const pilihSukan = nama => { sukanDipilih.value = Number(props.acara.benarkan_pelbagai_sukan) ? sukanDipilih.value.includes(nama) ? sukanDipilih.value.filter(s => s !== nama) : [...sukanDipilih.value, nama] : [nama]; };
const run = async action => { if (busy.value) return; busy.value = true; error.value = ''; message.value = ''; try { await action(); } catch (e) { error.value = e.response?.data?.message || e.message || 'Permintaan gagal. Sila cuba semula.'; } finally { busy.value = false; } };
const popupPeserta = ref(null);
const keluargaAktif = computed(() => keluarga.value && pendaftaran.value && !['BATAL','TAMAT_TEMPOH'].includes(pendaftaran.value.status_bayaran));
const dikunci = computed(() => !!Number(pendaftaran.value?.kunci_penyertaan));
const bolehSunting = computed(() => keluargaAktif.value && !dikunci.value);
const sunting = (orang,index) => popupPeserta.value.buka({ ...orang, id:orang.id || `legacy-${index}` },
  { id:pendaftaran.value.id, status_bayaran:pendaftaran.value.status_bayaran, nama:namaAhli.value });
const pesertaDisimpan = () => run(async () => {
  await muat();
  message.value = 'Maklumat peserta disimpan.';
  emit('berubah');
});
const namaPesertaAktiviti = id => pendaftaran.value?.peserta?.find((p,index) => (p.id || `legacy-${index}`) === id)?.nama || 'Peserta';
const muatRingkasan = async () => {
  if (!keluarga.value) return;
  const acaraId = props.acara?.id;
  const pendaftaranId = pendaftaran.value?.id;
  if (!props.show || !pendaftaranId) return;
  loadingRingkasan.value = true; ralatRingkasan.value = '';
  try {
    const { data } = await api.get(`/acara/${acaraId}/aktiviti`);
    if (props.show && Number(props.acara?.id) === Number(acaraId) && Number(pendaftaran.value?.id) === Number(pendaftaranId)) {
      ringkasanPermainan.value = data.data.aktiviti.map(a => ({ ...a, penyertaan: a.penyertaan.filter(e => Number(e.penyertaan_id) === Number(pendaftaranId)) })).filter(a => a.penyertaan.length);
    }
  } catch { if (Number(props.acara?.id) === Number(acaraId)) ralatRingkasan.value = 'Ringkasan permainan belum dapat dimuatkan. Pendaftaran acara anda telah disimpan.'; }
  finally { loadingRingkasan.value = false; }
};
const tutupPanelAktiviti = () => { paparanAktiviti.value = false; if (pendaftaran.value) run(muat); };
const muat = async () => {
  const id = props.acara.id;
  const response = await api.get(`/acara/pendaftaran/${id}`);
  if (props.show && Number(props.acara?.id) === Number(id)) { pendaftaran.value = response.data.data; await muatRingkasan(); }
};
watch(() => props.show, async value => {
  if (!value) { paparanAktiviti.value = false; ajakanAktiviti.value = false; return; }
  error.value = ''; message.value = ''; ringkasanPermainan.value = []; ralatRingkasan.value = ''; pendaftaran.value = null; catatan.value = ''; sukanDipilih.value = [];
  resit.value = { file: null, rujukan: '', tarikh: hariIni };
  peserta.value = [{ key: ++pesertaKey, nama: namaAhli.value, hubungan: 'Ahli', umur: '', saiz_baju: saizProfil(props.acara, props.profil?.saiz_baju) }];
  if (!props.acara?.pendaftaran_id && !props.semakSelepasBalik) return;
  loading.value = true;
  try {
    await muat();
    if (props.semakSelepasBalik && pendaftaran.value?.bill) { await api.post(`/acara/pendaftaran/${pendaftaran.value.id}/semak-fpx`); await muat(); emit('berubah'); }
  } catch (e) { if (e.response?.status !== 404) error.value = e.response?.data?.message || 'Gagal memuatkan pendaftaran.'; }
  finally { loading.value = false; }
});
const hantar = () => run(async () => {
  if (!bolehDaftar.value) return;
  const response = await api.post('/acara/daftar', { acara_id: props.acara.id, peserta: peserta.value.map(({ key, ...p }, index) => index === 0 ? { saiz_baju: p.saiz_baju, umur: p.umur } : p), sukan_dipilih: sukanDipilih.value, catatan: catatan.value });
  // Jangan hantar semula pendaftaran jika muat semula gagal selepas server berjaya menyimpan.
  pendaftaran.value = response.data.data;
  message.value = response.data.message;
  ajakanAktiviti.value = keluarga.value;
  emit('berubah'); await muat();
});
const bayarFpx = () => run(async () => {
  if (pendaftaran.value.bill) { await api.post(`/acara/pendaftaran/${pendaftaran.value.id}/semak-fpx`); await muat(); if (pendaftaran.value.status_bayaran === 'DISAHKAN') { emit('berubah'); return; } }
  const { data } = await api.post(`/acara/pendaftaran/${pendaftaran.value.id}/fpx`);
  const target = new URL(data.bill_url);
  if (target.protocol !== 'https:' || !['toyyibpay.com','dev.toyyibpay.com'].includes(target.hostname)) throw new Error('Pautan bayaran tidak sah.');
  window.location.href = target.href;
});
const semakFpx = () => run(async () => { await api.post(`/acara/pendaftaran/${pendaftaran.value.id}/semak-fpx`); await muat(); message.value = statusPendaftaranAcara(pendaftaran.value.status_bayaran); emit('berubah'); });
const pilihResit = event => {
  const file = event.target.files?.[0]; error.value = ''; resit.value.file = null;
  if (!file) return;
  if (!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type) || file.size > 20 * 1024 * 1024) { error.value = 'Pilih gambar atau PDF maksimum 20MB.'; event.target.value = ''; return; }
  resit.value.file = file;
};
const hantarResit = () => run(async () => {
  if (!resit.value.file) return;
  const body = new FormData(); body.append('resit', resit.value.file); body.append('rujukan_bayaran', resit.value.rujukan); body.append('tarikh_bayaran', resit.value.tarikh);
  const { data } = await api.post(`/acara/pendaftaran/${pendaftaran.value.id}/resit`, body);
  message.value = data.message; await muat(); emit('berubah'); resit.value.file = null;
});
const simpanQr = () => run(async () => { const response = await fetch(qrUrl.value); if (!response.ok) throw new Error('Gagal memuatkan QR.'); await simpanFailAcara(await response.blob(), `QR-acara-${props.acara.id}.png`); });
const muatTurunResit = () => run(async () => { const response = await api.get(`/acara/pendaftaran/${pendaftaran.value.id}/resit`, { responseType: 'blob' }); await simpanFailAcara(response.data, `resit-acara-${pendaftaran.value.id}.${pendaftaran.value.resit_mime === 'application/pdf' ? 'pdf' : 'png'}`); });
const batal = () => run(async () => { if (!confirm('Batalkan pendaftaran ini?')) return; await api.delete(`/acara/batal/${props.acara.id}`); await muat(); emit('berubah'); });
let appListener, disposed = false;
const semakApabilaKembali = () => {
  if (props.show && !loading.value && !busy.value && pendaftaran.value?.bill && pendaftaran.value.status_bayaran !== 'DISAHKAN') semakFpx();
};
const apabilaKelihatan = () => { if (document.visibilityState === 'visible') semakApabilaKembali(); };
onMounted(async () => {
  document.addEventListener('visibilitychange', apabilaKelihatan);
  try {
    const { Capacitor } = await import('@capacitor/core');
    if (Capacitor.isNativePlatform()) {
      const { App } = await import('@capacitor/app');
      const listener = await App.addListener('appStateChange', ({ isActive }) => { if (isActive) semakApabilaKembali(); });
      if (disposed) await listener.remove(); else appListener = listener;
    }
  } catch { /* Butang semak status kekal tersedia jika listener platform tidak disokong. */ }
});
onBeforeUnmount(() => { disposed = true; document.removeEventListener('visibilitychange', apabilaKelihatan); void appListener?.remove(); });
</script>

<style scoped>
.field { width: 100%; padding: 11px 12px; border: 1px solid #d1d5db; border-radius: 12px; font-size: 14px; background: #fff; color: #111827; }
.field:focus { outline: 2px solid #a7f3d0; border-color: #047857; }
.primary,.secondary { padding: 12px 16px; border-radius: 12px; font-size: 14px; font-weight: 700; }
.primary { background: #0f4c3a; color: #fff; }.secondary { background: #f1f5f9; color: #334155; }
button:disabled { opacity: .45; cursor: not-allowed; }
</style>
