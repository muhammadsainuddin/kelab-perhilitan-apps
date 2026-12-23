<template>
  <fieldset class="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-emerald-950">
    <legend class="px-1 text-xs font-bold">Tempoh yuran keahlian</legend>
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
      <label>Tahun mula
        <input type="number" required min="1900" max="9999" v-model.number="tempoh.tahun_yuran" />
      </label>
      <label>Bulan mula
        <select v-model.number="tempoh.bulan_yuran">
          <option v-for="(nama, i) in namaBulan" :key="nama" :value="i + 1">{{ nama }}</option>
        </select>
      </label>
      <label class="col-span-2 sm:col-span-1">Bilangan bulan
        <select v-model.number="tempoh.tempoh_bulan">
          <option v-for="n in 12" :key="n" :value="n">{{ n }} bulan</option>
        </select>
      </label>
    </div>
    <p class="mt-2 text-xs font-bold" aria-live="polite">{{ labelTempoh(tempoh) || 'Masukkan tahun yang sah.' }}</p>
    <p class="mt-1 text-[11px] leading-relaxed text-emerald-800">
      Tarikh penerimaan kekal untuk laporan kewangan. Jika ahli belum mempunyai nombor, sistem akan menjananya apabila bayaran disimpan.
    </p>
  </fieldset>
</template>

<script setup>
import { labelTempoh, namaBulan } from '../../utils/tempohYuran';
const tempoh = defineModel({ type: Object, required: true });
</script>

<style scoped>
label { min-width: 0; font-size: 11px; font-weight: 600; }
input, select { display: block; width: 100%; margin-top: 4px; border: 1px solid #a7d8c6; border-radius: 8px; background: white; padding: 8px 5px; font-size: 12px; }
</style>
