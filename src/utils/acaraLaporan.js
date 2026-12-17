import { statusPendaftaranAcara } from './acaraBayaran.js';
import { KELAB } from '../config/kelab.js';

export const PTJ_KOSONG = 'tanpa-ptj';
export const keyPtj = p => p.ptj_id != null && p.ptj ? `ptj-${p.ptj_id}` : PTJ_KOSONG;
export const namaPtj = p => keyPtj(p) === PTJ_KOSONG ? 'Belum ditetapkan' : p.ptj;
export const bayaranSah = status => ['PERCUMA','DISAHKAN'].includes(status);
const compare = (a,b) => String(a).localeCompare(String(b),'ms',{numeric:true,sensitivity:'base'});
const keyPerson = (registration,id) => `${registration}:${id}`;

// Satu model digunakan oleh jadual, rumusan dan cetakan supaya kiraan sentiasa sepadan.
export function binaLaporanPeserta(data, filters = {}) {
  const registrations = data?.pendaftaran || [];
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
    if (query && ![row.nama,row.pendaftar].some(v => String(v || '').toLocaleLowerCase('ms').includes(query))) return false;
    if (filters.penyertaan === 'ada' && !row.permainan.length) return false;
    if (filters.penyertaan === 'tiada' && row.permainan.length) return false;
    if (filters.aktiviti && !row.permainan.some(e => String(e.aktiviti_id) === String(filters.aktiviti))) return false;
    return true;
  }).sort((a,b) => compare(a.ptj,b.ptj) || compare(a.pendaftar,b.pendaftar) || compare(a.nama,b.nama));
  const entries = selected.flatMap(row => row.permainan.filter(e => !filters.aktiviti || String(e.aktiviti_id) === String(filters.aktiviti)).map(e => ({ ...row, ...e, key:`${row.key}:${e.aktiviti_id}`, person_key:row.key })))
    .sort((a,b) => compare(a.aktiviti,b.aktiviti) || compare(a.pasukan,b.pasukan) || compare(a.ptj,b.ptj) || compare(a.nama,b.nama));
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
export function htmlLaporanPeserta({ acara, laporan, penapis = [], mod = 'semua', now = new Date() }) {
  const {rumusan:r} = laporan;
  const stats = [['Peserta acara',r.orang],['Pendaftaran',r.pendaftaran],['PTJ',r.ptj],['Peserta sukaneka (orang berbeza)',r.pesertaPermainan],['Penyertaan permainan',r.penyertaan],['Acara sahaja',r.acaraSahaja],['Bayaran disahkan / percuma',r.disahkan],['Bayaran belum disahkan',r.belumDisahkan]];
  const ptjTable=table(['PTJ','Pendaftaran','Peserta acara','Peserta sukaneka','Penyertaan permainan','Disahkan / percuma','Belum disahkan'],laporan.ptj.map(p=>[p.nama,p.pendaftaran,p.orang,p.pesertaPermainan,p.penyertaan,p.disahkan,p.belumDisahkan]));
  const gameTable=table(['Permainan','Peserta','PTJ','Pasukan','Masa','Lokasi'],laporan.aktiviti.map(a=>[a.nama,a.jumlah,a.ptj,a.jenis==='PASUKAN'?a.pasukanJumlah:'-',masaLaporan(a.masa),a.lokasi||'-']));
  const acaraTable=table(['No.','Nama peserta','Hubungan','Umur','Bil. orang','Pendaftar / No. daftar','PTJ','Status bayaran acara','Permainan disertai','Tandatangan'],laporan.peserta.map((p,i)=>[i+1,p.nama,p.hubungan,p.umur??'-',p.bilangan,`${p.pendaftar} / #${p.pendaftaran_id}`,p.ptj,statusPendaftaranAcara(p.status_bayaran),p.permainan.map(e=>e.aktiviti+(e.pasukan?` (${e.pasukan})`:'')).join(', ')||'Acara sahaja','']));
  const games=laporan.aktiviti.map(a=>`<section class="game"><h2>${escapeLaporan(a.nama)} — ${a.jumlah} peserta</h2><p>${escapeLaporan(masaLaporan(a.masa))} · ${escapeLaporan(a.lokasi||'Lokasi belum ditetapkan')} · ${a.ptj} PTJ${a.jenis==='PASUKAN'?` · ${a.pasukanJumlah} pasukan`:''}</p>${table(['No.','Nama peserta','Hubungan','Umur','Pendaftar','PTJ','Pasukan','Status bayaran acara','Kedudukan','Tandatangan'],a.peserta.map((p,i)=>[i+1,p.nama,p.hubungan,p.umur??'-',p.pendaftar,p.ptj,p.pasukan||'-',statusPendaftaranAcara(p.status_bayaran),p.kedudukan?`Tempat ${p.kedudukan}`:'-','']))}</section>`).join('');
  return `<!doctype html><html lang="ms"><head><meta charset="utf-8"><title>${escapeLaporan(acara?.nama_acara)} - Laporan Peserta</title><style>
    @page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{font:10pt Arial,sans-serif;color:#17212b;margin:20px}h1{font-size:18pt;margin:8px 0}h2{font-size:13pt;margin:20px 0 8px}p{line-height:1.5}header{border-bottom:2px solid #174b39;padding-bottom:12px}.meta{font-size:9pt;color:#475569}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:15px 0}.stat{border:1px solid #b7c8bf;border-radius:5px;padding:8px}.stat strong{display:block;font-size:19pt;margin-top:4px}table{border-collapse:collapse;width:100%;font-size:8pt;margin:8px 0 18px;table-layout:auto}th,td{padding:7px 6px;text-align:left;border:1px solid #bac7c0;vertical-align:top;overflow-wrap:anywhere}th{background:#edf3ef;font-weight:700}thead{display:table-header-group}tr{break-inside:avoid}h2{break-after:avoid}td:last-child{min-width:35px}.note{padding:8px;border:1px solid #b7c8bf;font-size:9pt}.toolbar{display:flex;gap:12px;align-items:center;background:#edf3ef;padding:12px;margin-bottom:16px}.toolbar button{background:#174b39;color:white;border:0;padding:10px 16px;cursor:pointer;border-radius:5px}footer{margin-top:20px;border-top:1px solid #bac7c0;padding-top:8px;font-size:8pt}.game{margin-top:20px}@media print{body{margin:0}.toolbar{display:none}.stats,.note{break-inside:avoid}a{color:inherit;text-decoration:none}}
  </style></head><body><div class="toolbar"><button id="cetak" type="button">Cetak / Simpan sebagai PDF</button><span>Tetapan disyorkan: A4, landskap.</span></div>
  <header><p>${escapeLaporan(KELAB.namaPendek)}</p><h1>${escapeLaporan(acara?.nama_acara)}</h1><p>Laporan peserta acara & sukaneka</p><p class="meta">Dijana: ${escapeLaporan(now.toLocaleString('ms-MY',{timeZone:'Asia/Kuala_Lumpur'}))}<br>Skop: ${escapeLaporan(penapis.length?penapis.join(' · '):'Semua pendaftaran aktif')}</p></header>
  <div class="stats">${stats.map(([name,value])=>`<div class="stat">${escapeLaporan(name)}<strong>${value}</strong></div>`).join('')}</div>
  <p class="note">Angka merujuk kepada pendaftaran, bukan pengesahan kehadiran pada hari acara. Seseorang yang menyertai beberapa permainan dikira sekali dalam peserta sukaneka. PTJ keluarga mengikut PTJ pendaftar. PTJ belum ditetapkan tidak termasuk dalam bilangan PTJ.${r.belumLengkap?` Butiran ${r.belumLengkap} peserta belum lengkap; jumlah mereka tetap dikira.`:''}</p>
  <h2>Rumusan mengikut PTJ</h2>${ptjTable}<h2>Rumusan sukaneka / permainan</h2>${gameTable}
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
