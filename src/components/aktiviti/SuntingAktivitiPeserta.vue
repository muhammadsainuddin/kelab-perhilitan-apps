<template>
  <dialog ref="dialog" aria-labelledby="tajuk-aktiviti-peserta" @cancel="jikaSibuk" @close="peserta = null">
    <form v-if="peserta" @submit.prevent="simpan">
      <header>
        <h3 id="tajuk-aktiviti-peserta">Kemas kini peserta</h3>
        <button type="button" aria-label="Tutup" @click="dialog.close()" :disabled="sibuk"><AdminIcon name="close"/></button>
      </header>
      <div class="body">
        <div class="profile">
          <span>Pendaftaran #{{ peserta.pendaftaran_id }}<template v-if="peserta.pendaftar"> · {{ peserta.pendaftar }}</template></span>
          <span>{{ statusPendaftaranAcara(peserta.status_bayaran) }}</span>
        </div>
        <fieldset class="details" :disabled="sibuk">
          <label class="full">Nama peserta *
            <input v-model="butiran.nama" maxlength="150" required autocomplete="off">
          </label>
          <label>Hubungan *
            <select v-model="butiran.hubungan" required>
              <option disabled value="">Pilih hubungan</option>
              <option v-for="h in ['Ahli','Pasangan','Anak','Tetamu']" :key="h">{{ h }}</option>
            </select>
          </label>
          <label>Umur (tahun){{ wajibUmur ? ' *' : '' }}
            <input type="number" v-model="umur" min="0" max="120" step="1" :required="wajibUmur" inputmode="numeric" placeholder="0–120">
          </label>
          <PilihSaizBaju v-model="butiran.saiz_baju"/>
        </fieldset>
        <p class="note">Umur pada hari acara. Isi 0 bagi bayi bawah setahun. Perubahan hanya untuk acara ini.</p>
        <UkuranBajuKids v-if="butiran.saiz_baju.startsWith('Kids ')"/>
        <template v-if="admin">
          <h4>Aktiviti <span>{{ jumlah }} dipilih</span></h4>
          <p v-if="!pilihan.length">Tambah aktiviti melalui tetapan aktiviti dahulu.</p>
          <fieldset v-for="item in pilihan" :key="item.a.id" :disabled="sibuk || item.kunci" :class="{ selected:item.sertai }">
            <label class="main">
              <input type="checkbox" v-model="item.sertai" :aria-label="item.a.nama">
              <span>{{ item.a.nama }}</span>
              <small v-if="item.kunci">Keputusan direkodkan</small>
              <small v-else-if="item.a.umur_min > 0 || item.a.umur_max < 120">{{ item.a.umur_min }}–{{ item.a.umur_max }} tahun</small>
              <small v-else-if="item.a.status === 'TUTUP'">Ditutup untuk ahli</small>
            </label>
            <template v-if="item.sertai">
              <label v-if="item.a.jenis === 'PASUKAN'" class="team">Nama pasukan
                <input v-model.trim="item.pasukan" required maxlength="100" :list="'pasukan-peserta-' + item.a.id">
                <datalist :id="'pasukan-peserta-' + item.a.id"><option v-for="t in item.a.pasukan" :key="t.nama" :value="t.nama">{{ t.jumlah }}/{{ item.a.saiz_pasukan }}</option></datalist>
              </label>
              <div v-if="item.a.sub_sukaneka?.length" class="subs">
                <p>Permainan sukaneka <span>Boleh pilih lebih daripada satu</span></p>
                <label v-for="s in item.a.sub_sukaneka" :key="s">
                  <input v-model="item.sub" type="checkbox" :value="s">{{ s }}
                </label>
              </div>
            </template>
          </fieldset>
        </template>
      </div>
      <p v-if="ralat" role="alert">{{ ralat }}</p>
      <footer>
        <button type="button" :disabled="sibuk" @click="dialog.close()">Batal</button>
        <button class="save" :disabled="sibuk || !berubah">{{ sibuk ? 'Menyimpan…' : 'Simpan perubahan' }}</button>
      </footer>
    </form>
  </dialog>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue';
