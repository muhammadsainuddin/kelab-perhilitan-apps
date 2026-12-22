
<template>
  <Transition name="modal-fade">
    <div v-if="show" class="admin-pane fixed inset-0 z-50 flex flex-col bg-white overflow-hidden">

      <!-- ── Header ── -->
      <div class="px-4 sm:px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 justify-between items-start shrink-0 bg-white">
        <div class="flex-1 min-w-0 pr-4">
          <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-600">Senarai Peserta Acara</p>
          <h3 class="dialog-title text-base font-black text-gray-900 leading-tight">{{ namaAcara }}</h3>
          <div v-if="hadPeserta" class="mt-2 flex items-center gap-2">
            <div class="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-48">
              <div class="h-full rounded-full transition-all duration-300"
                :class="isPenuh ? 'bg-rose-500' : peratusIsian >= 80 ? 'bg-amber-500' : 'bg-emerald-500'"
                :style="`width: ${Math.min(100, peratusIsian)}%`"></div>
            </div>
            <span class="text-[10px] font-black tabular-nums"
              :class="isPenuh ? 'text-rose-600' : 'text-gray-500'">
              {{ jumlahOrang }} / {{ hadPeserta }} orang · {{ jumlahPendaftaran }} pendaftaran
              <span v-if="isPenuh" class="ml-1 bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-full text-[9px] font-black">PENUH</span>
            </span>
          </div>
          <p v-else class="text-[10px] text-gray-400 mt-0.5">{{ jumlahPendaftaran }} pendaftaran · {{ jumlahOrang }} orang</p>
        </div>
        <div class="flex items-center flex-wrap gap-1.5 shrink-0">
          <button @click="emit('daftarPeserta')"
            class="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#0F4C3A] hover:bg-[#0c3d2e] rounded-xl transition-colors">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
            </svg>
            Tambah Peserta
          </button>
          <button v-if="senaraiTertapis.length > 0" @click="emit('lihatAktiviti')"
            class="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>
            </svg>
            Laporan Acara
          </button>
          <button @click="emit('tutup')" aria-label="Tutup senarai peserta" class="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100 text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors">✕</button>
        </div>
      </div>

      <!-- ── Filter bar ── -->
      <div class="px-5 py-3 border-b border-gray-100 bg-gray-50/60 space-y-2.5 shrink-0">
        <!-- Baris 1: carian + reset -->
        <div class="flex gap-2 items-center">
          <div class="relative flex-1">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input v-model="carian" type="text" placeholder="Cari nama atau No. KP..."
              class="w-full pl-8 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-white"/>
          </div>
          <button v-if="adaFilter" @click="resetFilter"
            class="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors shrink-0">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
            Reset
          </button>
        </div>

        <!-- Baris 2: dropdown + pill filters -->
        <div class="flex flex-wrap gap-2 items-center">

          <!-- Sukan -->
          <select v-if="senaraiSukanUnik.length > 0" v-model="filterSukan"
            class="text-[11px] font-bold border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white outline-none"
            :class="filterSukan ? 'border-indigo-400 text-indigo-700 bg-indigo-50' : 'text-gray-600'">
            <option value="">Semua Sukan</option>
            <option v-for="s in senaraiSukanUnik" :key="s" :value="s">{{ s }}</option>
          </select>

          <!-- Gred -->
          <select v-if="senaraiGredUnik.length > 0" v-model="filterGred"
            class="text-[11px] font-bold border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white outline-none"
            :class="filterGred ? 'border-amber-400 text-amber-700 bg-amber-50' : 'text-gray-600'">
            <option value="">Semua Gred</option>
            <option v-for="g in senaraiGredUnik" :key="g" :value="g">{{ g }}</option>
          </select>

          <!-- Penempatan -->
          <select v-if="senaraiPenempatanUnik.length > 1" v-model="filterPenempatan"
            class="text-[11px] font-bold border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white outline-none max-w-44 truncate"
            :class="filterPenempatan ? 'border-violet-400 text-violet-700 bg-violet-50' : 'text-gray-600'">
            <option value="">Semua Penempatan</option>
            <option v-for="p in senaraiPenempatanUnik" :key="p" :value="p">{{ p }}</option>
          </select>

          <!-- Jantina pills -->
          <div class="flex gap-1">
            <button v-for="j in ['Semua','Lelaki','Perempuan']" :key="j"
              @click="filterJantina = j"
              :class="['text-[10px] font-black px-2.5 py-1.5 rounded-lg border transition-all',
                filterJantina === j
                  ? j === 'Lelaki'     ? 'bg-blue-600 text-white border-blue-600'
                  : j === 'Perempuan'  ? 'bg-pink-500 text-white border-pink-500'
                  : 'bg-gray-800 text-white border-gray-800'
                  : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300']">
              {{ j === 'Lelaki' ? '♂' : j === 'Perempuan' ? '♀' : '♂♀' }}
              {{ j === 'Semua' ? 'Semua' : j }}
            </button>
          </div>

          <!-- Status yuran pills -->
          <div class="flex gap-1">
            <button v-for="s in [{val:'', lbl:'Semua'},{val:'bayar', lbl:'✓ Berbayar'},{val:'belum', lbl:'⚠ Belum'}]" :key="s.val"
              @click="filterYuran = s.val"
              :class="['text-[10px] font-black px-2.5 py-1.5 rounded-lg border transition-all',
                filterYuran === s.val
                  ? s.val === 'bayar'  ? 'bg-emerald-600 text-white border-emerald-600'
                  : s.val === 'belum'  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-gray-800 text-white border-gray-800'
                  : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300']">
              {{ s.lbl }}
            </button>
          </div>
        </div>

        <!-- Kiraan hasil ditapis -->
        <div class="flex flex-wrap gap-1 items-center justify-between text-[10px]">
          <span class="font-medium text-gray-500">
            Menunjukkan <span class="font-black text-gray-800">{{ senaraiTertapis.length }}</span> daripada <span class="font-black text-gray-800">{{ jumlahPendaftaran }}</span> pendaftaran · {{ jumlahOrangTertapis }} orang
          </span>
          <div class="flex flex-wrap gap-3 font-bold">
            <span class="text-blue-600">♂ {{ kiraBilangan('Lelaki') }}</span>
            <span class="text-pink-600">♀ {{ kiraBilangan('Perempuan') }}</span>
            <span class="text-emerald-600">✓ {{ senaraiTertapis.filter(p => p.is_paid).length }} bayar</span>
            <span v-if="senaraiTertapis.filter(p => !p.is_paid).length" class="text-rose-600">
              ⚠ {{ senaraiTertapis.filter(p => !p.is_paid).length }} belum
            </span>
          </div>
        </div>
      </div>

      <!-- ── Amaran belum bayar ── -->
      <div v-if="senarai.length > 0 && jumlahBelumBayar > 0 && !filterYuran"
        class="px-6 py-2 bg-rose-50 border-b border-rose-100 flex items-center gap-2 shrink-0">
        <svg class="w-3.5 h-3.5 text-rose-500 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
        </svg>
        <p class="text-[11px] font-bold text-rose-700">
          <span class="font-black">{{ jumlahBelumBayar }} peserta</span> belum menjelaskan yuran tahunan
        </p>
      </div>

      <!-- ── Jadual ── -->
      <div class="flex-1 p-5 overflow-y-auto">
        <div v-if="hariKeluarga(acara)" class="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-wrap justify-between items-center gap-3"><div><p class="text-sm font-bold text-emerald-900">Peserta acara dan keluarga</p><p class="text-xs text-emerald-800 mt-1">Semak nama setiap ahli keluarga serta permainan yang mereka sertai.</p></div><button type="button" @click="emit('lihatAktiviti')" class="rounded-xl px-4 py-3 bg-emerald-800 text-white text-xs font-bold">Laporan Acara</button></div>
        <div v-if="senarai.length === 0" class="text-center py-12 text-gray-400 italic">
          Belum ada penyertaan ahli direkodkan.
        </div>
        <div v-else-if="senaraiTertapis.length === 0" class="flex flex-col items-center justify-center py-16 gap-3">
          <div class="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
            <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
          <p class="text-sm font-black text-gray-500">Tiada atlet sepadan dengan penapis</p>
          <button @click="resetFilter" class="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl hover:bg-emerald-100 transition-colors">
            Reset Penapis
          </button>
        </div>
        <div v-else class="overflow-x-auto border border-gray-100 rounded-xl">
          <table class="min-w-full text-left text-xs divide-y divide-gray-100">
            <thead class="bg-gray-50 font-bold text-gray-500 uppercase tracking-wider text-[10px]">
              <tr>
                <th class="px-4 py-3">No.</th>
                <th class="px-4 py-3">Nama Penuh</th>
                <th v-if="!acaraSukan(acara)" class="px-4 py-3 text-center">Bil. Orang</th>
                <th class="px-4 py-3">No. KP</th>
                <th class="px-4 py-3 text-center">Jantina</th>
                <th class="px-4 py-3 text-center">Umur</th>
                <th class="px-4 py-3">Gred SSPA</th>
                <th class="px-4 py-3">Penempatan / PTJ</th>
                <th class="px-4 py-3 text-center">Saiz</th>
                <th v-if="acaraSukan(acara)" class="px-4 py-3">Sukan Dipilih</th>
                <th class="px-4 py-3 text-center">Yuran tahunan</th>
                <th class="px-4 py-3 text-center">Bayaran acara / Peserta</th>
                <th class="px-4 py-3 text-center">Pergerakan</th>
                <th class="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr v-for="(p, idx) in senaraiTertapis" :key="p.id"
                :class="p.is_paid ? 'hover:bg-gray-50/50' : 'bg-rose-50/30 hover:bg-rose-50/60'">
                <td class="px-4 py-3 text-gray-400 font-bold">{{ idx + 1 }}</td>
                <td class="px-4 py-3">
                  <div class="font-semibold text-gray-800 uppercase">{{ p.nama_pegawai }}</div>
                  <div class="text-[10px] text-gray-400 mt-0.5">
                    {{ p.no_ahli ? 'Ahli: ' + p.no_ahli : 'Bukan Ahli' }}
                  </div>
                </td>
                <td v-if="!acaraSukan(acara)" class="px-4 py-3 text-center">
                  <input type="number" min="1" :disabled="hariKeluarga(acara) || !!p.peserta_json || p.kaedah_bayaran_snapshot !== 'PERCUMA'" :value="p.bilangan_orang || 1" @change="kemaskiniBilanganOrang(p, $event)"
                    class="w-16 rounded-lg border border-violet-200 bg-violet-50 px-2 py-1 text-center font-black text-violet-700 outline-none focus:ring-2 focus:ring-violet-300">
                </td>
                <td class="px-4 py-3 font-mono text-gray-700 tracking-wide">{{ p.no_kp }}</td>
                <td class="px-4 py-3 text-center">
                  <span :class="['inline-block px-2 py-0.5 rounded-full text-[9px] font-black',
                    p.jantina === 'Lelaki' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-pink-50 text-pink-700 border border-pink-100']">
                    {{ p.jantina === 'Lelaki' ? '♂ L' : '♀ P' }}
                  </span>
                </td>
                <td class="px-4 py-3 text-center">
                  <span class="font-bold text-gray-700">{{ hitungUmur(p.no_kp) }}</span>
                </td>
                <td class="px-4 py-3">
                  <span class="font-semibold text-gray-700 px-2 py-0.5 bg-gray-100 rounded-md">{{ p.gred_sspa || '—' }}</span>
                </td>
                <td class="px-4 py-3 text-gray-600">{{ p.penempatan || '—' }}</td>
                <td class="px-4 py-3 text-center">
                  <span class="font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md">{{ saizPendaftaran(p) }}</span>
                </td>
                <td v-if="acaraSukan(acara)" class="px-4 py-3">
                  <div class="flex flex-wrap gap-1">
                    <span v-for="sukan in safeArr(p.sukan_dipilih)" :key="sukan"
                      class="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold rounded text-[10px]">
                      {{ sukan }}
                    </span>
                    <span v-if="safeArr(p.sukan_dipilih).length === 0" class="text-gray-400 italic">Umum</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-center">
                  <span v-if="p.is_paid"
                    class="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9px] font-black rounded-full">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                    </svg>
                    BAYAR
                  </span>
                  <span v-else
                    class="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 border border-rose-200 text-rose-700 text-[9px] font-black rounded-full">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                    </svg>
                    BELUM
                  </span>
                </td>
                <td class="px-3 py-3 text-center">
                  <button @click="pesertaBayaran = p" class="rounded-xl border border-emerald-100 bg-emerald-50 p-2 text-xs font-bold text-emerald-800">
                    {{ statusPendaftaranAcara(p.status_bayaran || 'PERCUMA') }}<br>{{ wangAcara(p.jumlah_bayaran) }}<br><span class="text-[10px] underline">Lihat peserta / resit</span>
                  </button>
                </td>
                <!-- Pergerakan -->
                <td class="px-3 py-3">
                  <div v-if="p.kaedah_pergerakan" class="space-y-1">
                    <!-- Badge kaedah -->
                    <button @click="bukaModalPergerakan(p)"
                      :class="['inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-black rounded-md border transition-colors',
                        p.kaedah_pergerakan === 'Penerbangan' ? 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                        : p.kaedah_pergerakan === 'Bot'       ? 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100']">
                      <svg v-if="p.kaedah_pergerakan === 'Penerbangan'" class="w-2.5 h-2.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                      </svg>
                      <svg v-else-if="p.kaedah_pergerakan === 'Bot'" class="w-2.5 h-2.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
                      </svg>
                      <svg v-else class="w-2.5 h-2.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l1 1h1m8-1V8l3 3 3-3v8m-6 0h6"/>
                      </svg>
                      {{ p.kaedah_pergerakan }}
                    </button>
                    <!-- Tarikh & no. penerbangan -->
                    <div class="text-[9px] text-gray-500 space-y-0.5 font-mono leading-tight pl-0.5">
                      <div v-if="p.tarikh_pergi" class="flex items-center gap-1">
                        <span class="text-gray-400">↗</span>
                        <span>{{ new Date(p.tarikh_pergi).toLocaleDateString('ms-MY', { day:'2-digit', month:'short' }) }}</span>
                        <span v-if="p.masa_penerbangan_pergi" class="text-gray-400">{{ p.masa_penerbangan_pergi.substring(0,5) }}</span>
                        <span v-if="p.no_penerbangan_pergi" class="font-black text-sky-700 uppercase">{{ p.no_penerbangan_pergi }}</span>
                      </div>
                      <div v-if="p.tarikh_balik" class="flex items-center gap-1">
                        <span class="text-gray-400">↙</span>
                        <span>{{ new Date(p.tarikh_balik).toLocaleDateString('ms-MY', { day:'2-digit', month:'short' }) }}</span>
                        <span v-if="p.masa_penerbangan_balik" class="text-gray-400">{{ p.masa_penerbangan_balik.substring(0,5) }}</span>
                        <span v-if="p.no_penerbangan_balik" class="font-black text-sky-700 uppercase">{{ p.no_penerbangan_balik }}</span>
                      </div>
                    </div>
                  </div>
                  <!-- Belum diisi -->
                  <button v-else @click="bukaModalPergerakan(p)"
                    class="w-7 h-7 flex items-center justify-center rounded-lg bg-gray-50 border border-gray-200 text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                    title="Isi maklumat pergerakan">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
                    </svg>
                  </button>
                </td>
                <!-- Aksi -->
                <td class="px-3 py-3 text-center">
                  <button @click="padamPeserta(p)"
                    class="w-7 h-7 flex items-center justify-center rounded-lg text-rose-400 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                    title="Buang peserta">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  </Transition>

  <!-- ═══════ MODAL TAMBAH PESERTA ═══════ -->


  <!-- ═══════ MODAL PERGERAKAN PESERTA ═══════ -->
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="modalPergerakan.show" class="admin-dialog fixed inset-0 z-[70] flex items-center justify-center p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full dialog-regular overflow-hidden">

          <!-- Header -->
          <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-start">
            <div>
              <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-600">Maklumat Pergerakan</p>
              <h4 class="dialog-title text-sm font-black text-gray-900 leading-tight">{{ modalPergerakan.peserta?.nama_pegawai }}</h4>
            </div>
            <button @click="modalPergerakan.show = false" class="w-8 h-8 flex items-center justify-center rounded-xl bg-gray-100 text-gray-400 hover:bg-gray-200 transition-colors">✕</button>
          </div>

          <div class="p-5 space-y-4">
            <!-- Ralat -->
            <div v-if="modalPergerakan.ralat" class="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-700">
              {{ modalPergerakan.ralat }}
            </div>

            <!-- Kaedah Pergerakan -->
            <div>
              <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-2">Kaedah Pergerakan</label>
              <div class="flex gap-2">
                <button v-for="k in ['Darat','Bot','Penerbangan']" :key="k" type="button"
                  @click="modalPergerakan.form.kaedah_pergerakan = modalPergerakan.form.kaedah_pergerakan === k ? '' : k"
                  :class="['flex-1 py-2.5 text-xs font-bold rounded-xl border transition-all',
                    modalPergerakan.form.kaedah_pergerakan === k
                      ? k === 'Penerbangan' ? 'bg-sky-600 text-white border-sky-600'
                      : k === 'Bot' ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300']">
                  {{ k === 'Penerbangan' ? '✈ Penerbangan' : k === 'Bot' ? '⛵ Bot' : '🚗 Darat' }}
                </button>
              </div>
            </div>

            <!-- Tarikh Pergi & Balik -->
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">Tarikh Pergi</label>
                <input type="date" v-model="modalPergerakan.form.tarikh_pergi"
                  class="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500">
              </div>
              <div>
                <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">Tarikh Balik</label>
                <input type="date" v-model="modalPergerakan.form.tarikh_balik"
                  class="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500">
              </div>
            </div>

            <!-- Butiran Penerbangan (hanya tunjuk kalau pilih Penerbangan) -->
            <Transition name="modal-fade">
              <div v-if="modalPergerakan.form.kaedah_pergerakan === 'Penerbangan'" class="space-y-3 p-4 bg-sky-50 border border-sky-100 rounded-xl">
                <p class="text-[10px] font-black text-sky-700 uppercase tracking-widest">Butiran Penerbangan</p>

                <!-- Pergi -->
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[10px] font-bold text-sky-600 mb-1">No. Penerbangan (Pergi)</label>
                    <input type="text" v-model="modalPergerakan.form.no_penerbangan_pergi"
                      placeholder="cth: AK123"
                      class="w-full border border-sky-200 rounded-lg p-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 uppercase">
                  </div>
                  <div>
                    <label class="block text-[10px] font-bold text-sky-600 mb-1">Masa Berlepas (Pergi)</label>
                    <input type="time" v-model="modalPergerakan.form.masa_penerbangan_pergi"
                      class="w-full border border-sky-200 rounded-lg p-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500">
                  </div>
                </div>

                <!-- Balik -->
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[10px] font-bold text-sky-600 mb-1">No. Penerbangan (Balik)</label>
                    <input type="text" v-model="modalPergerakan.form.no_penerbangan_balik"
                      placeholder="cth: AK456"
                      class="w-full border border-sky-200 rounded-lg p-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 uppercase">
                  </div>
                  <div>
                    <label class="block text-[10px] font-bold text-sky-600 mb-1">Masa Berlepas (Balik)</label>
                    <input type="time" v-model="modalPergerakan.form.masa_penerbangan_balik"
                      class="w-full border border-sky-200 rounded-lg p-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500">
                  </div>
                </div>
              </div>
            </Transition>
          </div>

          <!-- Footer -->
          <div class="px-6 pb-5 flex gap-2">
            <button @click="modalPergerakan.show = false"
              class="flex-1 py-2.5 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              Batal
            </button>
            <button @click="simpanPergerakan" :disabled="modalPergerakan.menyimpan"
              class="flex-1 py-2.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-xl transition-colors flex items-center justify-center gap-1.5">
              <svg v-if="modalPergerakan.menyimpan" class="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Simpan
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
  <SemakanBayaranAcara :peserta="pesertaBayaran" @tutup="pesertaBayaran = null" @disemak="emit('pesertaDitambah')" />
