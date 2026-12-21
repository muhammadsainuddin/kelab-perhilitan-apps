<script setup>
import { ref, onBeforeUnmount } from 'vue';
import { onBeforeRouteUpdate } from 'vue-router';
import AdminIcon from './AdminIcon.vue';

const dialog = ref(null);
const mesej = ref('');
const label = ref('');
let resolvePending;

function ask(text, action = 'Teruskan') {
  if (resolvePending) return Promise.resolve(false);
  mesej.value = text;
  label.value = action;
  dialog.value.showModal();
  return new Promise(resolve => { resolvePending = resolve; });
}
function finish(accepted = false) {
  dialog.value?.close();
  resolvePending?.(accepted);
  resolvePending = null;
}
onBeforeRouteUpdate(() => finish());
onBeforeUnmount(() => finish());
defineExpose({ ask });
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" aria-labelledby="confirm-title" aria-describedby="confirm-message"
      @cancel.prevent="finish()" @click.self="finish()">
      <div>
        <header>
          <AdminIcon name="info"/>
          <h2 id="confirm-title">Pengesahan tindakan</h2>
          <button aria-label="Tutup pengesahan" @click="finish()"><AdminIcon name="close"/></button>
        </header>
        <p id="confirm-message">{{ mesej }}</p>
        <footer>
          <button autofocus @click="finish()">Batal</button>
          <button class="accept" :class="{ danger: label === 'Padam' }" @click="finish(true)">{{ label }}</button>
        </footer>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
dialog { margin:auto; padding:0; border:none; border-radius:12px; width:min(520px,95vw); max-height:92dvh;
  color:#192620; background:white; font:400 16px/1.55 'Segoe UI',system-ui,sans-serif; box-shadow:0 18px 65px #10291f38 }
dialog::backdrop { background:#12271f70; backdrop-filter:blur(3px) }
header,footer { display:flex; align-items:center; gap:12px; padding:16px 22px; background:#f2f8f4 }
header > svg { color:#08734e; width:22px; height:22px }
h2 { font-size:21px; font-weight:600 }
p { padding:24px; white-space:pre-line; overflow-wrap:anywhere }
footer { justify-content:flex-end; background:#f7f9f8; border-top:1px solid #dde6e0 }
button { min-height:40px; border-radius:6px; cursor:pointer }
header button { margin-left:auto; padding:10px }
footer button { font-size:15px; font-weight:500; padding:7px 18px; border:1px solid #d1dcd5; background:white }
button:hover { background:#e1eee6 }
button:focus-visible { outline:2px solid #08734e; outline-offset:2px }
.accept { background:#08734e; border-color:transparent; color:white }
.accept.danger { background:#b3242b }
.accept:hover { filter:brightness(.9) }
</style>