import AdminIcon from '../../views/admin/AdminIcon.vue';
import api from '../../services/api';
import { statusPendaftaranAcara } from '../../utils/acaraBayaran.js';
import PilihSaizBaju from './PilihSaizBaju.vue';
import UkuranBajuKids from './UkuranBajuKids.vue';
import { saizSah } from '../../utils/acaraSaiz.js';
const props = defineProps({ acara:Object, aktiviti:{ type:Array, default:() => [] }, admin:Boolean });
const emit = defineEmits(['disimpan']);
const dialog = ref(), peserta = ref(), pilihan = ref([]), umur = ref(null), sibuk = ref(false), ralat = ref('');
const asal = ref({}), butiran = ref({});
const wajibUmur = computed(() => peserta.value?.umur != null || jumlah.value > 0);
const jumlah = computed(() => pilihan.value.filter(i => i.sertai).length);
const perubahan = computed(() => pilihan.value.filter(i => !i.kunci && (
  i.sertai !== !!i.asal || (i.sertai && (i.pasukan !== (i.asal?.pasukan || '') ||
    JSON.stringify(i.sub) !== JSON.stringify(i.asal?.sub_sukaneka || [])))
)).map(i => ({
  aktiviti_id:i.a.id, id_asal:i.asal?.id ?? null, pasukan_asal:i.asal?.pasukan || '', sub_asal:i.asal?.sub_sukaneka || [],
  sertai:i.sertai, pasukan:i.pasukan, sub_sukaneka:i.sertai ? i.sub : []
})));
const berubah = computed(() => perubahan.value.length > 0 || umur.value !== (peserta.value?.umur ?? null) ||
  Object.keys(asal.value).some(key => butiran.value[key] !== asal.value[key]));
async function buka(p, daftar) {
  const registration = daftar?.id ?? p.pendaftaran_id;
  peserta.value = { ...p, pendaftaran_id:registration, pendaftar:daftar?.nama ?? p.pendaftar,
    status_bayaran:daftar?.status_bayaran ?? p.status_bayaran };
  asal.value = { nama:p.nama ?? null, hubungan:p.hubungan ?? null, saiz_baju:p.saiz_baju ?? null };
  butiran.value = { nama:p.nama || '', hubungan:p.hubungan || '', saiz_baju:saizSah(p.saiz_baju) };
  umur.value = p.umur ?? null;
  ralat.value = '';
  pilihan.value = props.aktiviti.filter(a => a.jenis !== 'ATUR_CARA').map(a => {
    const asal = a.penyertaan.find(e => Number(e.penyertaan_id) === Number(registration) && e.peserta_id === p.id);
    return { a, asal, kunci:!!a.keputusan?.length, sertai:!!asal, pasukan:asal?.pasukan || '', sub:[...(asal?.sub_sukaneka || [])] };
  });
  await nextTick();
  dialog.value.showModal();
  dialog.value.querySelector('.body').scrollTop = 0;
}
function jikaSibuk(event) { if (sibuk.value) event.preventDefault(); }
async function simpan() {
  if (sibuk.value || !berubah.value) return;
  const p = peserta.value;
  if (!butiran.value.nama.trim()) { ralat.value = 'Nama peserta wajib diisi.'; return; }
  const invalid = entry => entry.sertai && (umur.value < entry.a.umur_min || umur.value > entry.a.umur_max);
  const item = pilihan.value.find(invalid);
  if (item) { ralat.value = `Umur peserta tidak memenuhi syarat ${item.a.nama}.`; return; }
  sibuk.value = true;
  ralat.value = '';
  try {
    const url = props.admin
      ? `/acara/admin/${props.acara.id}/pendaftaran/${p.pendaftaran_id}/aktiviti`
      : `/acara/${props.acara.id}/pendaftaran/${p.pendaftaran_id}/peserta`;
    await api.put(url, {
      peserta_id:p.id, umur_asal:p.umur ?? null, umur:umur.value === '' ? null : umur.value,
      asal:asal.value, butiran:butiran.value, ...(props.admin ? { perubahan:perubahan.value } : {})
    });
    dialog.value.close();
    emit('disimpan');
  } catch (e) { ralat.value = e.response?.data?.message || 'Gagal menyimpan maklumat peserta. Cuba semula.'; }
  finally { sibuk.value = false; }
}
defineExpose({ buka });
</script>