</template>

<script setup>
import { useAdminConfirm } from '../../composables/useAdminConfirm';
const confirmAdmin = useAdminConfirm();
import SemakanBayaranAcara from './SemakanBayaranAcara.vue';
import { statusPendaftaranAcara, wangAcara } from '../../utils/acaraBayaran';
import { ref, computed, watch } from 'vue';
import api from '../../services/api';
import { useToast } from '../../composables/useToast';

const toast = useToast();
const pesertaBayaran = ref(null);

import { hariKeluarga, acaraSukan } from '../../utils/acaraKategori.js';
const props = defineProps({
  acara: Object,
  show: Boolean,
  kaedahBayaran: { type: String, default: 'PERCUMA' },
  namaAcara: { type: String, default: '' },
  acaraId: { type: Number, default: null },
  hadPeserta: { type: Number, default: null },
  senaraiSukan: { type: Array, default: () => [] },
  senarai: { type: Array, default: () => [] }
});

const emit = defineEmits(['tutup', 'pesertaDitambah', 'pesertaDipadam', 'lihatAktiviti', 'daftarPeserta']);

// ── Filter state ──
const carian        = ref('');
const filterSukan   = ref('');
const filterGred    = ref('');
const filterPenempatan = ref('');
const filterJantina = ref('Semua');
const filterYuran   = ref('');

