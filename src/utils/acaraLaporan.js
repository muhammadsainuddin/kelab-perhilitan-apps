import { statusPendaftaranAcara } from './acaraBayaran.js';
import { KELAB } from '../config/kelab.js';
import { kiraBaju, saizStandard, ukuranKids, wajibSaiz } from './acaraSaiz.js';

export const PTJ_KOSONG = 'tanpa-ptj';
export const keyPtj = p => p.ptj_id != null && p.ptj ? `ptj-${p.ptj_id}` : PTJ_KOSONG;
export const namaPtj = p => keyPtj(p) === PTJ_KOSONG ? 'Belum ditetapkan' : p.ptj;
export const bayaranSah = status => ['PERCUMA','DISAHKAN'].includes(status);
const compare = (a,b) => String(a).localeCompare(String(b),'ms',{numeric:true,sensitivity:'base'});
const keyPerson = (registration,id) => `${registration}:${id}`;

// Satu model digunakan oleh jadual, rumusan dan cetakan supaya kiraan sentiasa sepadan.
export function binaLaporanPeserta(data, filters = {}) {
  const registrations = (data?.pendaftaran || []).filter(p => !['BATAL','TAMAT_TEMPOH'].includes(p.status_bayaran));
  const games = (data?.aktiviti || []).filter(a => a.jenis !== 'ATUR_CARA');
  const byRegistration = new Map(registrations.map(p => [Number(p.id),p]));
  const enrolments = new Map();
  for (const game of games) for (const entry of game.penyertaan || []) {
    const p = byRegistration.get(Number(entry.penyertaan_id));
    if (!p?.peserta.some(person => person.id === entry.peserta_id)) continue;
    const key = keyPerson(p.id,entry.peserta_id);
    if (!enrolments.has(key)) enrolments.set(key,[]);
    if (enrolments.get(key).some(e => String(e.aktiviti_id) === String(game.id))) continue;
    enrolments.get(key).push({ ...entry, aktiviti_id:game.id, aktiviti:game.nama, masa:game.masa, lokasi:game.lokasi });
  }
  const rows = registrations.flatMap(p => {
    const people = p.peserta || [];
    const count = Math.max(people.length,Number(p.bilangan_orang) || 1);
    const base = { pendaftaran_id:p.id, pendaftar:p.nama, ptj_id:p.ptj_id ?? null, ptj_key:keyPtj(p), ptj:namaPtj(p), status_bayaran:p.status_bayaran };
    const listed = people.map(person => ({ ...base, ...person, key:keyPerson(p.id,person.id), bilangan:1, lengkap:true, permainan:enrolments.get(keyPerson(p.id,person.id)) || [] }));
    if (count > people.length) listed.push({ ...base, key:`${p.id}:belum-lengkap`, nama:`Butiran ${count-people.length} peserta belum direkodkan`, hubungan:'Belum direkodkan', umur:null, bilangan:count-people.length, lengkap:false, permainan:[] });
    return listed;
  });
  const query = (filters.carian || '').trim().toLocaleLowerCase('ms');
  const selected = rows.filter(row => {
    if (filters.ptj && row.ptj_key !== filters.ptj) return false;
    if (filters.bayaran === 'sah' && !bayaranSah(row.status_bayaran)) return false;
    if (filters.bayaran === 'belum' && bayaranSah(row.status_bayaran)) return false;
    if (filters.daftar && String(row.pendaftaran_id) !== String(filters.daftar)) return false;
    if (query && ![row.nama,row.pendaftar,`#${row.pendaftaran_id}`].some(v => String(v || '').toLocaleLowerCase('ms').includes(query))) return false;
    if (filters.penyertaan === 'ada' && !row.permainan.length) return false;
    if (filters.penyertaan === 'tiada' && row.permainan.length) return false;
    if (filters.aktiviti && !row.permainan.some(e => String(e.aktiviti_id) === String(filters.aktiviti) &&
        (!filters.sub || e.sub_sukaneka?.includes(filters.sub)))) return false;
    return true;
  }).sort(filters.ikutDaftar ? (a,b) => Number(b.pendaftaran_id) - Number(a.pendaftaran_id)
    : (a,b) => compare(a.ptj,b.ptj) || compare(a.pendaftar,b.pendaftar) || compare(a.nama,b.nama));
  const entries = selected.flatMap(row => row.permainan.filter(e => !filters.aktiviti || String(e.aktiviti_id) === String(filters.aktiviti)).map(e => ({ ...row, ...e, key:`${row.key}:${e.aktiviti_id}`, person_key:row.key })))
    .sort(filters.ikutDaftar ? (a,b) => Number(b.pendaftaran_id) - Number(a.pendaftaran_id)
      : (a,b) => compare(a.aktiviti,b.aktiviti) || compare(a.pasukan,b.pasukan) || compare(a.ptj,b.ptj) || compare(a.nama,b.nama));
  const summary = subset => {
    const persons = new Set(subset.map(r => r.key));
    const gameEntries = entries.filter(e => persons.has(e.person_key));
    return { orang:subset.reduce((sum,r)=>sum+r.bilangan,0), pendaftaran:new Set(subset.map(r=>r.pendaftaran_id)).size,
      ptj:new Set(subset.filter(r=>r.ptj_key!==PTJ_KOSONG).map(r=>r.ptj_key)).size,
      pesertaPermainan:new Set(gameEntries.map(e=>e.person_key)).size, penyertaan:gameEntries.length,
      acaraSahaja:subset.filter(r=>!r.permainan.length).reduce((sum,r)=>sum+r.bilangan,0),
      disahkan:subset.filter(r=>bayaranSah(r.status_bayaran)).reduce((sum,r)=>sum+r.bilangan,0),
      belumDisahkan:subset.filter(r=>!bayaranSah(r.status_bayaran)).reduce((sum,r)=>sum+r.bilangan,0),
      belumLengkap:subset.filter(r=>!r.lengkap).reduce((sum,r)=>sum+r.bilangan,0),
      tanpaPtj:subset.filter(r=>r.ptj_key===PTJ_KOSONG).reduce((sum,r)=>sum+r.bilangan,0),
      dewasa:subset.filter(r=>r.umur!=null && Number(r.umur)>=18).length,
      kanak:subset.filter(r=>r.umur!=null && Number(r.umur)<18).length,
      umurBelumDiisi:subset.filter(r=>r.umur==null).reduce((sum,r)=>sum+r.bilangan,0) };
  };
  const ptj = [...new Set(selected.map(r=>r.ptj_key))].map(key => {
    const group = selected.filter(r=>r.ptj_key===key);
    return {key,nama:group[0].ptj,...summary(group)};
  });
  const aktiviti = games.filter(a=>!filters.aktiviti || String(a.id)===String(filters.aktiviti)).map(a=>{
    const list = entries.filter(e=>String(e.aktiviti_id)===String(a.id));
    return {...a,peserta:list,jumlah:list.length,ptj:new Set(list.filter(e=>e.ptj_key!==PTJ_KOSONG).map(e=>e.ptj_key)).size,
      pasukanJumlah:new Set(list.filter(e=>e.pasukan).map(e=>e.pasukan.toLocaleLowerCase('ms'))).size};
  });
  return { peserta:selected, penyertaan:entries, rumusan:summary(selected), ptj, aktiviti };
}

