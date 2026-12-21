<script setup>
import { ukuranKids } from '../../utils/acaraSaiz.js';
</script>

<template>
  <details>
    <summary>Ukuran baju kanak-kanak (inci)</summary>
    <div class="scroll">
      <table>
        <thead><tr><th>Saiz</th><th>Bahu</th><th>Dada</th><th>Lengan</th><th>Panjang</th></tr></thead>
        <tbody>
          <tr v-for="s in ukuranKids" :key="s.saiz">
            <th scope="row">{{ s.saiz }}</th><td>{{ s.bahu }}</td><td>{{ s.dada }}</td><td>{{ s.lengan }}</td><td>{{ s.panjang }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p>100% kapas · 160 g/m² · Ukuran sebenar mungkin berbeza ±5%.</p>
  </details>
</template>

<style scoped>
details { background:#f4faf6; border:1px solid #d7e6df; border-radius:8px; color:#203f33; font-size:14px }
summary { padding:12px; cursor:pointer; font-weight:600; color:#086243 }
.scroll { overflow:auto }
table { width:100%; text-align:center; border-collapse:collapse; font-variant-numeric:tabular-nums; white-space:nowrap }
th,td { border-top:1px solid #dbe8df; padding:8px 4px }
th { font-weight:600; text-align:center }
thead { background:#e2f2e9 }
tbody { background:white }
p { padding:10px 12px; color:#42574c; font-size:13px }
@media(max-width:420px) { table {font-size:12px} th,td {padding:8px 2px} }
</style>
