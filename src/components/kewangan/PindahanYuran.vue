<template>
  <form class="space-y-4 rounded-2xl border border-emerald-200 p-4 text-xs leading-relaxed text-slate-800" @submit.prevent="hantar">
    <div>
      <h3 class="font-bold text-sm text-emerald-950">Pindahan manual ke akaun kelab</h3>
      <p class="mt-2 rounded-lg bg-amber-50 p-3 text-amber-950">
        Kemas kini yuran manual mengambil masa. Status yuran hanya berubah selepas AJK menyemak dan meluluskan resit.
        <strong>Jika wang sudah ditolak melalui bayaran dalam talian, jangan pindahkan wang lagi.</strong>
      </p>
    </div>
    <fieldset :disabled="sibuk" class="min-w-0 space-y-3">
      <label v-if="adaBil" class="flex items-start gap-2 font-semibold">
        <input v-model="tiadaDebit" type="checkbox" required class="mt-1" />
        Saya sudah menyemak akaun bank. Tiada potongan dalam talian dan saya tidak akan menggunakan bil tersebut.
      </label>
      <template v-if="!adaBil || tiadaDebit">
        <div class="rounded-xl bg-emerald-950 p-4 text-white">
          <div class="flex justify-between gap-2 items-center">
            <span class="font-bold text-emerald-200">Maybank</span>
            <strong class="text-base tabular-nums">RM {{ amaun.toFixed(2) }}</strong>
          </div>
          <div class="flex flex-wrap items-center gap-2 my-1">
            <strong class="text-lg tracking-wider select-all">{{ akaun }}</strong>
            <button type="button" class="rounded-md border border-emerald-300/50 px-2 py-1 text-[11px]" @click="salin">{{ disalin ? 'Disalin' : 'Salin nombor' }}</button>
          </div>
          <p>Kelab Sukan/Kebajikan Jabatan Perhilitan</p>
          <p class="mt-2 border-t border-white/20 pt-2 text-emerald-100">{{ labelTempoh(tempoh) }}</p>
        </div>
        <p>Semak nama penerima sebelum memindahkan wang. Selepas pindahan berjaya, isi maklumat pada resit dan muat naik tangkap layar yang jelas.</p>
        <label class="block font-semibold">Tarikh pindahan
          <input v-model="tarikh" type="date" :max="hariIni" required class="mt-1 block w-full min-w-0 rounded-lg border border-slate-300 p-2.5" />
        </label>
        <label class="block font-semibold">Nombor rujukan transaksi bank
          <input v-model.trim="rujukan" required minlength="2" maxlength="100" class="mt-1 block w-full rounded-lg border border-slate-300 p-2.5" />
        </label>
        <label class="block font-semibold">Tangkap layar resit
          <input type="file" accept="image/jpeg,image/png,image/webp" required @change="pilih" class="my-1 block w-full text-[11px] file:mr-2 file:rounded-lg file:border-0 file:bg-emerald-100 file:p-2 file:text-emerald-900" />
          <span class="font-normal">JPG, PNG atau WebP sehingga 5 MB. Pastikan penerima, amaun, tarikh dan rujukan jelas. Sorok baki akaun.</span>
        </label>
        <img v-if="url" :src="url" alt="Pratonton resit pindahan" class="mx-auto max-h-64 rounded-lg object-contain" />
        <p v-if="ralat" role="alert" class="text-rose-800">{{ ralat }}</p>
        <button type="submit" class="w-full rounded-xl bg-emerald-800 py-3 font-bold text-white disabled:opacity-60" :disabled="!fail || sibuk">
          {{ sibuk ? 'Menghantar…' : 'Hantar resit untuk semakan AJK' }}
        </button>
      </template>
    </fieldset>
  </form>
</template>

<script setup>
import { onUnmounted, ref, shallowRef } from 'vue';
import api from '../../services/api';
import { useToast } from '../../composables/useToast';
import { labelTempoh } from '../../utils/tempohYuran';

const props = defineProps({ tempoh: Object, amaun: Number, adaBil: Boolean });
const emit = defineEmits(['dihantar', 'sibuk']);
const toast = useToast();
const akaun = '014280203945';
const hariIni = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
const tarikh = ref(hariIni), rujukan = ref(''), fail = shallowRef(null), url = ref('');
const disalin = ref(false), sibuk = ref(false), ralat = ref(''), tiadaDebit = ref(false);

async function salin() {
  try { await navigator.clipboard.writeText(akaun); disalin.value = true; }
  catch { toast.amaran('Tekan lama pada nombor akaun untuk menyalin.'); }
}
function buangImej() {
  if (url.value) URL.revokeObjectURL(url.value);
  url.value = '';
  fail.value = null;
}
onUnmounted(buangImej);
function pilih(e) {
  buangImej();
  ralat.value = '';
  const imej = e.target.files[0];
  if (!imej) return;
  if (!['image/jpeg', 'image/webp', 'image/png'].includes(imej.type) || imej.size > 5242880) {
    e.target.value = '';
    ralat.value = 'Pilih fail JPG, PNG atau WebP sehingga 5 MB.';
    return;
  }
  fail.value = imej;
  url.value = URL.createObjectURL(imej);
}
async function hantar() {
  if (sibuk.value || !fail.value || (props.adaBil && !tiadaDebit.value)) return;
  sibuk.value = true;
  emit('sibuk', true);
  ralat.value = '';
  try {
    const data = new FormData();
    const medan = { ...props.tempoh, amaun: props.amaun.toFixed(2), tarikh: tarikh.value,
      rujukan: rujukan.value, tiada_debit: tiadaDebit.value ? '1' : '0', resit: fail.value };
    for (const [k, v] of Object.entries(medan)) data.append(k, v);
    await api.post('/bayaran/yuran-manual', data, { timeout: 60000 });
    toast.sukses('Resit diterima untuk semakan AJK.');
    emit('dihantar');
  } catch (e) {
    ralat.value = e.response?.data?.message || (e.response?.status === 413
      ? 'Imej terlalu besar untuk pelayan. Cuba fail yang lebih kecil.'
      : 'Penghantaran belum dapat disahkan. Muat semula halaman untuk semak status. Jangan bayar lagi.');
  } finally {
    sibuk.value = false;
    emit('sibuk', false);
  }
}
</script>