const resetFilter = () => {
  carian.value = '';
  filterSukan.value = '';
  filterGred.value = '';
  filterPenempatan.value = '';
  filterJantina.value = 'Semua';
  filterYuran.value = '';
};

watch(() => props.acaraId, resetFilter);
const adaFilter = computed(() =>
  carian.value || filterSukan.value || filterGred.value ||
  filterPenempatan.value || filterJantina.value !== 'Semua' || filterYuran.value
);

// ── Senarai unik untuk dropdown ──
const saizPendaftaran = p => {
  const orang = safeArr(p.peserta_json);
  return orang.length ? orang.map(o => o.saiz_baju || '—').join(', ') : (acaraSukan(props.acara) && p.saiz_baju) || '—';
};
const safeArr = (v) => {
  if (!v) return [];
  try {
    const values = Array.isArray(v) ? v : JSON.parse(v);
    return Array.isArray(values) ? values : [];
  } catch { return []; }
};

const rankGred = (gred) => {
  if (!gred || gred === '—') return 0;
  const g = String(gred).toUpperCase().trim();
  if (g.startsWith('JUSA')) return 10000;
  const m = g.match(/(\d+)/);
  return m ? parseInt(m[1]) : 1;
};

const senaraiSukanUnik = computed(() => {
  const s = new Set();
  props.senarai.forEach(p => safeArr(p.sukan_dipilih).forEach(x => s.add(x)));
  return [...s].sort();
});

