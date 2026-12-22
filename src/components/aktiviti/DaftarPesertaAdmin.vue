<template>
  <section class="card space-y-5" aria-label="Pendaftaran peserta oleh urusetia">
    <div v-if="keluarga"><p class="text-xs font-bold text-emerald-700">Pendaftaran hari kejadian</p><h3 class="text-lg font-black text-slate-900">Daftarkan peserta &amp; keluarga</h3><p class="text-sm text-slate-500 mt-1">Cari ahli, isi nama keluarga yang hadir, kemudian teruskan pendaftaran sukaneka.</p></div>
    <div v-else>
      <h3 class="text-lg font-semibold">{{ individu ? 'Daftar atlet' : 'Daftar peserta' }}</h3>
      <p class="text-sm text-slate-600">{{ individu ? 'Cari ahli dan pilih sukan untuk pendaftaran individu.' : 'Cari ahli untuk mendaftar ke program ini.' }}</p>
    </div>
    <p v-if="error" ref="errorNotice" tabindex="-1" role="alert" class="notice bg-rose-50 text-rose-800">{{ error }}</p>
    <template v-if="disimpan">
      <div class="notice bg-emerald-50 text-emerald-900 space-y-2"><h4 class="font-black">Pendaftaran berjaya disimpan</h4><p>{{ ahli?.nama_pegawai }} · Pendaftaran #{{ disimpan.id }} · {{ disimpan.bilangan_orang }} orang</p><p class="font-bold">{{ statusPendaftaranAcara(disimpan.status_bayaran) }}</p><ul class="space-y-1"><li v-for="p in disimpan.peserta" :key="p.id">{{ p.nama }} · {{ p.hubungan }}<span v-if="p.umur != null"> · {{ p.umur }} tahun</span></li></ul></div>
      <p v-if="disimpan.status_bayaran !== 'PERCUMA'" class="notice bg-amber-50 text-amber-900">Jumlah bayaran: <strong>{{ wangAcara(disimpan.jumlah_bayaran) }}</strong>. Ahli boleh buka Pendaftaran Saya dalam apps untuk melengkapkan bayaran {{ disimpan.kaedah_bayaran_snapshot === 'QR_MANUAL' ? 'QR dan menghantar resit' : 'FPX' }}. Pendaftaran ini belum mengesahkan penerimaan bayaran.</p>
      <p class="text-sm text-slate-600">Nama peserta sudah direkodkan dalam senarai acara dan laporan PTJ. <span v-if="keluarga">Pilih sukaneka secara berasingan untuk peserta yang mahu bermain.</span></p>
      <div class="flex flex-wrap gap-2"><button v-if="keluarga" type="button" @click="$emit('urus',disimpan.id)" :disabled="syncing" class="primary">Teruskan daftar sukaneka</button><button type="button" @click="$emit('laporan')" :disabled="syncing" class="secondary">Lihat dalam laporan</button><button type="button" @click="reset" :disabled="syncing" class="secondary">Daftar ahli lain</button></div>
    </template>
    <template v-else>
      <p v-if="acaraSelesai" class="notice bg-amber-50 text-amber-900">Acara ini telah selesai. Pendaftaran baharu tidak dibenarkan.</p>
      <template v-else>
        <form v-if="!ahli" @submit.prevent="cari" class="space-y-3">
          <label class="block text-sm font-bold">1. Cari ahli berdaftar<div class="flex gap-2 mt-2"><input v-model="carian" @input="jadualCari" maxlength="150" type="search" class="field" placeholder="Nama, no. ahli atau no. KP" aria-label="Cari ahli"><button :disabled="searching || carian.trim().length < 2" class="secondary">{{ searching ? 'Mencari...' : 'Cari' }}</button></div></label>
          <p class="text-xs text-slate-500">Masukkan sekurang-kurangnya 2 aksara. <span v-if="keluarga">Pasangan, anak dan tetamu didaftarkan di bawah ahli yang dipilih.</span></p>
          <div v-if="hasil.length" class="space-y-2"><button v-for="p in hasil" :key="p.no_kp" type="button" @click="pilih(p)" class="w-full text-left border border-slate-200 hover:border-emerald-400 rounded-xl p-3"><span class="font-bold text-sm block">{{ p.nama_pegawai }}</span><span class="text-xs text-slate-500 block">{{ p.no_ahli ? `Ahli ${p.no_ahli}` : p.no_kp }} · {{ p.penempatan || 'PTJ belum ditetapkan' }}</span><span v-if="Number(p.sudah_daftar)" class="text-xs font-bold text-emerald-800 block mt-1">Sudah berdaftar · Buka penyertaan sedia ada</span><span v-else class="text-xs font-semibold text-slate-500 block mt-1">Pilih untuk daftar acara</span></button></div>
          <p v-else-if="searched && !searching" class="notice bg-slate-50 text-slate-600">Tiada ahli sepadan. Cuba nama atau nombor ahli yang lain.</p>
        </form>
        <form v-else @submit.prevent="daftar" class="space-y-4">
          <div class="rounded-xl bg-emerald-50 p-4 space-y-1"><div class="flex items-start justify-between gap-2"><h4 class="font-bold text-emerald-900">{{ ahli.nama_pegawai }}</h4><button type="button" @click="tukarAhli" :disabled="busy || syncing" class="text-xs font-bold text-emerald-800 underline">Tukar ahli</button></div><p class="text-xs text-emerald-800">{{ ahli.penempatan || 'PTJ belum ditetapkan' }}</p><p v-if="!Number(ahli.is_paid)" class="text-xs text-amber-800">Yuran tahunan ahli belum selesai. Pendaftaran ini dibuat oleh urusetia.</p></div>
          <h4 class="font-bold">2. Maklumat peserta yang hadir</h4>
          <UkuranBajuKids v-if="!individu && wajibSaiz(acara)" />
          <fieldset v-for="(p,index) in peserta" :key="p.key" class="border border-slate-200 rounded-xl p-4 space-y-3">
            <legend class="text-sm font-bold px-1">{{ index === 0 ? 'Ahli yang dipilih' : `Peserta ${index+1}` }}</legend>
            <p v-if="index === 0" class="text-sm font-bold text-slate-800">{{ ahli.nama_pegawai }}</p><label v-else class="block text-sm font-semibold">Nama penuh *<input v-model="p.nama" maxlength="150" required class="field mt-1"></label>
            <div class="grid sm:grid-cols-3 gap-3"><label v-if="keluarga && index > 0" class="text-sm font-semibold">Hubungan *<select v-model="p.hubungan" required class="field mt-1"><option v-for="h in ['Pasangan','Anak','Tetamu','Ahli']" :key="h" :value="h">{{ h }}</option></select></label><label class="text-sm font-semibold">Umur pada hari acara<input v-model="p.umur" type="number" min="0" max="120" step="1" class="field mt-1" placeholder="Tahun"></label><PilihSaizBaju :kids="!individu" v-if="wajibSaiz(acara)" v-model="p.saiz_baju" /></div>
            <button v-if="index > 0" type="button" @click="peserta.splice(index,1)" :disabled="busy || syncing" class="text-xs text-rose-700 font-bold">Buang peserta ini</button>
          </fieldset>
          <button v-if="!individu" type="button" @click="tambah" :disabled="busy || syncing || peserta.length >= 100" class="secondary">{{ keluarga ? '+ Tambah pasangan / anak / tetamu' : '+ Tambah peserta' }}</button>
          <p class="text-xs text-slate-500"><span v-if="keluarga">Umur diperlukan untuk menyertai sukaneka.</span> Kuota acara disemak semasa pendaftaran disimpan.</p>
          <fieldset v-if="sukan.length" class="space-y-2"><legend class="font-bold text-sm mb-2">Sukan acara *</legend><p class="text-xs text-slate-500">{{ Number(acara.benarkan_pelbagai_sukan) ? 'Boleh pilih beberapa sukan.' : 'Pilih satu sukan.' }}</p><label v-for="nama in sukan" :key="nama" class="flex gap-2 items-center text-sm"><input :type="Number(acara.benarkan_pelbagai_sukan) ? 'checkbox' : 'radio'" :checked="sukanDipilih.includes(nama)" name="sukan-admin" @change="pilihSukan(nama)">{{ nama }}</label></fieldset>
          <label class="block text-sm font-semibold">Catatan urusetia<textarea v-model="catatan" maxlength="2000" rows="2" class="field mt-1" placeholder="Contoh: Peserta hadir dan belum mendaftar dalam apps"></textarea></label>
          <div class="notice bg-slate-50 text-slate-700 space-y-1"><p>{{ peserta.length }} orang × {{ wangAcara(harga) }}</p><p class="text-xl font-black">Jumlah: {{ wangAcara(jumlah) }}</p><p class="text-xs">{{ acara.kaedah_bayaran === 'PERCUMA' ? 'Acara percuma. Pendaftaran akan disahkan selepas disimpan.' : 'Bayaran mengikut kaedah acara. Status kekal menunggu bayaran sehingga disahkan.' }}</p></div>
          <button :disabled="busy || syncing || !bolehDaftar" class="primary w-full">{{ busy ? 'Mendaftarkan peserta...' : '3. Simpan pendaftaran acara' }}</button>
        </form>
      </template>
    </template>
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import api from '../../services/api';
import PilihSaizBaju from './PilihSaizBaju.vue';
import UkuranBajuKids from './UkuranBajuKids.vue';
import { hariKeluarga, acaraSukan } from '../../utils/acaraKategori.js';
import { wajibSaiz, saizProfil, saizBajuAcara } from '../../utils/acaraSaiz.js';
import { wangAcara, statusPendaftaranAcara } from '../../utils/acaraBayaran.js';
const props=defineProps({acara:{type:Object,required:true},syncing:Boolean});
const keluarga = computed(() => hariKeluarga(props.acara));
const individu = computed(() => acaraSukan(props.acara));
let pesertaKey = 0;
const emit=defineEmits(['disimpan','urus','laporan','sibuk']);
const carian=ref(''),hasil=ref([]),ahli=ref(null),peserta=ref([]),sukanDipilih=ref([]),catatan=ref(''),disimpan=ref(null);
const searching=ref(false),searched=ref(false),busy=ref(false),error=ref(''),errorNotice=ref(null);
let timer,searchVersion=0;
const hariIni=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
const acaraSelesai=computed(()=>!['AKTIF','TUTUP'].includes(props.acara?.status)||((props.acara.tarikh_tamat||props.acara.tarikh_acara)&&(props.acara.tarikh_tamat||props.acara.tarikh_acara)<hariIni()));
const harga=computed(()=>props.acara.kaedah_bayaran==='PERCUMA'?0:Number(props.acara.harga_seorang||0));
const jumlah=computed(()=>Math.round(harga.value*100)*peserta.value.length/100);
const sukan=computed(()=>{if(!individu.value)return [];try{const value=props.acara.senarai_sukan;const list=Array.isArray(value)?value:JSON.parse(value||'[]');return Array.isArray(list)?list:[];}catch{return [];}});
const bolehDaftar=computed(()=>ahli.value&&peserta.value.length>0&&peserta.value.every((p,i)=>(i===0||p.nama.trim())&&(!wajibSaiz(props.acara) || saizBajuAcara.includes(p.saiz_baju)))&&(!sukan.value.length||sukanDipilih.value.length));
const cari=async()=>{
  clearTimeout(timer);const query=carian.value.trim();const version=++searchVersion;
  if(query.length<2){hasil.value=[];searched.value=false;searching.value=false;return;}
  searching.value=true;error.value='';
  try{const response=await api.get('/acara/admin/cari-ahli',{params:{q:query,acara_id:props.acara.id}});if(version===searchVersion){hasil.value=response.data.data||[];searched.value=true;}}
  catch(e){if(version===searchVersion){hasil.value=[];error.value=e.response?.data?.message||'Carian ahli gagal. Cuba semula.';}}
  finally{if(version===searchVersion)searching.value=false;}
};
const jadualCari=()=>{clearTimeout(timer);searchVersion++;searching.value=false;hasil.value=[];searched.value=false;timer=setTimeout(cari,350);};
const baru=()=>({key:++pesertaKey,nama:'',hubungan:keluarga.value?'Anak':'Tetamu',umur:'',saiz_baju:''});
const pilih=p=>{clearTimeout(timer);searchVersion++;if(Number(p.sudah_daftar)){emit('urus',p.pendaftaran_id);return;}ahli.value=p;peserta.value=[{...baru(),nama:p.nama_pegawai,hubungan:'Ahli',saiz_baju:saizProfil(props.acara,p.saiz_baju)}];error.value='';};
const tambah=()=>{if(!individu.value && peserta.value.length<100)peserta.value.push(baru());};
const pilihSukan=nama=>{sukanDipilih.value=Number(props.acara.benarkan_pelbagai_sukan)?sukanDipilih.value.includes(nama)?sukanDipilih.value.filter(s=>s!==nama):[...sukanDipilih.value,nama]:[nama];};
const tukarAhli=()=>{ahli.value=null;peserta.value=[];sukanDipilih.value=[];error.value='';hasil.value=[];searched.value=false;};
const reset=()=>{tukarAhli();disimpan.value=null;carian.value='';catatan.value='';};
const daftar=async()=>{
  if(busy.value||props.syncing||!bolehDaftar.value)return;
  busy.value=true;emit('sibuk',true);error.value='';
  try{
    const response=await api.post('/acara/admin/tambah-peserta',{acara_id:props.acara.id,no_kp:ahli.value.no_kp,peserta:peserta.value.map(({key,...p},i)=>i===0?{umur:p.umur,saiz_baju:p.saiz_baju}:p),sukan_dipilih:sukanDipilih.value,catatan:catatan.value});
    // Rekod telah tersimpan; jangan hantar semula jika muat semula laporan gagal.
    disimpan.value=response.data.data;emit('disimpan',response.data.data);
  }catch(e){error.value=e.response?.data?.message||'Pendaftaran gagal. Cuba semula.';await nextTick();errorNotice.value?.focus();}
  finally{busy.value=false;emit('sibuk',false);}
};
onBeforeUnmount(()=>{clearTimeout(timer);searchVersion++;});
</script>

<style scoped>
.card{background:white;border:1px solid #e2e8f0;border-radius:18px;padding:20px}.field{display:block;width:100%;padding:11px 12px;border:1px solid #cbd5e1;border-radius:10px;background:white;color:#0f172a;font-size:14px}.field:focus{outline:2px solid #a7f3d0;border-color:#047857}.notice{padding:14px;border-radius:12px;font-size:14px}.primary,.secondary{padding:12px 14px;border-radius:10px;font-size:13px;font-weight:700}.primary{background:#0f4c3a;color:white}.secondary{background:#f1f5f9;color:#334155}button:disabled{opacity:.5;cursor:not-allowed}
</style>
