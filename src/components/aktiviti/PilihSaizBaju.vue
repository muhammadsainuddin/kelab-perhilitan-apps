<script setup>
import { saizStandard, ukuranKids } from '../../utils/acaraSaiz.js';
const saiz = defineModel({ type:String, required:true });
defineProps({ kids:{ type:Boolean, default:true } });
</script>

<template>
  <label>
    Saiz baju *
    <select v-model="saiz" required>
      <option disabled value="">Pilih saiz</option>
      <optgroup label="Standard">
        <option v-for="s in saizStandard" :key="s" :value="s">{{ s }}</option>
      </optgroup>
      <optgroup v-if="kids" label="Kanak-kanak">
        <option v-for="s in ukuranKids" :key="s.saiz" :value="s.saiz">{{ s.saiz }}</option>
      </optgroup>
    </select>
  </label>
</template>

<style scoped>
label { display:block; min-width:0; font-size:14px; font-weight:600 }
select { display:block; width:100%; min-height:44px; padding:9px; margin-top:4px; border:1px solid #b9cbc2; border-radius:7px; background:white; color:#192620; font-size:16px; font-weight:400 }
select:focus { outline:2px solid #08734e; outline-offset:1px }
</style>