const senaraiGredUnik = computed(() =>
  [...new Set(props.senarai.map(p => p.gred_sspa).filter(Boolean))].sort()
);

const senaraiPenempatanUnik = computed(() =>
  [...new Set(props.senarai.map(p => p.penempatan).filter(Boolean))].sort()
);

// ── Senarai tertapis ──
const senaraiTertapis = computed(() => {
  return props.senarai.filter(p => {
    const kata = carian.value.toLowerCase().trim();
    if (kata && !(p.nama_pegawai || '').toLowerCase().includes(kata) &&
                !(p.no_kp || '').includes(kata)) return false;

    if (filterSukan.value) {
      const sukan = safeArr(p.sukan_dipilih);
      if (!sukan.includes(filterSukan.value)) return false;
    }

    if (filterGred.value && p.gred_sspa !== filterGred.value) return false;

    if (filterPenempatan.value && p.penempatan !== filterPenempatan.value) return false;

    if (filterJantina.value !== 'Semua' && p.jantina !== filterJantina.value) return false;

    if (filterYuran.value === 'bayar'  && !p.is_paid) return false;
    if (filterYuran.value === 'belum'  && p.is_paid)  return false;

    return true;
  }).sort((a, b) => rankGred(b.gred_sspa) - rankGred(a.gred_sspa));
});

