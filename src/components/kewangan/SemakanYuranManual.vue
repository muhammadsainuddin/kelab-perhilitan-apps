<template>
  <section class="rounded-2xl border border-emerald-200 bg-white p-4 text-xs shadow-sm">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <button type="button" @click="buka = !buka" :aria-expanded="buka" class="flex flex-wrap items-center gap-2 text-left">
        <span class="font-bold text-sm text-emerald-950">Semakan resit yuran manual</span>
        <span class="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-900">{{ menunggu }} menunggu AJK</span>
        <span class="text-emerald-800 underline">{{ buka ? 'Tutup' : 'Lihat senarai' }}</span>
      </button>
      <button type="button" @click="muat" :disabled="sibuk" class="font-semibold text-emerald-800 underline">Muat semula</button>
    </div>
    <p v-if="ralat" role="alert" class="mt-2 text-rose-700">{{ ralat }}</p>
    <div v-if="buka" class="mt-4 grid gap-4 lg:grid-cols-2">
      <div>
        <label class="font-semibold">Status resit
          <select v-model="penapis" @change="tutup" :disabled="sibuk" class="ml-2 rounded-lg border p-2">
            <option value="MENUNGGU">Menunggu AJK</option>
            <option value="LULUS">Diluluskan</option>
            <option value="DITOLAK">Ditolak</option>
          </select>
        </label>
        <div class="mt-3 max-h-96 overflow-y-auto divide-y">
          <p v-if="!senarai.length" class="py-4 text-slate-500">Tiada resit dalam senarai ini.</p>
          <button v-for="r in senarai" :key="r.id" type="button" @click="lihat(r)" :disabled="sibuk"
            :class="pilihan?.id === r.id ? 'bg-emerald-50' : 'hover:bg-slate-50'" class="block w-full space-y-1 p-3 text-left">
            <span class="flex justify-between gap-2 font-bold">
              <span>{{ r.nama_pegawai }} · {{ r.no_ahli || 'Belum bernombor' }}</span>
              <span class="whitespace-nowrap">RM {{ Number(r.amaun).toFixed(2) }}</span>
            </span>
            <span class="block">{{ labelTempoh(r) }}</span>
            <span class="block break-all text-slate-600">{{ r.tarikh }} · {{ r.rujukan }}</span>
          </button>
        </div>
      </div>
      <div v-if="pilihan" class="min-w-0 space-y-3 rounded-xl border p-3">
        <p class="font-bold">{{ pilihan.nama_pegawai }} · {{ labelTempoh(pilihan) }}</p>
        <p class="break-all">{{ pilihan.tarikh }} · RM {{ Number(pilihan.amaun).toFixed(2) }} · {{ pilihan.rujukan }}</p>
        <div v-if="imej" class="max-h-[60vh] overflow-auto">
          <img :src="imej" alt="Tangkap layar resit pindahan bank" class="mx-auto" />
        </div>
        <template v-if="pilihan.status === 'MENUNGGU' && imej">
          <p v-if="pilihan.ada_bil" class="font-semibold text-amber-800">Semak bil dalam talian di Resit Bayaran dahulu, kemudian muat semula senarai ini.</p>
          <p>Padankan nama penerima, tarikh, rujukan dan amaun dengan penyata Maybank kelab. Kelulusan akan merekodkan pendapatan secara automatik.</p>
          <label class="block font-semibold">Sebab jika ditolak, untuk makluman ahli
            <textarea v-model.trim="sebab" rows="2" maxlength="300" class="mt-1 block w-full rounded-lg border p-2 font-normal" />
          </label>
          <div class="flex flex-wrap gap-2">
            <button type="button" :disabled="sibuk || !!pilihan.ada_bil" class="rounded-lg bg-emerald-800 px-4 py-2 font-bold text-white disabled:opacity-50" @click="putus('LULUS')">Lulus dan rekod pendapatan</button>
            <button type="button" :disabled="sibuk || !sebab" class="rounded-lg border border-rose-300 px-4 py-2 font-bold text-rose-800 disabled:opacity-50" @click="putus('DITOLAK')">Tolak resit</button>
          </div>
        </template>
        <p v-if="pilihan.sebab" class="break-words text-rose-800">{{ pilihan.sebab }}</p>
        <p v-if="pilihan.transaksi_id">Rekod Pendapatan #{{ pilihan.transaksi_id }}</p>
      </div>
      <p v-else-if="senarai.length" class="p-4 text-slate-600">Pilih resit untuk melihat bukti pindahan.</p>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue';
import api from '../../services/api';
import { labelTempoh } from '../../utils/tempohYuran';
import { useAdminConfirm } from '../../composables/useAdminConfirm';
import { useToast } from '../../composables/useToast';

const emit = defineEmits(['lulus']);
const sahkan = useAdminConfirm(), toast = useToast();
const rekod = ref([]), penapis = ref('MENUNGGU'), buka = ref(false), pilihan = ref(null);
const imej = ref(''), sebab = ref(''), sibuk = ref(false), ralat = ref('');
const menunggu = computed(() => rekod.value.filter(r => r.status === 'MENUNGGU').length);
const senarai = computed(() => rekod.value.filter(r => r.status === penapis.value));
const laluan = '/admin/yuran-manual';

function tutup() {
  if (imej.value) URL.revokeObjectURL(imej.value);
  imej.value = '';
  pilihan.value = null;
  sebab.value = '';
}
async function muat() {
  tutup();
  sibuk.value = true;
  ralat.value = '';
  try { rekod.value = (await api.get(laluan)).data.data; }
  catch { ralat.value = 'Gagal memuatkan senarai resit. Sila muat semula.'; }
  finally { sibuk.value = false; }
}
async function lihat(r) {
  tutup();
  pilihan.value = r;
  sibuk.value = true;
  ralat.value = '';
  try {
    const { data } = await api.get(laluan + '/' + r.id + '/resit', { responseType: 'blob' });
    if (pilihan.value?.id === r.id) imej.value = URL.createObjectURL(data);
  } catch { ralat.value = 'Resit tidak dapat dibuka. Cuba pilih semula.'; }
  finally { sibuk.value = false; }
}
async function putus(status) {
  if (sibuk.value || !pilihan.value || !imej.value) return;
  const r = pilihan.value;
  const lulus = status === 'LULUS';
  sibuk.value = true;
  try {
    if (!await sahkan(lulus
      ? `Sahkan RM ${Number(r.amaun).toFixed(2)} bagi ${r.nama_pegawai} telah diterima dalam akaun kelab dan rekod sebagai pendapatan?`
      : 'Tolak resit dan paparkan sebab kepada ahli?', lulus ? 'Lulus' : 'Tolak')) return;
    const { data } = await api.post(laluan + '/' + r.id + '/semak', { status, sebab: sebab.value });
    toast.sukses(data.message);
    if (lulus) emit('lulus');
    await muat();
  } catch (e) { toast.ralat(e.response?.data?.message || 'Keputusan belum dapat disahkan. Muat semula senarai.'); }
  finally { sibuk.value = false; }
}
onMounted(muat);
onUnmounted(tutup);
</script>
