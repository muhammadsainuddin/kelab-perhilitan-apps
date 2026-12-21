
<template>
  <Transition name="fullscreen-fade">
    <div v-if="show" class="admin-pane fixed inset-0 z-50 bg-gray-50 flex flex-col" role="dialog" aria-modal="true" aria-labelledby="tajuk-borang-acara">

      <!-- HEADER BAR -->
      <div class="bg-white border-b border-gray-200 px-4 sm:px-8 py-4 flex items-center justify-between shrink-0 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-[#0F4C3A]/10 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-[#0F4C3A]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          </div>
          <div>
            <p class="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Pengurusan Acara</p>
            <h2 id="tajuk-borang-acara" class="dialog-title text-base font-black text-gray-900 leading-tight">{{ modEdit ? 'Kemaskini Maklumat Acara' : 'Cipta Acara Baru' }}</h2>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button @click="emit('tutup')"
            :disabled="menyimpan" class="border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors">
            Batal
          </button>
          <button v-if="langkah === 4" @click="simpan" :disabled="menyimpan"
            class="bg-[#0F4C3A] hover:bg-[#0c3d2e] text-white font-bold px-6 py-2.5 rounded-xl text-sm shadow-sm transition-colors disabled:opacity-60 flex items-center gap-2 justify-center">
            <svg v-if="menyimpan" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
            {{ menyimpan ? 'Menyimpan...' : (modEdit ? 'Simpan Perubahan' : 'Cipta Acara') }}
          </button>
        </div>
      </div>

      <nav aria-label="Langkah borang acara" class="shrink-0 bg-white border-b border-gray-200 px-4 sm:px-8 overflow-x-auto">
        <ol class="flex max-w-7xl mx-auto gap-2 py-3 min-w-max">
          <li v-for="(tajuk, index) in langkahTajuk" :key="tajuk">
            <button type="button" @click="pergiKe(index + 1)" :disabled="menyimpan" :aria-current="langkah === index + 1 ? 'step' : undefined"
              :class="langkah === index + 1 ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'border-transparent text-gray-500 hover:bg-gray-50'"
              class="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold">
              <span class="flex items-center justify-center w-6 h-6 rounded-full" :class="langkah === index + 1 ? 'bg-emerald-800 text-white' : 'bg-gray-100'">{{ index + 1 }}</span>{{ tajuk }}
            </button>
          </li>
        </ol>
      </nav>
      <!-- BODY -->
      <div ref="badanBorang" class="flex-1 overflow-y-auto">
        <div class="max-w-7xl mx-auto p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6">

          <!-- KIRI: Form Fields -->
          <div v-show="langkah !== 4 || errorMsg" :class="langkah === 4 ? 'lg:col-span-3' : 'lg:col-span-2'" class="space-y-5">

            <div v-if="errorMsg" ref="ralatBorang" role="alert" tabindex="-1"
              class="flex items-start gap-2.5 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-sm font-medium">
              <svg class="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              {{ errorMsg }}
            </div>

            <!-- Maklumat Asas -->
            <div v-show="langkah === 1" class="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
              <div class="flex items-center gap-2 pb-3 border-b border-gray-100">
                <div class="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                  <svg class="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <h4 class="text-xs font-black text-gray-600 uppercase tracking-widest">Maklumat Asas</h4>
              </div>

              <div>
                <label for="acara-nama_acara" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                  Nama Acara <span class="text-rose-500 font-black">*</span>
                </label>
                <input type="text" id="acara-nama_acara" v-model="form.nama_acara"
                  :placeholder="kategoriDipilih?.contoh || 'cth: Hari Keluarga PERHILITAN 2027'" maxlength="255"
                  class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all">
              </div>

              <fieldset>
                <legend class="text-sm font-bold text-gray-700 mb-2">Acara ini jenis apa? <span class="text-rose-500">*</span></legend>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button v-for="kategori in kategoriAcara" :key="kategori.id" type="button" @click="pilihKategori(kategori)" :aria-pressed="form.kategori_acara === kategori.id"
                    class="text-left rounded-xl border p-3 transition-colors" :class="form.kategori_acara === kategori.id ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600' : 'border-gray-200 hover:bg-gray-50'">
                    <span class="block text-sm font-bold text-gray-800">{{ kategori.nama }} <span v-if="form.kategori_acara === kategori.id" class="text-emerald-700" aria-hidden="true">✓</span></span>
                    <span class="block text-xs text-gray-500 mt-1">{{ kategori.bantuan }}</span>
                  </button>
                </div>
              </fieldset>
              <div>
                <div v-if="modEdit">
                  <label for="acara-status" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">Status acara</label>
                  <select id="acara-status" v-model="form.status"
                    class="w-full border border-gray-200 rounded-xl p-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
                    <option value="AKTIF">AKTIF — Daftar Terbuka</option>
                    <option value="TUTUP">TUTUP — Pendaftaran Ditutup</option>
                    <option value="SELESAI">SELESAI — Sesi Tamat</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Konfigurasi Sukan -->
            <div v-show="langkah === 2 && form.jenis_acara === 'SUKAN'" class="bg-white rounded-2xl border border-emerald-200 p-5 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-emerald-100">
                <div class="flex items-center gap-2">
                  <div class="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                    <svg class="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <h4 class="text-xs font-black text-gray-600 uppercase tracking-widest">Konfigurasi Sukan</h4>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="text-[11px] font-bold text-gray-500">Benarkan Pelbagai Sukan?</span>
                  <button type="button" role="switch" :aria-checked="form.benarkan_pelbagai_sukan" aria-label="Benarkan peserta memilih lebih daripada satu sukan" @click="form.benarkan_pelbagai_sukan = !form.benarkan_pelbagai_sukan"
                    :class="form.benarkan_pelbagai_sukan ? 'bg-emerald-600' : 'bg-gray-200'"
                    class="relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0">
                    <span :class="form.benarkan_pelbagai_sukan ? 'translate-x-5' : 'translate-x-0.5'"
                      class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 block"></span>
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-gray-500 uppercase mb-2">Klik untuk Pilih / Buang Sukan:</label>
                <div class="flex flex-wrap gap-1.5">
                  <button type="button" v-for="sukan in sukanPreset" :key="sukan" @click="toggleSukanPreset(sukan)"
                    :class="form.senarai_sukan.includes(sukan)
                      ? 'bg-[#0F4C3A] text-white border-[#0F4C3A] shadow-sm'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50'"
                    class="text-xs px-3 py-1.5 border rounded-lg font-semibold transition-all">
                    {{ sukan }}
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-gray-500 uppercase mb-2">Tambah Sukan Lain:</label>
                <div class="flex gap-2">
                  <input type="text" v-model="inputSukanManual" @keyup.enter="tambahSukanKeSenarai"
                    placeholder="cth: Gasing Moden, Tarik Tali..."
                    class="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
                  <button type="button" @click="tambahSukanKeSenarai"
                    class="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2.5 text-xs font-bold rounded-xl transition-colors shrink-0">
                    Tambah
                  </button>
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-gray-600 uppercase mb-2">
                  Senarai Dipilih ({{ form.senarai_sukan.length }}):
                </label>
                <div v-if="form.senarai_sukan.length === 0"
                  class="text-xs text-amber-600 font-medium bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                  Sila pilih sekurang-kurangnya satu sukan.
                </div>
                <div v-else class="flex flex-wrap gap-1.5">
                  <span v-for="sukan in form.senarai_sukan" :key="sukan"
                    class="inline-flex items-center gap-1.5 text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg font-semibold">
                    {{ sukan }}
                    <button type="button" @click="padamSukanDariSenarai(sukan)"
                      class="text-emerald-400 hover:text-rose-500 font-black transition-colors text-sm leading-none">×</button>
                  </span>
                </div>
              </div>
            </div>

            <!-- Masa & Lokasi -->
            <div v-show="langkah === 1" class="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
              <div class="flex items-center gap-2 pb-3 border-b border-gray-100">
                <div class="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                  <svg class="w-3.5 h-3.5 text-blue-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                </div>
                <h4 class="text-xs font-black text-gray-600 uppercase tracking-widest">Masa & Lokasi</h4>
              </div>
              <div>
                <label for="acara-lokasi" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">Lokasi Aktiviti</label>
                <input type="text" id="acara-lokasi" v-model="form.lokasi"
                  placeholder="cth: Stadium MSN Bukit Jalil, Kuala Lumpur"
                  class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="acara-tarikh_acara" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">Tarikh Mula Acara</label>
                  <input type="date" id="acara-tarikh_acara" v-model="form.tarikh_acara"
                    class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
                </div>
                <div>
                  <label for="acara-tarikh_tamat" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">Tarikh Tamat Acara</label>
                  <input type="date" id="acara-tarikh_tamat" v-model="form.tarikh_tamat"
                    :min="form.tarikh_acara || undefined"
                    class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
                </div>
              </div>
              <p class="text-xs text-gray-400">Untuk acara sehari, tarikh tamat boleh dikosongkan.</p>
            </div>

            <div v-show="langkah === 2" class="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
              <h4 class="text-xs font-black text-gray-600 uppercase tracking-widest">Pendaftaran peserta</h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="acara-tarikh_tutup" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">Tarikh Tutup Pendaftaran</label>
                  <input type="date" id="acara-tarikh_tutup" v-model="form.tarikh_tutup"
                    class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
                </div>
                <div>
                  <label for="acara-had_peserta" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">Had Peserta</label>
                  <div class="relative">
                    <input type="number" id="acara-had_peserta" v-model.number="form.had_peserta" min="1"
                      placeholder="Tiada had (kosongkan)"
                      class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 pr-10">
                    <span class="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400">org</span>
                  </div>
                  <p class="text-[10px] text-gray-400 mt-1">Kosongkan jika tiada had.</p>
                </div>
              </div>

              <!-- Kategori Jantina -->
              <details :open="form.kategori_jantina !== 'Semua'" class="rounded-xl border border-gray-100 p-3">
                <summary class="cursor-pointer text-sm font-semibold text-gray-600 mb-3">Hadkan jantina peserta <span class="text-xs font-normal">(pilihan)</span></summary>
                <label class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2">Kategori Jantina Peserta</label>
                <div class="flex gap-2 flex-wrap">
                  <button v-for="j in ['Semua','Lelaki','Perempuan']" :key="j" type="button"
                    @click="form.kategori_jantina = j"
                    :class="['px-4 py-2 rounded-xl text-xs font-bold border transition-all',
                      form.kategori_jantina === j
                        ? j === 'Lelaki'   ? 'bg-blue-600 text-white border-blue-600'
                        : j === 'Perempuan' ? 'bg-pink-500 text-white border-pink-500'
                        : 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300']">
                    <span v-if="j === 'Lelaki'">♂ Lelaki Sahaja</span>
                    <span v-else-if="j === 'Perempuan'">♀ Perempuan Sahaja</span>
                    <span v-else>Semua Jantina</span>
                  </button>
                </div>
                <p class="text-[10px] text-gray-400 mt-1.5">Ahli yang tidak memenuhi syarat jantina tidak boleh mendaftar.</p>
              </details>
            </div>

            <TetapanPenyertaanAcara v-model="form" v-model:qr-file="failQr" :api-base="apiBase" :bahagian="langkah === 1 ? 'aktiviti' : langkah === 2 ? 'bayaran' : 'tiada'" />

            <!-- Maklumat Urusetia -->
            <div v-show="langkah === 3" class="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
              <div class="flex items-center gap-2 pb-3 border-b border-gray-100">
                <div class="w-6 h-6 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                  <svg class="w-3.5 h-3.5 text-violet-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </div>
                <h4 class="text-xs font-black text-gray-600 uppercase tracking-widest">Maklumat Urusetia</h4>
              </div>
              <label class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide">Nama Urusetia
                <input type="text" v-model="form.nama_urusetia" maxlength="150" placeholder="cth: Abdullah Zawawi"
                  class="mt-1.5 w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30">
              </label>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="acara-emel_urusetia" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">E-mel Urusetia</label>
                  <input type="email" id="acara-emel_urusetia" v-model="form.emel_urusetia"
                    placeholder="urusetia@kelabperhilitan.my"
                    class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
                </div>
                <div>
                  <label for="acara-no_tel_urusetia" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">No. Telefon Urusetia</label>
                  <input type="text" id="acara-no_tel_urusetia" v-model="form.no_tel_urusetia"
                    placeholder="013X-XXXXXXX"
                    class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
                </div>
              </div>
              <div>
                <label for="acara-link_google_form" class="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                  Link Google Form
                  <span class="ml-1.5 text-[10px] font-semibold text-gray-400 normal-case tracking-normal">(Pilihan)</span>
                </label>
                <input type="url" id="acara-link_google_form" v-model="form.link_google_form"
                  placeholder="https://forms.gle/..."
                  class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500">
                <p class="text-[10px] text-gray-400 mt-1">Jika diisi, ahli akan diarahkan isi borang ini selepas mendaftar acara.</p>
              </div>
            </div>

            <!-- Keterangan -->
            <div v-show="langkah === 1" class="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
              <div class="flex items-center gap-2 pb-3 border-b border-gray-100">
                <div class="w-6 h-6 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                  <svg class="w-3.5 h-3.5 text-amber-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
                <h4 class="text-xs font-black text-gray-600 uppercase tracking-widest">Keterangan / Atur Cara</h4>
              </div>
              <textarea v-model="form.keterangan" rows="5"
                placeholder="Perincian kelayakan atlet, pakaian, syarat, jadual pertandingan, dsb."
                class="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none"></textarea>
            </div>

          </div>

          <section v-if="langkah === 4" class="lg:col-span-1 bg-white border border-gray-200 rounded-2xl p-5 space-y-4 self-start">
            <h3 class="text-lg font-black text-gray-900">Semak sebelum simpan</h3>
            <p class="text-sm text-gray-500">Pastikan butiran acara dan bayaran betul. Tekan Ubah untuk kembali ke bahagian berkaitan.</p>
            <button v-for="(tajuk, index) in langkahTajuk.slice(0, 3)" :key="tajuk" type="button" @click="pergiKe(index + 1)" class="w-full flex justify-between gap-3 text-sm rounded-xl border border-gray-200 p-3 hover:bg-gray-50">{{ tajuk }}<span class="font-bold text-emerald-700">Ubah</span></button>
          </section>
          <aside v-if="langkah !== 3" :class="langkah === 4 ? 'lg:col-span-2' : 'lg:col-span-1'" class="self-start lg:sticky lg:top-0 bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div class="bg-[#0F4C3A] p-5 text-white">
              <p class="text-xs text-emerald-100 mb-2">{{ kategoriDipilih?.nama || 'Ringkasan acara' }}</p>
              <h3 class="text-lg font-black break-words">{{ form.nama_acara || 'Nama acara anda' }}</h3>
              <p class="text-sm text-emerald-100 mt-2">{{ formatTarikh(form.tarikh_acara) }}<span v-if="form.tarikh_tamat && form.tarikh_tamat !== form.tarikh_acara"> hingga {{ formatTarikh(form.tarikh_tamat) }}</span></p>
              <p class="text-sm text-emerald-100 mt-1 break-words">{{ form.lokasi || 'Lokasi belum diisi' }}</p>
            </div>
            <div class="p-5 space-y-4 text-sm text-gray-600">
              <p class="text-xl font-black text-gray-900">{{ form.kaedah_bayaran !== 'PERCUMA' ? `${wang(form.harga_seorang)} / peserta` : 'Penyertaan percuma' }}</p>
              <p v-if="form.kaedah_bayaran !== 'PERCUMA'" class="text-xs font-semibold text-emerald-800">{{ form.kaedah_bayaran === 'TOYYIBPAY_FPX' ? 'FPX ToyyibPay' : 'QR manual' }}</p>
              <dl class="space-y-2">
                <div class="flex justify-between gap-4"><dt>Had peserta</dt><dd class="font-semibold text-gray-800">{{ form.had_peserta || 'Tiada had' }}</dd></div>
                <div class="flex justify-between gap-4"><dt>Pendaftaran tutup</dt><dd class="font-semibold text-gray-800">{{ formatTarikh(form.tarikh_tutup) }}</dd></div>
                <div class="flex justify-between gap-4"><dt>Yuran tahunan</dt><dd class="font-semibold text-gray-800">{{ form.wajib_yuran_tahunan ? 'Wajib selesai' : 'Tidak diwajibkan' }}</dd></div>
                <div class="flex justify-between gap-4"><dt>Saiz baju</dt><dd class="font-semibold text-gray-800">{{ wajibSaiz(form) ? 'Wajib diisi' : 'Tidak diwajibkan' }}</dd></div>
                <div class="flex justify-between gap-4"><dt>Jantina peserta</dt><dd class="font-semibold text-gray-800">{{ form.kategori_jantina }}</dd></div>
              </dl>
              <div v-if="aktivitiRingkasan.length"><h4 class="font-bold text-gray-800 mb-2">Aktiviti</h4><ol class="list-decimal pl-5 space-y-1"><li v-for="aktiviti in aktivitiRingkasan" :key="aktiviti">{{ aktiviti }}</li></ol></div>
              <div v-if="form.jenis_acara === 'SUKAN' && form.senarai_sukan.length"><h4 class="font-bold text-gray-800">Sukan dipertandingkan</h4><p>{{ form.senarai_sukan.join(', ') }}</p></div>
              <div v-if="form.pakej_peserta"><h4 class="font-bold text-gray-800">Pakej peserta</h4><p class="whitespace-pre-line">{{ form.pakej_peserta }}</p></div>
              <div v-if="langkah === 4" class="space-y-3 border-t border-gray-100 pt-3">
                <p v-if="form.keterangan" class="whitespace-pre-line">{{ form.keterangan }}</p>
                <p><strong>Urusetia:</strong> {{ form.nama_urusetia || 'Belum diisi' }}<br>{{ form.emel_urusetia }}<br>{{ form.no_tel_urusetia }}</p>
                <p v-if="form.link_google_form" class="break-all"><strong>Borang tambahan:</strong> {{ form.link_google_form }}</p>
                <div v-if="form.kaedah_bayaran === 'QR_MANUAL'" class="space-y-2">
                  <p><strong>Penerima bayaran:</strong> {{ form.nama_penerima }}</p>
                  <img v-if="qrRingkasan" :src="qrRingkasan" alt="QR bayaran acara" class="w-40 h-40 object-contain">
                  <p class="whitespace-pre-line">{{ form.arahan_bayaran }}</p>
                  <p>Hantar resit dalam {{ form.tempoh_bayaran_jam }} jam<span v-if="form.tarikh_akhir_resit"> · Selewat-lewatnya {{ formatTarikh(form.tarikh_akhir_resit) }}</span></p>
                </div>
                <div v-if="form.kaedah_bayaran === 'TOYYIBPAY_FPX'" class="rounded-xl bg-sky-50 p-3 text-xs text-sky-900">FPX ToyyibPay mengikut bilangan peserta. Tiada resit manual diperlukan.</div>
                <p v-if="form.kaedah_bayaran !== 'PERCUMA'" class="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Peserta boleh mendaftar melalui apps dan melengkapkan bayaran mengikut kaedah yang dipilih.</p>
                <div v-if="posterRingkasan.length" class="grid grid-cols-2 gap-2"><img v-for="(src, index) in posterRingkasan" :key="src" :src="src" :alt="`Poster acara ${index + 1}`" class="w-full aspect-video object-contain bg-gray-50 rounded-lg"></div>
              </div>
            </div>
          </aside>

          <!-- KANAN: Image Upload Panel -->
          <div v-show="langkah === 3" class="lg:col-span-1">
            <div class="sticky top-6 space-y-4">

              <!-- Image Upload Card -->
              <div class="bg-white rounded-2xl border border-gray-200 p-5">
                <div class="flex items-center justify-between mb-4">
                  <div class="flex items-center gap-2">
                    <div class="w-6 h-6 rounded-lg bg-rose-50 flex items-center justify-center shrink-0">
                      <svg class="w-3.5 h-3.5 text-rose-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                      </svg>
                    </div>
                    <h4 class="text-xs font-black text-gray-600 uppercase tracking-widest">Gambar / Poster</h4>
                  </div>
                  <span class="text-[11px] font-black px-2.5 py-1 rounded-lg tabular-nums"
                    :class="failGambar.length >= MAX_GAMBAR ? 'bg-rose-50 text-rose-600' : 'bg-gray-100 text-gray-500'">
                    {{ failGambar.length }}/{{ MAX_GAMBAR }}
                  </span>
                </div>

                <!-- Existing images (edit mode, no new images selected yet) -->
                <div v-if="modEdit && gambarSedia.length > 0 && failGambar.length === 0"
                  class="mb-4 p-3 bg-sky-50 border border-sky-100 rounded-xl">
                  <p class="text-[11px] font-black text-sky-700 mb-1">{{ gambarSedia.length }} gambar sedia ada</p>
                  <p class="text-[11px] text-sky-600 mb-2">Tekan ✕ untuk buang gambar, atau muat naik baru untuk gantikan semua.</p>
                  <div class="grid grid-cols-4 gap-1.5">
                    <div v-for="(fn, i) in gambarSedia" :key="fn"
                      class="relative aspect-square rounded-lg overflow-hidden bg-sky-100 border border-sky-200">
                      <img :src="`${apiBase}/uploads/images/${fn}`" alt="Gambar acara" class="w-full h-full object-cover"
                        @error="e => { e.target.style.display='none'; }">
                      <button @click.prevent="padamGambarSedia(i)"
                        class="absolute top-1 right-1 w-5 h-5 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center text-[10px] font-black shadow">
                        ✕
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Drop zone -->
                <label v-if="failGambar.length < MAX_GAMBAR" class="block cursor-pointer group">
                  <input ref="inputGambar" type="file" multiple accept="image/*" @change="handleFileChange" class="hidden">
                  <div class="border-2 border-dashed border-gray-200 group-hover:border-emerald-400 group-hover:bg-emerald-50/40 rounded-xl py-8 px-4 text-center transition-all">
                    <svg class="w-9 h-9 text-gray-300 group-hover:text-emerald-400 mx-auto mb-2.5 transition-colors" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.338-2.32 5.25 5.25 0 011.813 6.526A4.5 4.5 0 0117.25 19.5H6.75z"/>
                    </svg>
                    <p class="text-sm font-bold text-gray-500 group-hover:text-emerald-600 transition-colors">Klik untuk pilih gambar</p>
                    <p class="text-[11px] text-gray-400 mt-1">
                      <span class="font-semibold text-emerald-600">{{ MAX_GAMBAR - failGambar.length }}</span> slot lagi tersedia
                    </p>
                  </div>
                </label>
                <div v-else
                  class="border-2 border-dashed border-amber-200 bg-amber-50/50 rounded-xl py-4 text-center">
                  <p class="text-xs text-amber-600 font-bold">Had {{ MAX_GAMBAR }} gambar dicapai</p>
                  <p class="text-[11px] text-amber-500 mt-0.5">Buang gambar untuk muat naik yang baru.</p>
                </div>

                <!-- Preview Grid -->
                <div v-if="failGambar.length > 0" class="mt-3 grid grid-cols-3 gap-2">
                  <div v-for="(item, idx) in failGambar" :key="idx"
                    class="relative rounded-xl overflow-hidden aspect-square border-2 transition-all"
                    :class="idx === 0 ? 'border-emerald-400' : 'border-gray-200'">
                    <img :src="item.preview" :alt="`Gambar ${idx + 1}`" class="w-full h-full object-cover">
                    <button @click.prevent="buangGambar(idx)"
                      class="absolute top-1.5 right-1.5 w-7 h-7 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center text-xs font-black shadow-md">
                      ✕
                    </button>
                    <div v-if="idx === 0"
                      class="absolute bottom-1.5 left-1.5 bg-emerald-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow-sm">
                      UTAMA
                    </div>
                    <div class="absolute bottom-1.5 right-1.5 bg-black/50 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {{ idx + 1 }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Panduan -->
              <div class="bg-blue-50 rounded-2xl border border-blue-100 p-4">
                <h5 class="text-[11px] font-black text-blue-700 uppercase tracking-widest mb-3">Panduan Gambar</h5>
                <ul class="space-y-2">
                  <li class="flex items-start gap-2 text-[11px] text-blue-700">
                    <span class="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0"></span>
                    <span>Muat naik maksimum <strong>{{ MAX_GAMBAR }} gambar</strong> setiap acara</span>
                  </li>
                  <li class="flex items-start gap-2 text-[11px] text-blue-700">
                    <span class="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0"></span>
                    <span>Gambar <strong>pertama</strong> dijadikan poster utama</span>
                  </li>
                  <li class="flex items-start gap-2 text-[11px] text-blue-700">
                    <span class="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0"></span>
                    <span>Format: JPG, PNG, WEBP, GIF</span>
                  </li>
                  <li class="flex items-start gap-2 text-[11px] text-blue-700">
                    <span class="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0"></span>
                    <span>Saiz maksimum <strong>20MB</strong> per gambar</span>
                  </li>
                  <li v-if="modEdit" class="flex items-start gap-2 text-[11px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg p-2 mt-1">
                    <span class="shrink-0 font-black">!</span>
                    <span>Muat naik baru akan <strong>menggantikan</strong> semua gambar lama.</span>
                  </li>
                </ul>
              </div>

            </div>
          </div>

        </div>
      </div>
      <footer class="shrink-0 border-t border-gray-200 bg-white px-4 sm:px-8 py-3 flex items-center justify-between gap-3">
        <button type="button" :disabled="langkah === 1 || menyimpan" @click="pergiKe(langkah - 1)" class="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-600 disabled:opacity-30">Kembali</button>
        <span class="text-xs text-gray-400">Langkah {{ langkah }} / 4</span>
        <button v-if="langkah < 4" type="button" @click="pergiKe(langkah + 1)" class="px-5 py-2.5 bg-[#0F4C3A] text-white rounded-xl text-sm font-bold">{{ langkah === 3 ? 'Semak acara' : 'Seterusnya' }}</button>
        <button v-else type="button" @click="simpan" :disabled="menyimpan" class="px-5 py-2.5 bg-[#0F4C3A] text-white rounded-xl text-sm font-bold disabled:opacity-50">{{ menyimpan ? 'Menyimpan...' : modEdit ? 'Simpan perubahan' : 'Cipta acara' }}</button>
      </footer>
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch, computed, nextTick, onBeforeUnmount } from 'vue';
import { kategoriAcara } from '../../utils/acaraKategori';
import api from '../../services/api';
import TetapanPenyertaanAcara from './TetapanPenyertaanAcara.vue';
import { wajibSaiz } from '../../utils/acaraSaiz.js';