const kiraBilangan = (jantina) => senaraiTertapis.value.filter(p => p.jantina === jantina).length;

// ── Stat keseluruhan ──
const jumlahPendaftaran = computed(() => props.senarai.length);
const jumlahOrang = computed(() => props.senarai.reduce((jumlah, p) => jumlah + Number(p.bilangan_orang || 1), 0));
const jumlahOrangTertapis = computed(() => senaraiTertapis.value.reduce((jumlah, p) => jumlah + Number(p.bilangan_orang || 1), 0));
const isPenuh = computed(() => props.hadPeserta !== null && jumlahOrang.value >= props.hadPeserta);
const peratusIsian = computed(() => props.hadPeserta ? Math.round((jumlahOrang.value / props.hadPeserta) * 100) : 0);
const jumlahBelumBayar = computed(() => props.senarai.filter(p => !p.is_paid).length);

// ── Modal tambah peserta ──
const kemaskiniBilanganOrang = async (peserta, event) => {
  const input = event.target;
  const nilaiLama = Number(peserta.bilangan_orang || 1);
  const nilaiBaharu = parseInt(input.value);
  if (!Number.isInteger(nilaiBaharu) || nilaiBaharu < 1) {
    input.value = nilaiLama;
    return toast.ralat('Bilangan orang mestilah sekurang-kurangnya 1.');
  }
  try {
    const res = await api.put(`/acara/admin/bilangan-orang/${peserta.id}`, { bilangan_orang: nilaiBaharu });
    if (res.data.success) {
      toast.sukses(res.data.message);
      emit('pesertaDitambah');
    }
  } catch (err) {
    input.value = nilaiLama;
    toast.ralat(err.response?.data?.message || 'Gagal mengemaskini bilangan orang.');
  }
};

