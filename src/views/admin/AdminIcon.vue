<template>
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="paths[name]"/>
  </svg>
</template>

<script setup>
defineProps({ name: { type: String, required: true } });
const paths = {
  print:'M6 8V3h12v5M6 17H3V9a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v8h-3M6 14h12v7H6zM17 11h1',
  lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2M7 10V7a5 5 0 0 1 10 0v3M12 14v3',
  unlock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2M7 10V7a5 5 0 0 1 10 0M12 14v3',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  refresh:'M20 10a8 8 0 1 0-.5 6M20 4v6h-6',
  close:'M6 6l12 12M6 18 18 6',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  chart:'M4 3v17h17M9 15v-4m5 4V5m5 10V8',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  flag:'M5 22V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
  home: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  users: 'M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4a3.5 3.5 0 0 1 0 7M17 14q4 1 4 6',
  finance: 'M3 9h18L12 3zM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
  modules: 'M8 3h8v4H8zM7 5H5a2 2 0 0 0-2 2v13q0 2 2 2h14q2 0 2-2V7q0-2-2-2h-2M7 12h10M7 17h7',
  profile: 'M16.5 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0M4 21a8 8 0 0 1 16 0',
  settings: 'M10 3l-1 2-2 1-2-.3-2 3.5L4.5 11v2L3 14.8l2 3.5 2-.3 2 1 1 2h4l1-2 2-1 2 .3 2-3.5-1.5-1.8v-2L21 9.2l-2-3.5-2 .3-2-1-1-2zM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0',
  directory: 'M5 3h15v18H5zM3 7h4M3 12h4M3 17h4M15 10a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 1 1 4.6 0M9 17q.4-3 3.7-3t3.7 3',
  info: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 11v6m0-10v.3',
  logout: 'M11 3H4v18h7M8 12h13m-5-5 5 5-5 5',
  down: 'M6 9l6 6 6-6', right: 'M9 5l7 7-7 7', left:'M15 5l-7 7 7 7',
  menu: 'M3 6h18M3 12h18M3 18h18',
  add:'M5 12h14M12 5v14',
  check:'M2 21a7 7 0 0 1 13-3M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M15 11l2.5 2.5L22 9',
  pending:'M3 21a7 7 0 0 1 10-6M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M22 16a5 5 0 1 1-10 0 5 5 0 0 1 10 0M17 13v3l2 1',
  unpaid:'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h4',
  paid:'M2 7q0-2 2-2h16q2 0 2 2v6M2 7v10q0 2 2 2h9M2 10h20M6 15h4m5 2 2 2 5-5',
  eye:'M1.5 12Q12-3 22.5 12 12 27 1.5 12M15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0',
  edit:'M4 15 16 3q1.5-1.5 3 0l2 2q1.5 1.5 0 3L9 20l-6 1zM14 5l5 5',
};
</script>