export const escapeLaporan = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const table = (headers,rows) => `<table><thead><tr>${headers.map(h=>`<th>${escapeLaporan(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(cells=>`<tr>${cells.map(cell=>`<td>${escapeLaporan(cell)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${headers.length}">Tiada rekod sepadan.</td></tr>`}</tbody></table>`;
const masaLaporan = value => value ? new Date(value+'+08:00').toLocaleString('ms-MY',{timeZone:'Asia/Kuala_Lumpur',dateStyle:'medium',timeStyle:'short'}) : 'Belum ditetapkan';
// Hanya angka agregat dan carta ukuran boleh dikongsi dengan pembekal.
function jadualBaju(baju) {
  const standard = saizStandard.map(s => [s, baju.kuantiti[s]]);
  const kids = ukuranKids.map(({saiz}) => [saiz, baju.kuantiti[saiz]]);
  return `<section class="shirts"><h2>Saiz baju · ${baju.jumlah} helai</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:start">
    ${table(['Standard','Helai'], [...standard, ['Jumlah standard',baju.standard]])}
    ${table(['Kanak-kanak','Helai'], [...kids, ['Jumlah kanak-kanak',baju.kids]])}</div>
    ${baju.semak ? `<p class="note">Belum dikira dalam tempahan: ${baju.semak} peserta tanpa saiz yang sah.</p>` : ''}</section>`;
}
export function htmlSaizBaju({ acara, laporan, penapis = [], now = new Date() }) {
  const baju = kiraBaju(laporan.peserta);
  const nama = escapeLaporan(acara?.nama_acara);
  return `<!doctype html><html lang="ms"><head><meta charset="utf-8"><title>${nama} - Tempahan baju</title>
  <style>
    @page{size:A4 portrait;margin:15mm}body{max-width:720px;margin:20px auto;color:#192620;font:11pt/1.4 'Segoe UI',Arial,sans-serif}
    header{border-bottom:2px solid #146345;padding-bottom:12px}h1{font-size:19pt;line-height:1.2;overflow-wrap:anywhere;margin:8px 0}
    h2{font-size:15pt;margin:18px 0 10px}table{border-collapse:collapse;width:100%}
    td,th{border:1px solid #9eafa6;text-align:left;padding:6px 10px}th,.shirts tr:last-child td{font-weight:600;background:#ebf5ee}
    .shirts td:last-child,.shirts th:last-child{text-align:right}p{margin:10px 0}.note{padding:8px;border:1px solid #8d6030}
    footer{margin-top:24px;padding-top:10px;border-top:1px solid #9eafa6;color:#405449;font-size:10pt}
    button{padding:10px 14px;background:#08734e;color:white;border:0;border-radius:6px;margin-bottom:20px;cursor:pointer}
    @media print{body{margin:0}button{display:none}table,.shirts{break-inside:avoid}}
  </style></head><body><button id="cetak">Cetak / Simpan PDF</button>
  <header>${escapeLaporan(KELAB.namaPendek)} · Tempahan cetakan baju<h1>${nama}</h1>
  ${penapis.length ? 'Pilihan ditapis' : 'Semua pendaftaran aktif'} · ${laporan.rumusan.orang} peserta</header>
  ${jadualBaju(baju)}
  <h2>Ukuran baju kanak-kanak (inci)</h2>
  ${table(['Saiz','Bahu','Dada','Lengan','Panjang'],ukuranKids.map(s=>[s.saiz,s.bahu,s.dada,s.lengan,s.panjang]))}
  <p>100% kapas · 160 g/m² · Ukuran sebenar mungkin berbeza ±5%.</p>
  <footer>Dijana pada ${escapeLaporan(now.toLocaleString('ms-MY',{timeZone:'Asia/Kuala_Lumpur'}))} · Waktu Malaysia</footer></body></html>`;
}
function htmlAktiviti({ acara, laporan, penapis, tajuk, aktiviti, sub }) {
  const extra = [];
  if (!aktiviti) extra.push(['Aktiviti', p => p.permainan.map(e => [e.aktiviti,e.pasukan,...(e.sub_sukaneka || [])].filter(Boolean).join(' · ')).join(', ') || '—']);
  if (aktiviti?.jenis === 'PASUKAN') extra.push(['Pasukan', p => p.pasukan]);
  if (aktiviti?.sub_sukaneka?.length && !sub) extra.push(['Permainan sukaneka', p => p.sub_sukaneka?.join(', ') || 'Belum dipilih']);
  const rows = (aktiviti ? laporan.penyertaan : laporan.peserta).map((p,i) => [
    i+1, `#${p.pendaftaran_id}`, p.nama, p.umur ?? '—', p.hubungan, p.pendaftar, ...extra.map(([,value]) => value(p)), ''
  ]);
  const info = [`${laporan.rumusan.orang} peserta`, `${laporan.rumusan.pendaftaran} pendaftaran`,
    aktiviti?.masa && masaLaporan(aktiviti.masa), aktiviti?.lokasi, ...penapis].filter(Boolean);
  return `<!doctype html><html lang="ms"><head><meta charset="utf-8"><title>${escapeLaporan(tajuk)}</title>
    <style>@page{size:A4 landscape;margin:12mm}body{font:10pt "Segoe UI",sans-serif;color:#18281f;margin:24px}
    h1{font-size:18pt;margin:5px 0}p{margin:5px 0 16px}b{color:#086947}button{float:right;padding:8px 14px;border:none;border-radius:5px;background:#086947;color:white;cursor:pointer}
    table{border-collapse:collapse;width:100%}td,th{border:1px solid #bacac1;text-align:left;padding:8px;overflow-wrap:anywhere;max-width:60mm}
    th{background:#edf6f0}th:last-child{width:31mm}tr{break-inside:avoid}thead{display:table-header-group}
    @media print{button{display:none}body{margin:0}}</style></head>
    <body><button id="cetak">Cetak / Simpan PDF</button><b>${escapeLaporan(acara?.nama_acara)}</b>
    <h1>${escapeLaporan(tajuk)}</h1><p>${escapeLaporan(info.join(' · '))}</p>
    ${table(['Bil.','Pendaftaran','Nama peserta','Umur','Hubungan','Pendaftar',...extra.map(([title]) => title),'Tandatangan'],rows)}
    </body></html>`;
}

export function htmlLaporanPeserta({ acara, laporan, penapis = [], mod = 'semua', now = new Date(), tajuk, aktiviti, sub }) {
  if (mod === 'aktiviti') return htmlAktiviti({ acara, laporan, penapis, tajuk, aktiviti, sub });
  if (mod === 'saiz') return htmlSaizBaju({ acara, laporan, penapis, now });
  if (mod === 'program') {
    const rows = laporan.peserta.map((p,i) => [i+1,p.nama,p.bilangan,p.ptj,statusPendaftaranAcara(p.status_bayaran),p.saiz_baju || '—','']);
    return `<!doctype html><html lang="ms"><head><meta charset="utf-8"><title>Laporan Acara</title>
      <style>@page{size:A4 landscape;margin:12mm}body{font:11pt Arial,sans-serif;color:#192620}table{border-collapse:collapse;width:100%}td,th{border:1px solid #b0c2b9;text-align:left;padding:8px}th{background:#eef6f1}tr{break-inside:avoid}@media print{button{display:none}}</style></head>
      <body><button id="cetak">Cetak / Simpan PDF</button><h1>${escapeLaporan(acara?.nama_acara)}</h1>
      <p>${laporan.rumusan.orang} peserta · ${laporan.rumusan.pendaftaran} pendaftaran · ${laporan.rumusan.ptj} PTJ</p>
      ${table(['No.','Nama peserta','Bil. orang','PTJ','Bayaran','Saiz baju','Tandatangan'],rows)}</body></html>`;
  }
  const {rumusan:r} = laporan;
  const stats = [['Peserta acara',r.orang],['Pendaftaran',r.pendaftaran],['PTJ',r.ptj],['Peserta sukaneka (orang berbeza)',r.pesertaPermainan],['Penyertaan permainan',r.penyertaan],['Acara sahaja',r.acaraSahaja],['Bayaran disahkan / percuma',r.disahkan],['Bayaran belum disahkan',r.belumDisahkan]];
  const ptjTable=table(['PTJ','Pendaftaran','Peserta acara','Peserta sukaneka','Penyertaan permainan','Disahkan / percuma','Belum disahkan'],laporan.ptj.map(p=>[p.nama,p.pendaftaran,p.orang,p.pesertaPermainan,p.penyertaan,p.disahkan,p.belumDisahkan]));
  const gameTable=table(['Permainan','Peserta','PTJ','Pasukan','Masa','Lokasi'],laporan.aktiviti.map(a=>[a.nama,a.jumlah,a.ptj,a.jenis==='PASUKAN'?a.pasukanJumlah:'-',masaLaporan(a.masa),a.lokasi||'-']));
  const acaraTable=table(['No.','Nama peserta','Hubungan','Umur','Bil. orang','Pendaftar / No. daftar','PTJ','Status bayaran acara','Permainan disertai','Tandatangan'],laporan.peserta.map((p,i)=>[i+1,p.nama,p.hubungan,p.umur??'-',p.bilangan,`${p.pendaftar} / #${p.pendaftaran_id}`,p.ptj,statusPendaftaranAcara(p.status_bayaran),p.permainan.map(e=>[e.aktiviti,e.pasukan,...(e.sub_sukaneka || [])].filter(Boolean).join(' · ')).join(', ')||'Acara sahaja','']));
  const games=laporan.aktiviti.map(a=>`<section class="game"><h2>${escapeLaporan(a.nama)} — ${a.jumlah} peserta</h2><p>${escapeLaporan(masaLaporan(a.masa))} · ${escapeLaporan(a.lokasi||'Lokasi belum ditetapkan')} · ${a.ptj} PTJ${a.jenis==='PASUKAN'?` · ${a.pasukanJumlah} pasukan`:''}</p>${table(['No.','Nama peserta','Hubungan','Umur','Pendaftar','PTJ','Pasukan',...(a.sub_sukaneka?.length ? ['Permainan sukaneka'] : []),'Status bayaran acara','Kedudukan','Tandatangan'],a.peserta.map((p,i)=>[i+1,p.nama,p.hubungan,p.umur??'-',p.pendaftar,p.ptj,p.pasukan||'-',...(a.sub_sukaneka?.length ? [p.sub_sukaneka?.join(', ') || '-'] : []),statusPendaftaranAcara(p.status_bayaran),p.kedudukan?`Tempat ${p.kedudukan}`:'-','']))}</section>`).join('');
  return `<!doctype html><html lang="ms"><head><meta charset="utf-8"><title>${escapeLaporan(acara?.nama_acara)} - Laporan Peserta</title><style>
    @page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{font:10pt Arial,sans-serif;color:#17212b;margin:20px}h1{font-size:18pt;margin:8px 0}h2{font-size:13pt;margin:20px 0 8px}p{line-height:1.5}header{border-bottom:2px solid #174b39;padding-bottom:12px}.meta{font-size:9pt;color:#475569}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:15px 0}.stat{border:1px solid #b7c8bf;border-radius:5px;padding:8px}.stat strong{display:block;font-size:19pt;margin-top:4px}table{border-collapse:collapse;width:100%;font-size:8pt;margin:8px 0 18px;table-layout:auto}th,td{padding:7px 6px;text-align:left;border:1px solid #bac7c0;vertical-align:top;overflow-wrap:anywhere}th{background:#edf3ef;font-weight:700}thead{display:table-header-group}tr{break-inside:avoid}h2{break-after:avoid}td:last-child{min-width:35px}.note{padding:8px;border:1px solid #b7c8bf;font-size:9pt}.toolbar{display:flex;gap:12px;align-items:center;background:#edf3ef;padding:12px;margin-bottom:16px}.toolbar button{background:#174b39;color:white;border:0;padding:10px 16px;cursor:pointer;border-radius:5px}footer{margin-top:20px;border-top:1px solid #bac7c0;padding-top:8px;font-size:8pt}.game{margin-top:20px}@media print{body{margin:0}.toolbar{display:none}.stats,.note{break-inside:avoid}a{color:inherit;text-decoration:none}}
  </style></head><body><div class="toolbar"><button id="cetak" type="button">Cetak / Simpan sebagai PDF</button><span>Tetapan disyorkan: A4, landskap.</span></div>
  <header><p>${escapeLaporan(KELAB.namaPendek)}</p><h1>${escapeLaporan(acara?.nama_acara)}</h1><p>Laporan peserta acara & sukaneka</p><p class="meta">Dijana: ${escapeLaporan(now.toLocaleString('ms-MY',{timeZone:'Asia/Kuala_Lumpur'}))}<br>Skop: ${escapeLaporan(penapis.length?penapis.join(' · '):'Semua pendaftaran aktif')}</p></header>
  <div class="stats">${stats.map(([name,value])=>`<div class="stat">${escapeLaporan(name)}<strong>${value}</strong></div>`).join('')}</div>
  <p class="note">Angka merujuk kepada pendaftaran, bukan pengesahan kehadiran pada hari acara. Seseorang yang menyertai beberapa permainan dikira sekali dalam peserta sukaneka. PTJ keluarga mengikut PTJ pendaftar. PTJ belum ditetapkan tidak termasuk dalam bilangan PTJ.${r.belumLengkap?` Butiran ${r.belumLengkap} peserta belum lengkap; jumlah mereka tetap dikira.`:''}</p>
  <h2>Rumusan mengikut PTJ</h2>${ptjTable}<h2>Rumusan sukaneka / permainan</h2>${gameTable}
  ${mod === 'semua' && (wajibSaiz(acara) || laporan.peserta.some(p => p.saiz_baju)) ? jadualBaju(kiraBaju(laporan.peserta)) : ''}
  ${['semua','acara'].includes(mod)?`<section><h2>Senarai peserta acara — ${r.orang} orang</h2>${acaraTable}</section>`:''}
  ${['semua','sukaneka'].includes(mod)?games:''}
  <footer>Dewasa (18 tahun ke atas): ${r.dewasa} · Kanak-kanak: ${r.kanak} · Umur belum diisi: ${r.umurBelumDiisi} · PTJ belum ditetapkan: ${r.tanpaPtj} orang.<br>Laporan mengikut penapis yang dipaparkan di atas.</footer></body></html>`;
}
export function cetakLaporanPeserta(options) {
  const win = window.open('', '_blank', 'width=1200,height=850');
  if (!win) throw new Error('Tetingkap cetakan disekat. Benarkan popup untuk laman ini dan tekan Cetak sekali lagi.');
  win.opener = null;
  win.document.open();win.document.write(htmlLaporanPeserta(options));win.document.close();
  win.document.getElementById('cetak')?.addEventListener('click',()=>win.print());
  win.focus();win.requestAnimationFrame(()=>win.print());
}