const hitungUmur = (no_kp) => {
  if (!no_kp) return '—';
  const clean = no_kp.replace(/-/g, '');
  if (clean.length < 6) return '—';
  const yy = parseInt(clean.substring(0, 2));
  const mm = parseInt(clean.substring(2, 4));
  const dd = parseInt(clean.substring(4, 6));
  const tahunSemasa2D = new Date().getFullYear() % 100;
  const tahun = yy <= tahunSemasa2D ? 2000 + yy : 1900 + yy;
  const lahir = new Date(tahun, mm - 1, dd);
  const today = new Date();
  let umur = today.getFullYear() - lahir.getFullYear();
  if (today.getMonth() < lahir.getMonth() ||
    (today.getMonth() === lahir.getMonth() && today.getDate() < lahir.getDate())) umur--;
  return (isNaN(umur) || umur < 0 || umur > 120) ? '—' : umur + ' thn';
};

// ── Modal Pergerakan ──
const formPergerakanKosong = () => ({
  kaedah_pergerakan: '',
  tarikh_pergi: '',
  tarikh_balik: '',
  no_penerbangan_pergi: '',
  masa_penerbangan_pergi: '',
  no_penerbangan_balik: '',
  masa_penerbangan_balik: '',
});

const modalPergerakan = ref({
  show: false,
  peserta: null,
  form: formPergerakanKosong(),
  menyimpan: false,
  ralat: '',
});