const props = defineProps({
  show: Boolean,
  modEdit: Boolean,
  idAcara: { type: Number, default: null },
  formAsal: { type: Object, default: null }
});

const emit = defineEmits(['tutup', 'disimpan']);

const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5002/api').replace('/api', '');
const MAX_GAMBAR = 5;
const sukanPreset = ['Bola Sepak', 'Futsal', 'Badminton', 'Bola Jaring', 'Dart', 'Sumpit', 'Bola Tampar', 'Tenis Meja'];

const inputSukanManual = ref('');
const errorMsg = ref('');
const menyimpan = ref(false);
const failGambar = ref([]);
const failQr = ref(null);
const gambarSedia = ref([]);
const inputGambar = ref(null);

const formKosong = () => ({
  nama_acara: '',
  jenis_acara: 'SOSIAL',
  kategori_acara: '',
  keterangan: '',
  lokasi: '',
  tarikh_acara: '',
  tarikh_tamat: '',
  tarikh_tutup: '',
  had_peserta: null,
  emel_urusetia: '',
  no_tel_urusetia: '',
  status: 'AKTIF',
  senarai_sukan: [],
  benarkan_pelbagai_sukan: false,
  kategori_jantina: 'Semua',
  link_google_form: '',
  nama_urusetia: '', senarai_aktiviti: [], pakej_peserta: '',
  perlu_saiz_baju: false, wajib_yuran_tahunan: true,
  kaedah_bayaran: 'PERCUMA', harga_seorang: '', qr_bayaran: null,
  nama_penerima: '', arahan_bayaran: '', tarikh_akhir_resit: '', tempoh_bayaran_jam: 24
});

