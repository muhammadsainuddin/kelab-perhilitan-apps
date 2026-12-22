<template>
  <section class="space-y-4" aria-label="Laporan peserta acara dan sukaneka">
    <LaporanSaizBaju v-if="adaBaju" :acara="acara || data.acara" :laporan="laporan" :penapis="penapisLabel"
      @reset="reset" @sah="filters.bayaran = 'sah'" @sibuk="$emit('sibuk', $event)" @disimpan="$emit('saiz-disimpan')"/>
    <div class="report-card space-y-3">
      <div class="flex flex-wrap justify-between items-start gap-3"><div><h3 class="font-black text-lg text-slate-900">Laporan peserta &amp; rumusan</h3><p class="text-sm text-slate-500 mt-1">Keseluruhan acara: {{ keseluruhan.rumusan.orang }} orang · {{ keseluruhan.rumusan.pendaftaran }} pendaftaran · {{ keseluruhan.rumusan.ptj }} PTJ</p></div><button v-if="adaPenapis" type="button" @click="reset" class="secondary">Reset penapis</button></div>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <label class="label">Cari nama peserta / pendaftar<input v-model="filters.carian" type="search" class="field" placeholder="Contoh: Ahmad"></label>
        <label class="label">PTJ pendaftar<select v-model="filters.ptj" class="field"><option value="">Semua PTJ</option><option v-for="p in pilihanPtj" :key="p.key" :value="p.key">{{ p.nama }}</option></select></label>
        <label class="label">Status bayaran acara<select v-model="filters.bayaran" class="field"><option value="">Semua status</option><option value="sah">Disahkan / percuma</option><option value="belum">Belum disahkan</option></select></label>
        <label class="label">Penyertaan aktiviti<select v-model="filters.penyertaan" class="field"><option value="">Semua peserta acara</option><option value="ada">Menyertai aktiviti</option><option value="tiada">Acara sahaja (tiada aktiviti)</option></select></label>
        <label class="label">Jenis aktiviti<select v-model="filters.aktiviti" @change="pilihAktiviti" class="field"><option value="">Semua aktiviti</option><option v-for="a in keseluruhan.aktiviti" :key="a.id" :value="String(a.id)">{{ a.nama }}</option></select></label>
        <label v-if="subPermainan?.length" class="label">Permainan sukaneka<select v-model="filters.sub" class="field"><option value="">Semua permainan sukaneka</option><option v-for="s in subPermainan" :key="s">{{ s }}</option></select></label>
      </div>
      <p class="text-xs text-slate-500">PTJ keluarga ikut PTJ ahli yang mendaftarkan mereka. Angka ini ialah pendaftaran; kehadiran pada hari acara belum disahkan.</p>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-3 gap-3">
      <div v-for="stat in stats" :key="stat.label" class="report-card !p-4"><p class="text-xs text-slate-500">{{ stat.label }}</p><p class="text-2xl font-black text-emerald-900 mt-1">{{ stat.value }}</p><p class="text-xs text-slate-500 mt-1">{{ stat.note }}</p></div>
    </div>
    <p v-if="adaPenapis" role="status" class="rounded-xl bg-blue-50 text-blue-900 p-3 text-sm">Rumusan, jadual dan cetakan mengikut penapis: {{ penapisLabel.join(' · ') }}.</p>
    <p v-if="laporan.rumusan.belumLengkap" class="rounded-xl bg-amber-50 text-amber-900 p-3 text-sm">Butiran {{ laporan.rumusan.belumLengkap }} peserta belum lengkap. Mereka masih dikira dalam jumlah orang dan ditandakan dalam jadual.</p>

    <div class="report-card flex flex-wrap items-end gap-3">
      <label class="label flex-1 min-w-52">Kandungan cetakan<select v-model="modCetak" class="field"><option v-if="aktivitiDipilih" value="aktiviti">Senarai kehadiran · {{ filters.sub || aktivitiDipilih.nama }}</option><option value="semua">Laporan lengkap (rumusan, acara &amp; sukaneka)</option><option v-if="adaBaju" value="saiz">Saiz baju untuk pembekal (tanpa nama)</option><option value="acara">Rumusan &amp; senarai peserta acara</option><option value="sukaneka">Rumusan &amp; senarai setiap sukaneka</option><option value="rumusan">Rumusan PTJ &amp; permainan sahaja</option></select></label>
      <button type="button" @click="cetak" class="primary">Cetak / Simpan PDF</button>
      <p class="w-full text-xs text-slate-500">Cetakan A4 {{ modCetak === 'saiz' ? 'potret' : 'landskap' }} mengikut penapis semasa. Pilih “Simpan sebagai PDF” pada dialog cetakan jika diperlukan.</p>
      <p v-if="ralatCetak" role="alert" class="w-full text-sm text-rose-700">{{ ralatCetak }}</p>
    </div>

    <nav class="flex flex-wrap gap-2" aria-label="Jenis jadual laporan"><button v-for="item in tabs" :key="item.id" type="button" @click="tab = item.id" :aria-pressed="tab === item.id" :class="tab === item.id ? 'primary' : 'secondary'">{{ item.label }}</button></nav>

    <section v-if="tab === 'acara'" class="report-card space-y-3">
      <h4 class="font-black">Senarai peserta acara · {{ laporan.rumusan.orang }} orang</h4><p class="text-xs text-slate-500">Satu baris untuk setiap peserta bernama. Pendaftaran lama yang belum lengkap ditunjukkan bersama bilangan orang.</p>
      <div class="table-scroll" role="region" aria-label="Jadual peserta acara" tabindex="0"><table><caption class="sr-only">Peserta acara mengikut penapis semasa</caption><thead><tr><th>No.</th><th>Nama peserta</th><th>Hubungan / Umur</th><th>Bil. orang</th><th>Pendaftar</th><th>PTJ</th><th>Bayaran acara</th><th>Permainan disertai</th><th>Aksi</th></tr></thead><tbody>
        <tr v-for="(p,index) in laporan.peserta" :key="p.key"><td>{{ index+1 }}</td><td class="font-bold"><span :class="!p.lengkap ? 'text-amber-800' : ''">{{ p.nama }}</span><span v-if="adaBaju" class="block text-xs font-normal text-emerald-800">{{ p.saiz_baju || 'Saiz belum diisi' }}</span></td><td>{{ p.hubungan }}<span class="block text-xs text-slate-500">{{ p.umur == null ? 'Umur belum diisi' : `${p.umur} tahun` }}</span></td><td>{{ p.bilangan }}</td><td>{{ p.pendaftar }}<span class="block text-xs text-slate-500">#{{ p.pendaftaran_id }}</span></td><td>{{ p.ptj }}</td><td><span :class="bayaranSah(p.status_bayaran) ? 'text-emerald-800' : 'text-amber-800'">{{ statusPendaftaranAcara(p.status_bayaran) }}</span></td><td><ul v-if="p.permainan.length" class="space-y-1"><li v-for="e in p.permainan" :key="e.aktiviti_id">{{ e.aktiviti }}<span v-if="e.sub_sukaneka?.length" class="block text-xs text-emerald-800">{{ e.sub_sukaneka.join(", ") }}</span><span v-if="e.pasukan" class="block text-xs text-slate-500">Pasukan {{ e.pasukan }}</span></li></ul><span v-else class="text-slate-500">Acara sahaja</span></td><td><button type="button" @click="$emit('urus',p.pendaftaran_id)" class="text-xs font-bold text-emerald-800 underline">Urus keluarga</button></td></tr>
        <tr v-if="!laporan.peserta.length"><td colspan="9" class="empty">Tiada peserta sepadan dengan penapis.</td></tr>
      </tbody><tfoot><tr><th colspan="3">Jumlah orang</th><th>{{ laporan.rumusan.orang }}</th><td colspan="5">{{ laporan.rumusan.pendaftaran }} pendaftaran · {{ laporan.rumusan.ptj }} PTJ</td></tr></tfoot></table></div>
    </section>

    <section v-if="tab === 'sukaneka'" class="report-card space-y-3">
      <h4 class="font-black">Peserta sukaneka · {{ laporan.rumusan.pesertaPermainan }} orang berbeza</h4><p class="text-xs text-slate-500">{{ laporan.rumusan.penyertaan }} penyertaan. Nama yang menyertai beberapa permainan disenaraikan sekali bagi setiap permainan.</p>
      <div class="table-scroll" role="region" aria-label="Jadual peserta sukaneka" tabindex="0"><table><caption class="sr-only">Peserta bagi setiap permainan mengikut penapis semasa</caption><thead><tr><th>No.</th><th>Permainan</th><th>Nama peserta</th><th>Hubungan / Umur</th><th>Pendaftar</th><th>PTJ</th><th>Pasukan</th><th>Bayaran acara</th><th>Keputusan</th></tr></thead><tbody>
        <tr v-for="(p,index) in laporan.penyertaan" :key="p.key"><td>{{ index+1 }}</td><td class="font-bold">{{ p.aktiviti }}<span v-if="p.sub_sukaneka?.length" class="block text-xs text-emerald-800">{{ p.sub_sukaneka.join(", ") }}</span></td><td>{{ p.nama }}</td><td>{{ p.hubungan }}<span class="block text-xs text-slate-500">{{ p.umur == null ? '-' : `${p.umur} tahun` }}</span></td><td>{{ p.pendaftar }}</td><td>{{ p.ptj }}</td><td>{{ p.pasukan || '-' }}</td><td>{{ statusPendaftaranAcara(p.status_bayaran) }}</td><td>{{ p.kedudukan ? `Tempat ${p.kedudukan}` : 'Belum ditetapkan' }}</td></tr>
        <tr v-if="!laporan.penyertaan.length"><td colspan="9" class="empty">Belum ada penyertaan permainan sepadan.</td></tr>
      </tbody></table></div>
    </section>

    <template v-if="tab === 'rumusan'">
      <section class="report-card space-y-3"><h4 class="font-black">Rumusan mengikut PTJ</h4><p class="text-xs text-slate-500">PTJ belum ditetapkan ditunjukkan berasingan dan tidak termasuk dalam jumlah PTJ.</p>
        <div class="table-scroll" role="region" aria-label="Rumusan peserta mengikut PTJ" tabindex="0"><table><thead><tr><th>PTJ</th><th>Pendaftaran</th><th>Peserta acara</th><th>Peserta sukaneka</th><th>Penyertaan permainan</th><th>Disahkan / percuma</th><th>Belum disahkan</th></tr></thead><tbody><tr v-for="p in laporan.ptj" :key="p.key"><td class="font-bold">{{ p.nama }}</td><td>{{ p.pendaftaran }}</td><td>{{ p.orang }}</td><td>{{ p.pesertaPermainan }}</td><td>{{ p.penyertaan }}</td><td>{{ p.disahkan }}</td><td>{{ p.belumDisahkan }}</td></tr><tr v-if="!laporan.ptj.length"><td colspan="7" class="empty">Tiada rekod sepadan.</td></tr></tbody><tfoot><tr><th>Jumlah</th><th>{{ laporan.rumusan.pendaftaran }}</th><th>{{ laporan.rumusan.orang }}</th><th>{{ laporan.rumusan.pesertaPermainan }}</th><th>{{ laporan.rumusan.penyertaan }}</th><th>{{ laporan.rumusan.disahkan }}</th><th>{{ laporan.rumusan.belumDisahkan }}</th></tr></tfoot></table></div>
      </section>
      <section class="report-card space-y-3"><h4 class="font-black">Rumusan setiap permainan</h4>
        <div class="table-scroll" role="region" aria-label="Rumusan setiap permainan" tabindex="0"><table><thead><tr><th>Permainan</th><th>Peserta</th><th>PTJ</th><th>Pasukan</th><th>Masa</th><th>Lokasi</th></tr></thead><tbody><tr v-for="a in laporan.aktiviti" :key="a.id"><td class="font-bold">{{ a.nama }}</td><td>{{ a.jumlah }}</td><td>{{ a.ptj }}</td><td>{{ a.jenis === 'PASUKAN' ? a.pasukanJumlah : '-' }}</td><td>{{ formatMasa(a.masa) }}</td><td>{{ a.lokasi || '-' }}</td></tr><tr v-if="!laporan.aktiviti.length"><td colspan="6" class="empty">Belum ada permainan.</td></tr></tbody></table></div>
      </section>
      <div class="report-card text-sm text-slate-600 space-y-2"><p>Dewasa (18 tahun ke atas): <strong>{{ laporan.rumusan.dewasa }}</strong> · Kanak-kanak: <strong>{{ laporan.rumusan.kanak }}</strong> · Umur belum diisi: <strong>{{ laporan.rumusan.umurBelumDiisi }}</strong></p><p>Peserta tanpa PTJ: <strong>{{ laporan.rumusan.tanpaPtj }}</strong> orang.</p></div>
    </template>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { binaLaporanPeserta, cetakLaporanPeserta, keyPtj, namaPtj, bayaranSah } from '../../utils/acaraLaporan.js';