const bukaModalPergerakan = (p) => {
  modalPergerakan.value = {
    show: true,
    peserta: p,
    form: {
      kaedah_pergerakan:      p.kaedah_pergerakan      || '',
      tarikh_pergi:           p.tarikh_pergi ? p.tarikh_pergi.substring(0, 10) : '',
      tarikh_balik:           p.tarikh_balik ? p.tarikh_balik.substring(0, 10) : '',
      no_penerbangan_pergi:   p.no_penerbangan_pergi   || '',
      masa_penerbangan_pergi: p.masa_penerbangan_pergi || '',
      no_penerbangan_balik:   p.no_penerbangan_balik   || '',
      masa_penerbangan_balik: p.masa_penerbangan_balik || '',
    },
    menyimpan: false,
    ralat: '',
  };
};

const simpanPergerakan = async () => {
  const mp = modalPergerakan.value;
  mp.menyimpan = true;
  mp.ralat = '';
  try {
    const res = await api.put(`/acara/admin/pergerakan-peserta/${mp.peserta.id}`, mp.form);
    if (res.data.success) {
      mp.show = false;
      emit('pesertaDitambah');
    }
  } catch (err) {
    mp.ralat = err.response?.data?.message || 'Gagal menyimpan maklumat pergerakan.';
  } finally {
    mp.menyimpan = false;
  }
};

// ── Padam peserta ──
const padamPeserta = async (p) => {
  if (!await confirmAdmin(`Buang "${p.nama_pegawai}" daripada acara ini?\n\nTindakan ini tidak boleh dibatalkan.`, 'Padam')) return;
  try {
    const res = await api.delete(`/acara/admin/padam-peserta/${p.id}`);
    if (res.data.success) {
      emit('pesertaDitambah');
    } else {
      toast.ralat(res.data.message || 'Gagal memadam peserta.');
    }
  } catch (err) {
    toast.ralat(err.response?.data?.message || 'Ralat semasa memadam peserta.');
  }
};

// ── Cetak senarai yang ditapis ──

</script>

<style scoped>
.modal-fade-enter-active { transition: opacity 0.18s ease; }
.modal-fade-leave-active { transition: opacity 0.15s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
</style>