const form = ref(formKosong());
const langkah = ref(1);
const langkahTajuk = ['Butiran acara', 'Peserta & bayaran', 'Poster & urusetia', 'Semak & simpan'];
const badanBorang = ref(null);
const ralatBorang = ref(null);
const kategoriDipilih = computed(() => kategoriAcara.find(item => item.id === form.value.kategori_acara));
const aktivitiRingkasan = computed(() => form.value.senarai_aktiviti.map(item => item.trim()).filter(Boolean));
const posterRingkasan = computed(() => failGambar.value.length ? failGambar.value.map(item => item.preview) : gambarSedia.value.map(file => `${apiBase}/uploads/images/${file}`));
const localQrPreview = ref('');
const qrRingkasan = computed(() => localQrPreview.value || (form.value.qr_bayaran ? `${apiBase}/uploads/images/${form.value.qr_bayaran}` : ''));
watch(failQr, file => {
  if (localQrPreview.value) URL.revokeObjectURL(localQrPreview.value);
  localQrPreview.value = file ? URL.createObjectURL(file) : '';
});
onBeforeUnmount(() => { if (localQrPreview.value) URL.revokeObjectURL(localQrPreview.value); });
const wang = value => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(Number(value) || 0);
const formatTarikh = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString('ms-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Belum ditetapkan';
const pilihKategori = kategori => {
  form.value.kategori_acara = kategori.id;
  form.value.jenis_acara = kategori.jenis;
};
watch(errorMsg, async value => {
  if (!value) return;
  await nextTick();
  ralatBorang.value?.focus();
  ralatBorang.value?.scrollIntoView({ block: 'start', behavior: 'smooth' });
});
const pergiKe = async next => {
  if (menyimpan.value) return;
  errorMsg.value = '';
  if (next > langkah.value) {
    for (let step = 1; step < next; step++) {
      if (!semakLangkah(step)) { langkah.value = step; return; }
    }
  }
  langkah.value = next;
  await nextTick();
  badanBorang.value?.scrollTo({ top: 0 });
};


watch(() => props.show, (val) => {
  if (!val) return;
  langkah.value = 1;
  errorMsg.value = '';
  inputSukanManual.value = '';
  failGambar.value = [];
  failQr.value = null;

  if (props.modEdit && props.formAsal) {
    form.value = { ...formKosong(), ...props.formAsal, senarai_sukan: [...(props.formAsal.senarai_sukan || [])], had_peserta: props.formAsal.had_peserta ?? null, kategori_jantina: props.formAsal.kategori_jantina || 'Semua', tarikh_tamat: props.formAsal.tarikh_tamat || '', link_google_form: props.formAsal.link_google_form || '' };
    form.value.kategori_acara = props.formAsal.kategori_acara || props.formAsal.jenis_acara || 'SOSIAL';
    for (const key of ['perlu_saiz_baju', 'wajib_yuran_tahunan']) {
      form.value[key] = [true, 1, '1', 'true'].includes(form.value[key]);
    }
    try {
      const value = props.formAsal.senarai_aktiviti;
      const parsed = typeof value === 'string' ? JSON.parse(value) : value;
      form.value.senarai_aktiviti = Array.isArray(parsed) ? parsed : [];
    } catch { form.value.senarai_aktiviti = []; }
    try {
      const p = props.formAsal.poster;
      const parsed = p ? (typeof p === 'string' ? JSON.parse(p) : p) : [];
      gambarSedia.value = Array.isArray(parsed) ? parsed : (parsed ? [String(parsed)] : []);
    } catch {
      gambarSedia.value = [];
    }
  } else {
    form.value = formKosong();
    gambarSedia.value = [];
  }
});

const tambahSukanKeSenarai = () => {
  const sukan = inputSukanManual.value.trim();
  if (sukan && !form.value.senarai_sukan.includes(sukan)) {
    form.value.senarai_sukan.push(sukan);
    inputSukanManual.value = '';
  }
};

const padamSukanDariSenarai = (sukan) => {
  form.value.senarai_sukan = form.value.senarai_sukan.filter(i => i !== sukan);
};

const toggleSukanPreset = (sukan) => {
  if (form.value.senarai_sukan.includes(sukan)) padamSukanDariSenarai(sukan);
  else form.value.senarai_sukan.push(sukan);
};

const handleFileChange = (e) => {
  const files = Array.from(e.target.files);
  const ruang = MAX_GAMBAR - failGambar.value.length;
  files.slice(0, ruang).forEach(file => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      failGambar.value.push({ file, preview: ev.target.result, nama: file.name });
    };
    reader.readAsDataURL(file);
  });
  if (inputGambar.value) inputGambar.value.value = '';
};

