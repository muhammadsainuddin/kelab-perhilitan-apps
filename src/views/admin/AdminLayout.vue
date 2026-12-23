<template>
  <div class="admin-mint" :class="{ compact: !sidebarOpen }" @keydown.esc="dropdownOpen = false">
    <aside class="admin-rail">
      <router-link to="/admin/dashboard" class="club-mark" title="Kelab PERHILITAN">
        <img src="/launchericon-96x96.png" alt="" width="40" height="40"/>
        <span v-if="sidebarOpen">Kelab <b>PERHILITAN</b><small>Sukan dan Kebajikan</small></span>
      </router-link>
      <nav aria-label="Menu pentadbir">
        <div v-for="group in menuGroups" :key="group.icon">
          <router-link v-if="group.to" :to="group.to" class="rail-item" :title="group.title" @click="closeMobile">
            <AdminIcon :name="group.icon"/><span v-if="sidebarOpen">{{ group.title }}</span>
          </router-link>
          <template v-else>
            <button class="rail-item" :class="{ current: group.items.some(item => item.to === route.path) }"
              :aria-expanded="sidebarOpen && expanded === group.icon" :title="group.title" @click="toggleGroup(group)">
              <AdminIcon :name="group.icon"/>
              <template v-if="sidebarOpen">
                {{ group.title }}
                <AdminIcon name="down" class="chevron"/>
              </template>
            </button>
            <div class="rail-children" v-if="sidebarOpen && expanded === group.icon">
              <router-link v-for="item in group.items" :key="item.to" :to="item.to" @click="closeMobile">
                {{ item.label }}
              </router-link>
            </div>
          </template>
        </div>
      </nav>
      <div class="rail-tools">
        <button class="rail-item" title="Direktori AJK" @click="bukaAJK">
          <AdminIcon name="directory"/><span v-if="sidebarOpen">Direktori AJK</span>
        </button>
        <button class="rail-item" title="Maklumat sistem" @click="showInfoSistem = true">
          <AdminIcon name="info"/><span v-if="sidebarOpen">Maklumat sistem</span>
        </button>
        <button class="rail-item" title="Log keluar" @click="handleLogout">
          <AdminIcon name="logout"/><span v-if="sidebarOpen">Log keluar</span>
        </button>
        <div class="rail-end">
          <span v-if="sidebarOpen">© {{ new Date().getFullYear() }} Kelab PERHILITAN</span>
          <button :title="sidebarOpen ? 'Kecilkan menu' : 'Besarkan menu'" @click="sidebarOpen = !sidebarOpen">
            <AdminIcon :name="sidebarOpen ? 'left' : 'right'"/>
          </button>
        </div>
      </div>
    </aside>
    <button v-if="sidebarOpen" class="md:hidden fixed inset-0 bg-black/30 z-30" aria-label="Tutup menu" @click="closeMobile"></button>
    <div class="admin-workspace">
      <header class="admin-bar">
        <button @click="sidebarOpen = true" class="md:hidden p-2" aria-label="Buka menu"><AdminIcon name="menu"/></button>
        <nav class="crumbs" aria-label="Lokasi halaman">
          <router-link to="/admin/dashboard">Panel Pentadbir</router-link><AdminIcon name="right"/>
          <span aria-current="page">{{ pageTitle }}</span>
        </nav>
        <router-link to="/dashboard/utama" class="md:hidden text-xs">Paparan ahli</router-link>
        <div class="relative ml-auto" ref="dropdownRef">
          <button class="admin-account" @click="dropdownOpen = !dropdownOpen" aria-label="Menu akaun" :aria-expanded="dropdownOpen">
            <span class="account-text">{{ adminName }}<small>{{ authStore.user?.role || 'Admin' }}</small></span>
            <span class="account-photo">
              <img v-if="adminPhoto && !photoError" :src="adminPhoto" alt="" @error="photoError = true"/>
              <template v-else>{{ adminInitial }}</template>
            </span>
          </button>
          <Transition name="dropdown">
            <div v-if="dropdownOpen" class="admin-actions">
              <span class="sm:hidden">{{ adminName }}</span>
              <router-link to="/admin/profil" @click="dropdownOpen = false"><AdminIcon name="profile"/> Profil saya</router-link>
              <button @click="handleLogout"><AdminIcon name="logout"/> Log keluar</button>
            </div>
          </Transition>
        </div>
      </header>
      <main class="admin-content" ref="content">
        <div class="admin-heading" v-if="['AdminHebahan','AdminAktiviti','AdminSumbangan'].includes(route.name)">
          <h1>{{ pageTitle }}</h1><p>{{ pageSubtitle }}</p>
        </div>
        <router-view v-slot="{ Component }">
          <transition name="fade-page" mode="out-in">
            <component :is="Component" class="admin-page"/>
          </transition>
        </router-view>
      </main>
    </div>
  </div>

  <AdminConfirm ref="confirmDialog" />
  <ToastNotifikasi />

  <!-- Modal Info Sistem -->
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="showInfoSistem" class="admin-dialog fixed inset-0 z-[70] flex items-center justify-center p-4"
        @click.self="showInfoSistem = false">
        <div class="admin-info-mint border rounded-2xl shadow-2xl w-full dialog-compact overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between px-5 py-4 border-b border-white/10">
            <div class="flex items-center gap-2.5">
              <div class="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                <svg class="w-3.5 h-3.5 text-[#87BCB5]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <span class="dialog-title text-white text-sm font-bold">Maklumat Sistem</span>
            </div>
            <button @click="showInfoSistem = false"
              class="w-7 h-7 flex items-center justify-center rounded-lg text-[#567778] hover:text-white hover:bg-white/10 transition-colors">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <!-- Body -->
          <div class="p-5 space-y-4">
            <!-- Versi -->
            <div class="flex items-center justify-between">
              <span class="text-[#567778] text-xs">Versi Sistem</span>
              <span class="text-[8px] font-black px-2 py-1 rounded-full" style="background: rgba(135,188,181,0.12); color: #87BCB5; border: 1px solid rgba(135,188,181,0.2);">
                v{{ appVersion }}
              </span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-[#567778] text-xs">Tarikh Kemaskini</span>
              <span class="text-[#87BCB5] text-xs font-bold">{{ appBuildDate }}</span>
            </div>
            <div class="h-px bg-white/10"></div>
            <!-- Pembangun -->
            <div class="flex items-center justify-between">
              <span class="text-[#567778] text-xs">Dibangunkan oleh</span>
              <span class="text-white text-xs font-bold">Muhammad.S</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-[#567778] text-xs">Backend & Infrastruktur</span>
              <span class="inline-flex items-center gap-1 text-[#87BCB5] text-xs font-black">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21s-7-4.35-7-10a7 7 0 1114 0c0 5.65-7 10-7 10z"/><circle cx="12" cy="11" r="2.2"/></svg>
                Kelab PERHILITAN
              </span>
            </div>
            <div class="h-px bg-white/10"></div>
            <p class="text-[10px] text-[#567778]/60 text-center leading-relaxed">
              Sistem Pengurusan Kelab PERHILITAN<br/>Hak Cipta Terpelihara &copy; {{ new Date().getFullYear() }}
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
  <!-- Modal Direktori AJK -->
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="showDirektoriAJK" class="admin-dialog fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
        @click.self="showDirektoriAJK = false">
        <div class="bg-white rounded-t-2xl sm:rounded-2xl w-full dialog-regular shadow-2xl flex flex-col">
          <!-- Header -->
          <div class="flex items-center gap-3 px-5 py-4 border-b border-gray-100 shrink-0">
            <div class="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
              <svg class="w-4 h-4 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
            </div>
            <div class="flex-1">
              <h3 class="dialog-title text-gray-900 font-black text-sm">Direktori AJK</h3>
              <p class="text-gray-400 text-[10px]">{{ ajkSenarai.length }} ahli jawatankuasa</p>
            </div>
            <button @click="showDirektoriAJK = false" class="text-gray-400 hover:text-red-500 p-1.5 rounded-full hover:bg-red-50 transition-all">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <!-- Cari -->
          <div class="px-4 pt-3 pb-2 shrink-0">
            <div class="relative">
              <input v-model="cariAJK" type="text" placeholder="Cari nama atau jawatan..."
                class="w-full bg-gray-50 border border-gray-200 text-gray-900 text-xs rounded-xl pl-8 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"/>
              <svg class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>
          </div>
          <!-- Senarai -->
          <div class="flex-1 overflow-y-auto divide-y divide-gray-50">
            <div v-if="ajkMemuat" class="p-8 text-center text-gray-400 text-xs flex items-center justify-center gap-2">
              <svg class="animate-spin w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
              Memuatkan...
            </div>
            <div v-else-if="ajkTertapis.length === 0" class="p-8 text-center text-gray-400 text-xs">Tiada rekod dijumpai.</div>
            <div v-for="ahli in ajkTertapis" :key="ahli.no_kp" class="px-4 py-3 hover:bg-gray-50 transition-colors">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 overflow-hidden">
                  <img v-if="ahli.gambar" :src="`${apiBase}/uploads/images/${ahli.gambar}`" :alt="ahli.nama_pegawai || 'Foto ahli'" class="w-full h-full object-cover"/>
                  <span v-else class="text-emerald-700 text-sm font-black">{{ (ahli.nama_pegawai || '?').charAt(0) }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-gray-900 font-bold text-xs uppercase truncate">{{ ahli.nama_pegawai || '—' }}</p>
                  <p class="text-gray-400 text-[10px]">{{ ahli.jawatan_kelab }}</p>
                  <p v-if="ahli.penempatan" class="text-gray-400 text-[10px] truncate">{{ ahli.penempatan }}</p>
                </div>
              </div>
              <!-- Butang hubungi -->
              <div class="mt-2 flex gap-2 pl-12">
                <a v-if="ahli.no_tel" :href="`tel:${ahli.no_tel}`"
                  class="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 transition-colors">
                  <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                  {{ ahli.no_tel }}
                </a>
                <a v-if="ahli.no_tel" :href="waLink(ahli.no_tel)" target="_blank" rel="noopener"
                  class="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1.5 rounded-lg bg-green-50 text-green-700 border border-green-100 hover:bg-green-100 transition-colors">
                  <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  WhatsApp
                </a>
                <a v-if="ahli.email" :href="`mailto:${ahli.email}`"
                  class="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1.5 rounded-lg bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 transition-colors truncate max-w-[140px]">
                  <svg class="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                  <span class="truncate">{{ ahli.email }}</span>
                </a>
              </div>
              <div v-if="!ahli.no_tel && !ahli.email" class="mt-1 pl-12 text-[10px] text-gray-300 italic">Tiada maklumat hubungan</div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

</template>

<script setup>
import { provide, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import api from '../../services/api';
import './admin-mint.css';
import './admin-dialogs.css';
import AdminConfirm from './AdminConfirm.vue';
import AdminIcon from './AdminIcon.vue';
import ToastNotifikasi from '../../components/ToastNotifikasi.vue';

const router    = useRouter();
const route     = useRoute();
const authStore = useAuthStore();

const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5002/api').replace('/api', '');

// Semak peranti (Desktop/Mobile) untuk status awal sidebar
const appVersion   = __APP_VERSION__;
const appBuildDate = __APP_BUILD_DATE__;
const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
const sidebarOpen    = ref(isDesktop);
const dropdownOpen   = ref(false);
const dropdownRef    = ref(null);
const showInfoSistem    = ref(false);
const showDirektoriAJK  = ref(false);
const ajkSenarai        = ref([]);
const ajkMemuat         = ref(false);
const cariAJK           = ref('');

const hierarkiAJK = ['Yang Dipertua','Naib Yang Dipertua','Setiausaha','Penolong Setiausaha','Bendahari','Penolong Bendahari','Auditor','Ahli Jawatankuasa','Ahli Jawatankuasa Negeri'];

const ajkTertapis = computed(() => {
  const q = cariAJK.value.toLowerCase();
  return ajkSenarai.value.filter(a =>
    !q || (a.nama_pegawai || '').toLowerCase().includes(q) || (a.jawatan_kelab || '').toLowerCase().includes(q)
  );
});

const waLink = (no) => {
  if (!no) return '#';
  const cleaned = (no || '').replace(/\D/g, '');
  const num = cleaned.startsWith('60') ? cleaned : '60' + cleaned.replace(/^0/, '');
  return `https://wa.me/${num}`;
};

const bukaAJK = async () => {
  showDirektoriAJK.value = true;
  cariAJK.value = '';
  if (ajkSenarai.value.length > 0) return;
  ajkMemuat.value = true;
  try {
    const { data } = await api.get('/admin/semua-ahli');
    if (data.success) {
      ajkSenarai.value = data.data
        .filter(a => a.jawatan_kelab && hierarkiAJK.includes(a.jawatan_kelab))
        .sort((a, b) => hierarkiAJK.indexOf(a.jawatan_kelab) - hierarkiAJK.indexOf(b.jawatan_kelab));
    }
  } catch { /* senyap */ } finally { ajkMemuat.value = false; }
};

const adminName    = computed(() => authStore.user?.name || 'Admin');
const photoError = ref(false);
const adminInitial = computed(() => adminName.value.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase());
const content = ref(null);
const adminPhoto   = computed(() => {
  const g = authStore.user?.gambar;
  return g ? `${apiBase}/uploads/images/${g}` : null;
});

const muatGambarProfil = async () => {
  try {
    const { data } = await api.get('/admin/profil-saya');
    if (data.success && data.data?.gambar !== undefined) {
      authStore.user = { ...authStore.user, gambar: data.data.gambar };
    }
  } catch { /* senyap */ }
};

const pageTitles = {
  '/admin/hebahan': { title: 'Hebahan E-mel', sub: 'Sediakan pengumuman dan pantau penghantaran kepada ahli' },
  '/admin':            { title: 'Papan pemuka',      sub: 'Ringkasan menyeluruh status sistem' },
  '/admin/dashboard':  { title: 'Papan pemuka',      sub: 'Ringkasan menyeluruh status sistem' },
  '/admin/resit-biro-angkasa': { title: 'Resit Biro Angkasa', sub: 'Urus resit potongan ahli' },
  '/admin/ahli':       { title: 'Pengurusan Ahli',      sub: 'Urus pendaftaran dan rekod keahlian' },
  '/admin/pendapatan': { title: 'Rekod Pendapatan',     sub: 'Kunci masuk semua penerimaan dan pendapatan kelab' },
  '/admin/perbelanjaan': { title: 'Rekod Perbelanjaan', sub: 'Kunci masuk semua bayaran dan perbelanjaan kelab' },
  '/admin/kewangan':   { title: 'Pengurusan Akaun',     sub: 'Lejar tunai, penyata dan laporan kewangan kelab' },
  '/admin/dashboard-kewangan': { title: 'Dashboard Kewangan', sub: 'Pecahan sumber kewangan dan perbelanjaan kelab' },
  '/admin/kedai':      { title: 'Kedai Kelab (Merch)',  sub: 'Urus inventori dan tempahan ahli' },
  '/admin/kebajikan':  { title: 'Bantuan Kebajikan',    sub: 'Semakan dan kelulusan sumbangan ahli' },
  '/admin/aktiviti':   { title: 'Acara & Sukan',        sub: 'Urus hebahan dan peserta program' },
  '/admin/bayaran':    { title: 'Sejarah Bayaran Dalam Talian',  sub: 'Pemantauan transaksi dan resit pembayaran' },
  '/admin/profil':     { title: 'Profil Pentadbir',     sub: 'Urus maklumat peribadi dan keselamatan akaun' },
  '/admin/berhenti':   { title: 'Permohonan Berhenti',  sub: 'Semak dan proses permohonan penarikan keahlian' },
  '/admin/sumbangan':  { title: 'Kempen Sumbangan',     sub: 'Urus kempen bantuan dan rekod sumbangan ahli' },
  '/admin/sokongan':   { title: 'Tiket Sokongan',       sub: 'Urus pertanyaan dan aduan ahli' },
  '/admin/penempatan': { title: 'Pengurusan Penempatan', sub: 'Urus senarai PTJ dan hierarki jabatan' },
  '/admin/tetapan':   { title: 'Tetapan Sistem',       sub: 'Urus keaktifan modul aplikasi ahli' },
};
const pageTitle    = computed(() => pageTitles[route.path]?.title ?? 'Pentadbiran');
const pageSubtitle = computed(() => pageTitles[route.path]?.sub   ?? '');

// ── Kumpulan Menu (Berstruktur) ──
const menuGroups = [
  { title: 'Papan pemuka', icon: 'home', to: '/admin/dashboard' },
  { title: 'Pentadbiran', icon: 'users', items: [
    { to: '/admin/ahli', label: 'Rekod ahli' },
    { to: '/admin/hebahan', label: 'Hebahan e-mel' },
  ] },
  { title: 'Pengurusan kewangan', icon: 'finance', items: [
    { to: '/admin/dashboard-kewangan', label: 'Dashboard kewangan' },
    { to: '/admin/pendapatan', label: 'Pendapatan' },
    { to: '/admin/perbelanjaan', label: 'Perbelanjaan' },
    { to: '/admin/kewangan', label: 'Akaun' },
    { to: '/admin/bayaran', label: 'Resit bayaran' },
    { to: '/admin/resit-biro-angkasa', label: 'Resit Biro Angkasa' },
  ] },
  { title: 'Modul kelab', icon: 'modules', items: [
    { to: '/admin/kedai', label: 'Marketplace' },
    { to: '/admin/kebajikan', label: 'Kebajikan' },
    { to: '/admin/aktiviti', label: 'Acara kelab' },
    { to: '/admin/berhenti', label: 'Berhenti ahli' },
    { to: '/admin/sumbangan', label: 'Kempen sumbangan' },
    { to: '/admin/sokongan', label: 'Tiket sokongan' },
  ] },
  { title: 'Profil saya', icon: 'profile', to: '/admin/profil' },
  { title: 'Tetapan', icon: 'settings', items: [
    { to: '/admin/penempatan', label: 'Penempatan (PTJ)' },
    { to: '/admin/tetapan', label: 'Tetapan sistem' },
  ] },
];
const activeGroup = () => menuGroups.find(g => g.items?.some(item => item.to === route.path))?.icon;
const expanded = ref(activeGroup() || 'users');
function toggleGroup(group) {
  expanded.value = sidebarOpen.value && expanded.value === group.icon ? null : group.icon;
  sidebarOpen.value = true;
}
function closeMobile() {
  if (window.innerWidth < 768) sidebarOpen.value = false;
}
const wide = window.matchMedia('(min-width:768px)');
const resize = () => { sidebarOpen.value = wide.matches; };

const confirmDialog = ref(null);
const confirmAdmin = (message, label) => confirmDialog.value.ask(message, label);
provide('adminConfirm', confirmAdmin);

const handleLogout = async () => {
  if (await confirmAdmin('Anda pasti mahu log keluar?', 'Log keluar')) {
    authStore.logout(); 
    router.push('/login'); 
  }
};

const handleClickOutside = (e) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) dropdownOpen.value = false;
};

watch(() => route.path, () => {
  expanded.value = activeGroup() || expanded.value;
  content.value?.scrollTo(0, 0);
  closeMobile();
});
onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  wide.addEventListener('change', resize);
  muatGambarProfil();
});
onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside);
  wide.removeEventListener('change', resize);
});
</script>

<style scoped>

/* Scrollbar Styles */
.custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
.custom-scrollbar:hover::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); }
main.custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; }

/* Transitions */
.fade-text-enter-active, .fade-text-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.fade-text-enter-from, .fade-text-leave-to { opacity: 0; transform: translateX(-5px); }

.dropdown-enter-active, .dropdown-leave-active { transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1); transform-origin: top right; }
.dropdown-enter-from, .dropdown-leave-to { opacity: 0; transform: scale(0.95); }

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.fade-page-enter-active, .fade-page-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.fade-page-enter-from { opacity: 0; transform: translateY(10px); }
.fade-page-leave-to { opacity: 0; transform: translateY(-10px); }
</style>