import { statusPendaftaranAcara } from '../../utils/acaraBayaran.js';
import { wajibSaiz } from '../../utils/acaraSaiz.js';
import LaporanSaizBaju from './LaporanSaizBaju.vue';
const props = defineProps({ data:{type:Object,required:true}, acara:Object });
defineEmits(['urus','saiz-disimpan','sibuk']);
const initial = () => ({carian:'',ptj:'',bayaran:'',penyertaan:'',aktiviti:'',sub:''});
const filters = reactive(initial());
const tab=ref('acara'),modCetak=ref('semua'),ralatCetak=ref('');
const tabs=[{id:'acara',label:'Jadual peserta acara'},{id:'sukaneka',label:'Jadual peserta sukaneka'},{id:'rumusan',label:'Rumusan PTJ & permainan'}];
const keseluruhan=computed(()=>binaLaporanPeserta(props.data));
const aktivitiDipilih=computed(()=>keseluruhan.value.aktiviti.find(a=>String(a.id)===filters.aktiviti));
const subPermainan=computed(()=>aktivitiDipilih.value?.sub_sukaneka);
function pilihAktiviti() {
  filters.sub = '';
  if (filters.aktiviti && filters.penyertaan === 'tiada') filters.penyertaan = '';
  if (modCetak.value !== 'saiz') modCetak.value = filters.aktiviti ? 'aktiviti' : 'semua';
}
const adaBaju=computed(()=>wajibSaiz(props.acara || props.data.acara) || keseluruhan.value.peserta.some(p => p.saiz_baju));
const laporan=computed(()=>binaLaporanPeserta(props.data,filters));
const adaPenapis=computed(()=>Object.values(filters).some(Boolean));
const pilihanPtj=computed(()=>[...new Map((props.data.pendaftaran||[]).map(p=>[keyPtj(p),{key:keyPtj(p),nama:namaPtj(p)}])).values()].sort((a,b)=>a.nama.localeCompare(b.nama,'ms')));
const stats=computed(()=>{const r=laporan.value.rumusan;return [
  {label:'Peserta acara',value:r.orang,note:`${r.pendaftaran} pendaftaran`},
  {label:'PTJ terlibat',value:r.ptj,note:r.tanpaPtj?`${r.tanpaPtj} orang belum ada PTJ`:'Mengikut PTJ pendaftar'},
  {label:'Peserta sukaneka',value:r.pesertaPermainan,note:'Orang berbeza, dikira sekali'},
  {label:'Penyertaan permainan',value:r.penyertaan,note:'Semua permainan dalam skop'},
  {label:'Acara sahaja',value:r.acaraSahaja,note:'Tidak menyertai permainan'},
  {label:'Bayaran belum disahkan',value:r.belumDisahkan,note:`${r.disahkan} orang disahkan / percuma`}
];});
const penapisLabel=computed(()=>{
  const labels=[];
  if(filters.carian.trim())labels.push(`Carian: ${filters.carian.trim()}`);
  if(filters.ptj)labels.push(`PTJ: ${pilihanPtj.value.find(p=>p.key===filters.ptj)?.nama||'Belum ditetapkan'}`);
  if(filters.bayaran)labels.push(filters.bayaran==='sah'?'Bayaran disahkan / percuma':'Bayaran belum disahkan');
  if(filters.penyertaan)labels.push(filters.penyertaan==='ada'?'Peserta permainan':'Acara sahaja');
  if(filters.aktiviti)labels.push(`Aktiviti: ${keseluruhan.value.aktiviti.find(a=>String(a.id)===String(filters.aktiviti))?.nama||filters.aktiviti}`);
  if(filters.sub)labels.push(filters.sub);
  return labels;
});
const reset=()=>{Object.assign(filters,initial());if(modCetak.value==='aktiviti')modCetak.value='semua';ralatCetak.value='';};
function cetak() {
  ralatCetak.value = '';
  const aktiviti = aktivitiDipilih.value;
  const senarai = modCetak.value === 'aktiviti' && aktiviti;
  const penapis = senarai ? penapisLabel.value.filter(v => !v.startsWith('Aktiviti:') && v !== filters.sub) : penapisLabel.value;
  try {
    cetakLaporanPeserta({
      acara:props.acara || props.data.acara, laporan:laporan.value, penapis, mod:modCetak.value,
      aktiviti, sub:filters.sub, tajuk:[aktiviti?.nama, filters.sub].filter(Boolean).join(' · ')
    });
  } catch (e) { ralatCetak.value = e.message || 'Cetakan gagal. Cuba semula.'; }
}
const formatMasa=value=>value?new Date(value+'+08:00').toLocaleString('ms-MY',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'}):'Belum ditetapkan';
</script>

<style scoped>
.report-card{background:white;border:1px solid #e2e8f0;border-radius:16px;padding:18px}.label{display:block;font-size:13px;font-weight:600;color:#334155}.field{display:block;width:100%;padding:11px 12px;border:1px solid #cbd5e1;border-radius:10px;background:white;color:#0f172a;font-size:14px;margin-top:6px}.field:focus{outline:2px solid #a7f3d0;border-color:#047857}.primary,.secondary{padding:12px 14px;border-radius:10px;font-size:13px;font-weight:700}.primary{background:#0f4c3a;color:white}.secondary{background:#f1f5f9;color:#334155}.table-scroll{overflow-x:auto;border:1px solid #e2e8f0;border-radius:12px}table{width:100%;min-width:850px;border-collapse:collapse;font-size:12px;text-align:left}th,td{padding:12px;border-bottom:1px solid #e2e8f0;vertical-align:top;max-width:260px;overflow-wrap:anywhere}thead,tfoot{background:#f1f5f9;color:#334155}tbody tr:nth-child(even){background:#f8fafc}tbody tr:hover{background:#f0fdf4}.empty{text-align:center;padding:24px;color:#64748b}
</style>