const buangGambar = (idx) => {
  failGambar.value.splice(idx, 1);
};

const padamGambarSedia = (idx) => {
  gambarSedia.value.splice(idx, 1);
};

const semakLangkah = step => {
  const f = form.value;
  const gagal = message => { errorMsg.value = message; return false; };
  if (step === 1) {
    if (!f.nama_acara.trim()) return gagal('Isi nama acara untuk teruskan.');
    if (!kategoriDipilih.value) return gagal('Pilih kategori yang paling sesuai dengan acara ini.');
    if (f.tarikh_acara && f.tarikh_tamat && f.tarikh_tamat < f.tarikh_acara) return gagal('Tarikh tamat mesti pada atau selepas tarikh mula acara.');
    if (aktivitiRingkasan.value.length > 50 || aktivitiRingkasan.value.some(item => item.length > 200)) return gagal('Maksimum 50 aktiviti dan 200 aksara setiap aktiviti.');
  }
  if (step === 2) {
    if (f.jenis_acara === 'SUKAN' && !f.senarai_sukan.length) return gagal('Pilih sekurang-kurangnya satu sukan yang dipertandingkan.');
    if (f.tarikh_acara && f.tarikh_tutup && f.tarikh_tutup > f.tarikh_acara) return gagal('Tarikh tutup pendaftaran mesti pada atau sebelum tarikh mula acara.');
    if (f.had_peserta !== null && f.had_peserta !== '' && (!Number.isInteger(Number(f.had_peserta)) || Number(f.had_peserta) < 1)) return gagal('Had peserta mestilah nombor bulat sekurang-kurangnya 1. Kosongkan jika tiada had.');
    if (f.kaedah_bayaran !== 'PERCUMA') {
      if (!/^\d{1,8}(\.\d{1,2})?$/.test(String(f.harga_seorang)) || Number(f.harga_seorang) <= 0) return gagal('Isi harga setiap peserta melebihi RM0, dengan maksimum dua tempat perpuluhan.');
    }
    if (f.kaedah_bayaran === 'QR_MANUAL') {
      if (!f.nama_penerima?.trim()) return gagal('Isi nama penerima seperti yang tertera dalam apps bank.');
      if (!failQr.value && !f.qr_bayaran) return gagal('Muat naik gambar QR untuk bayaran acara ini.');
      if (!Number.isInteger(Number(f.tempoh_bayaran_jam)) || f.tempoh_bayaran_jam < 1 || f.tempoh_bayaran_jam > 168) return gagal('Tempoh hantar resit mestilah antara 1 hingga 168 jam.');
      if (f.tarikh_akhir_resit && ((f.tarikh_tutup && f.tarikh_akhir_resit < f.tarikh_tutup) || ((f.tarikh_tamat || f.tarikh_acara) && f.tarikh_akhir_resit > (f.tarikh_tamat || f.tarikh_acara)))) return gagal('Tarikh akhir resit mesti antara tarikh tutup pendaftaran dan tarikh tamat acara.');
    }
  }
  if (step === 3) {
    if (f.emel_urusetia && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.emel_urusetia.trim())) return gagal('Semak semula alamat emel urusetia.');
    if (f.link_google_form) {
      try { if (!['https:', 'http:'].includes(new URL(f.link_google_form).protocol)) return gagal('Pautan borang mesti bermula dengan https:// atau http://.'); }
      catch { return gagal('Isi pautan borang yang lengkap, contohnya https://forms.gle/abc'); }
    }
  }
  return true;
};
const simpan = async () => {
  if (menyimpan.value) return;
  errorMsg.value = '';
  for (let step = 1; step <= 3; step++) {
    if (!semakLangkah(step)) { langkah.value = step; return; }
  }
  const aktiviti = aktivitiRingkasan.value;
  const fd = new FormData();
  for (const key of ['kategori_acara', 'nama_urusetia', 'pakej_peserta', 'kaedah_bayaran', 'harga_seorang', 'nama_penerima', 'arahan_bayaran', 'tarikh_akhir_resit', 'tempoh_bayaran_jam']) {
    fd.append(key, form.value[key] ?? '');
  }
  fd.append('senarai_aktiviti', JSON.stringify(aktiviti));
  fd.append('perlu_saiz_baju', String(wajibSaiz(form.value)));
  fd.append('wajib_yuran_tahunan', String(form.value.wajib_yuran_tahunan));
  if (failQr.value && form.value.kaedah_bayaran === 'QR_MANUAL') fd.append('qr_bayaran', failQr.value);

  fd.append('nama_acara', form.value.nama_acara);
  fd.append('jenis_acara', form.value.jenis_acara);
  fd.append('keterangan', form.value.keterangan || '');
  fd.append('lokasi', form.value.lokasi || '');
  fd.append('tarikh_acara', form.value.tarikh_acara || '');
  fd.append('tarikh_tamat', form.value.tarikh_tamat || '');
  fd.append('tarikh_tutup', form.value.tarikh_tutup || '');
  fd.append('emel_urusetia', form.value.emel_urusetia || '');
  fd.append('no_tel_urusetia', form.value.no_tel_urusetia || '');
  fd.append('status', form.value.status || 'AKTIF');
  fd.append('benarkan_pelbagai_sukan', form.value.benarkan_pelbagai_sukan ? 'true' : 'false');
  fd.append('had_peserta', form.value.had_peserta || '');
  fd.append('kategori_jantina', form.value.kategori_jantina || 'Semua');
  fd.append('link_google_form', form.value.link_google_form || '');
  fd.append('senarai_sukan',
    form.value.jenis_acara === 'SUKAN' && form.value.senarai_sukan.length > 0
      ? JSON.stringify(form.value.senarai_sukan) : ''
  );
  failGambar.value.forEach(item => fd.append('poster', item.file));
  // Jika edit dan tiada gambar baru, hantar senarai gambar sedia ada yang masih kekal
  if (props.modEdit && failGambar.value.length === 0) {
    fd.append('gambar_kekal', JSON.stringify(gambarSedia.value));
  }

  menyimpan.value = true;
  try {
    const config = { headers: { 'Content-Type': 'multipart/form-data' } };
    const res = props.modEdit
      ? await api.put(`/acara/admin/kemaskini/${props.idAcara}`, fd, config)
      : await api.post('/acara/admin/cipta', fd, config);

    if (res.data.success) {
      emit('disimpan', res.data.message || 'Rekod acara berjaya disimpan!');
    }
  } catch (err) {
    errorMsg.value = err.response?.status === 413
      ? 'Jumlah saiz gambar melebihi had muat naik server. Cuba gambar lebih kecil atau hubungi pentadbir server untuk menaikkan had upload.'
      : err.response?.data?.message || 'Ralat sistem berlaku semasa menyimpan maklumat.';
  } finally {
    menyimpan.value = false;
  }
};
</script>

<style scoped>
.fullscreen-fade-enter-active,
.fullscreen-fade-leave-active { transition: opacity 0.18s ease; }
.fullscreen-fade-enter-from,
.fullscreen-fade-leave-to { opacity: 0; }
</style>