<style scoped>
dialog { width:min(730px,95vw); max-width:95vw; max-height:92dvh; margin:auto; border:1px solid #dbe4de; border-radius:13px; overflow:hidden; color:#19281f; background:white; box-shadow:0 20px 70px #102c2140; font:15px/1.45 "Segoe UI",sans-serif; padding:0 }
dialog::backdrop { background:#192c2466; backdrop-filter:blur(2px) }
form { display:flex; flex-direction:column; max-height:91dvh }
header,footer,.profile,h4,.main,.subs,.subs label { display:flex; align-items:center; gap:12px }
header,footer { background:#f3f8f5; padding:16px 23px; flex:none }
header { justify-content:space-between; border-bottom:1px solid #dce5df }
h3 { font-size:21px; font-weight:600 }
button { cursor:pointer; padding:8px 18px; font-size:14px; font-weight:500; border:1px solid #c8d3cb; background:white; border-radius:6px }
header button { padding:8px; border:none; background:transparent }
button:hover { background:#e1eee5 }
button:disabled { opacity:.5; cursor:default }
.body { overflow:auto; overscroll-behavior:contain; padding:20px 24px 24px }
.profile { justify-content:space-between; flex-wrap:wrap; gap:5px 12px; overflow-wrap:anywhere; font-size:14px; color:#3e5749 }
.profile span:last-child { font-size:13px; color:#096843 }
.main small,.subs span,h4 span,.note { font-size:13px; color:#52665b; font-weight:400 }
.note { margin:10px 0 }
.team { font-size:13px; font-weight:500 }
fieldset.details { display:grid; grid-template-columns:1.15fr 1fr 1.15fr; gap:12px; border:0; padding:0; margin:14px 0 0 }
.details label { min-width:0; font-size:14px; font-weight:600 }
.full { grid-column:1/-1 }
.details input,.details select,.team input { display:block; width:100%; min-width:0; min-height:44px; border:1px solid #b9cbc2; border-radius:7px; padding:8px 10px; margin-top:4px; font-size:16px; font-weight:400; background:white }
.details :is(input,select):focus { outline:2px solid #08734e; outline-offset:1px }
@media(max-width:550px) {
  fieldset.details { grid-template-columns:1fr 1fr }
  .details label:nth-child(2) { grid-column:1/-1 }
}
h4 { margin:20px 0 8px; font-weight:600 }
h4 span,.main small { margin-left:auto }
fieldset { min-width:0; border-radius:8px; border:1px solid #dde5df; margin-top:8px; overflow-wrap:anywhere }
fieldset.selected { border-color:#a3d1b7; background:#f2faf5 }
fieldset:disabled { background:#f4f5f4; color:#55635b }
.main { padding:13px 15px; font-weight:500; cursor:pointer }
input[type=checkbox] { width:18px; height:18px; flex:none; accent-color:#08734e; cursor:pointer }
.team { display:block; padding:0 15px 14px }
.team input { width:100% }
.subs { flex-wrap:wrap; margin:0 15px; padding:12px 0 16px; border-top:1px solid #d1e8da; gap:11px 22px }
.subs p { width:100%; font-weight:500; font-size:14px }
.subs span { display:inline-block; margin-left:6px }
.subs label { font-size:14px; gap:8px; cursor:pointer }
footer { justify-content:flex-end; border-top:1px solid #dce5df }
.save { background:#08734e; color:white; border-color:#086947 }
.save:hover { background:#065839 }
p[role=alert] { color:#922639; padding:10px 22px; background:#fff2f3 }
@media(max-width:550px) { header,footer,.body { padding:13px } h3 { font-size:18px } .subs { display:grid } .subs span { display:block; margin:3px 0 0 } }
</style>
