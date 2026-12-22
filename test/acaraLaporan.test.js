import test from 'node:test';
import assert from 'node:assert/strict';
import { binaLaporanPeserta, htmlLaporanPeserta, PTJ_KOSONG } from '../src/utils/acaraLaporan.js';
import { kiraBaju, wajibSaiz, saizBajuAcara } from '../src/utils/acaraSaiz.js';
import { acaraSukan, hariKeluarga } from '../src/utils/acaraKategori.js';

test('paparan kategori membezakan sukan lama, Hari Keluarga dan program biasa', () => {
  assert.equal(acaraSukan({jenis_acara:'SUKAN'}),true);
  assert.equal(hariKeluarga({jenis_acara:'SUKAN'}),false);
  assert.equal(hariKeluarga({kategori_acara:'HARI_KELUARGA',jenis_acara:'SOSIAL'}),true);
  assert.equal(hariKeluarga({kategori_acara:'JAMUAN',jenis_acara:'SOSIAL'}),false);
  const html=htmlLaporanPeserta({acara:{nama_acara:'Jamuan'},laporan:binaLaporanPeserta(fixture()),mod:'program'});
  assert.doesNotMatch(html,/sukaneka|keluarga|jersi/i);
});

test('tempahan baju mengira setiap peserta sekali, mengetepikan saiz lama dan melindungi identiti pada PDF', () => {
  const data=fixture();
  const acara={kategori_acara:'HARI_KELUARGA',perlu_saiz_baju:0,nama_acara:'Kelab <script>'};
  assert.equal(wajibSaiz(acara),true);
  assert.deepEqual(saizBajuAcara,['XS','S','M','L','XL','2XL','3XL','4XL','5XL','Kids 24','Kids 26','Kids 28','Kids 30','Kids 32']);
  data.pendaftaran[0].peserta.forEach((p,i)=>{p.saiz_baju=['XXL','M','Kids 26'][i]});
  data.pendaftaran[1].peserta[0].saiz_baju='M';
  data.pendaftaran[1].peserta[1].saiz_baju='8';
  data.pendaftaran.push({ ...data.pendaftaran[0],id:88,status_bayaran:'BATAL' },{ ...data.pendaftaran[1],id:99,status_bayaran:'TAMAT_TEMPOH' });
  const laporan=binaLaporanPeserta(data);
  const b=kiraBaju(laporan.peserta);
  assert.deepEqual([b.standard,b.kids,b.semak,b.jumlah],[3,1,5,4]);
  assert.equal(b.kuantiti['2XL'],1);
  assert.equal(b.kuantiti.M,2);
  assert.equal(kiraBaju(binaLaporanPeserta(data,{bayaran:'sah'}).peserta).jumlah,3);
  const html=htmlLaporanPeserta({acara,laporan,mod:'saiz',penapis:['Carian: Siti']});
  assert.match(html,/Kids 26/);
  assert.match(html,/4 helai/);
  assert.match(html,/21.5/);
  assert.doesNotMatch(html,/Ali|Siti|Bakar|Citra|Selangor|<script>/);
});
const fixture = () => ({
  pendaftaran:[
    {id:1,nama:'Ali',ptj_id:1,ptj:'Selangor',status_bayaran:'PERCUMA',bilangan_orang:3,peserta:[{id:'ali',nama:'Ali',hubungan:'Ahli',umur:35},{id:'siti',nama:'Siti',hubungan:'Pasangan',umur:32},{id:'aina',nama:'Aina',hubungan:'Anak',umur:8}]},
    {id:2,nama:'Bakar',ptj_id:2,ptj:'Perak',status_bayaran:'MENUNGGU_BAYARAN',bilangan_orang:2,peserta:[{id:'bakar',nama:'Bakar',hubungan:'Ahli',umur:40},{id:'bibi',nama:'Bibi',hubungan:'Anak',umur:12}]},
    {id:3,nama:'Citra',ptj_id:1,ptj:'Selangor',status_bayaran:'DISAHKAN',bilangan_orang:1,peserta:[{id:'citra',nama:'Citra',hubungan:'Ahli',umur:null}]},
    {id:4,nama:'Dini',ptj_id:null,ptj:null,status_bayaran:'MENUNGGU_SEMAKAN',bilangan_orang:3,peserta:[]}
  ],
  aktiviti:[
    {id:10,nama:'Lari guni',jenis:'INDIVIDU',masa:'2027-01-22T09:00',lokasi:'Padang',penyertaan:[{id:1,penyertaan_id:1,peserta_id:'ali',pasukan:''},{id:2,penyertaan_id:2,peserta_id:'bakar',pasukan:''}]},
    {id:11,nama:'Bawa bola',jenis:'INDIVIDU',penyertaan:[{id:3,penyertaan_id:1,peserta_id:'aina',pasukan:''},{id:4,penyertaan_id:2,peserta_id:'bibi',pasukan:''}]},
    {id:12,nama:'Tarik tali',jenis:'PASUKAN',penyertaan:[{id:5,penyertaan_id:1,peserta_id:'ali',pasukan:'Merah'},{id:6,penyertaan_id:2,peserta_id:'bakar',pasukan:'Merah'}]},
    {id:13,nama:'Makan malam',jenis:'ATUR_CARA',penyertaan:[]}
  ]
});
test('jadual aktiviti dan cetakan mengasingkan makan malam daripada setiap permainan sukaneka', () => {
  const data = fixture();
  const game = data.aktiviti[1], dinner = data.aktiviti[3];
  game.nama='Sukaneka';
  game.sub_sukaneka=['Tiup tepung','Lari dalam guni'];
  game.penyertaan[0].sub_sukaneka=['Tiup tepung','Lari dalam guni'];
  game.penyertaan[1].sub_sukaneka=['Lari dalam guni'];
  dinner.jenis='INDIVIDU';
  dinner.penyertaan=[{id:7,penyertaan_id:2,peserta_id:'bibi'}];
  const laporan = binaLaporanPeserta(data,{aktiviti:game.id,sub:'Tiup tepung'});
  assert.deepEqual(laporan.peserta.map(p=>[p.nama,p.pendaftar,p.pendaftaran_id]),[['Aina','Ali',1]]);
  assert.equal(laporan.rumusan.orang,1);
  assert.equal(binaLaporanPeserta(data,{aktiviti:game.id,sub:'Lari dalam guni'}).rumusan.orang,2);
  assert.equal(binaLaporanPeserta(data,{daftar:1,carian:'#1'}).rumusan.orang,3);
  const html=htmlLaporanPeserta({mod:'aktiviti',tajuk:'Tiup tepung <script>',aktiviti:game,sub:'Tiup tepung',laporan});
  assert.match(html,/Aina/);
  assert.doesNotMatch(html,/Bibi|Lari dalam guni|Makan malam|<script>/);
  const htmlDinner=htmlLaporanPeserta({mod:'aktiviti',tajuk:dinner.nama,aktiviti:dinner,laporan:binaLaporanPeserta(data,{aktiviti:dinner.id})});
  assert.match(htmlDinner,/Bibi/);
  assert.doesNotMatch(htmlDinner,/Sukaneka|sukaneka|Lari dalam guni|Aina/);
});

test('rumusan mengira orang berbeza, penyertaan, PTJ, bayaran dan rekod keluarga lama dengan tepat',()=>{
  const report=binaLaporanPeserta(fixture());
  assert.deepEqual(report.rumusan,{orang:9,pendaftaran:4,ptj:2,pesertaPermainan:4,penyertaan:6,acaraSahaja:5,disahkan:4,belumDisahkan:5,belumLengkap:3,tanpaPtj:3,dewasa:3,kanak:2,umurBelumDiisi:4});
  assert.equal(report.peserta.filter(p=>p.lengkap).length,6);
  assert.equal(report.ptj.find(p=>p.key==='ptj-1').orang,4);
  assert.equal(report.ptj.find(p=>p.key===PTJ_KOSONG).orang,3);
  assert.equal(report.aktiviti.length,3);
  assert.equal(report.aktiviti.find(a=>a.id===12).pasukanJumlah,1);
});
test('penapis PTJ, bayaran, nama, permainan dan acara sahaja menghasilkan rumusan sepadan',()=>{
  const data=fixture();
  let report=binaLaporanPeserta(data,{ptj:'ptj-2'});
  assert.equal(report.rumusan.orang,2);assert.equal(report.rumusan.penyertaan,3);assert.equal(report.rumusan.belumDisahkan,2);
  report=binaLaporanPeserta(data,{bayaran:'sah'});assert.equal(report.rumusan.orang,4);assert.equal(report.rumusan.belumDisahkan,0);
  report=binaLaporanPeserta(data,{carian:'Aina'});assert.equal(report.peserta.length,1);assert.equal(report.peserta[0].nama,'Aina');assert.equal(report.rumusan.penyertaan,1);
  report=binaLaporanPeserta(data,{aktiviti:'10'});assert.equal(report.rumusan.orang,2);assert.equal(report.rumusan.penyertaan,2);assert.equal(report.aktiviti.length,1);
  report=binaLaporanPeserta(data,{penyertaan:'tiada'});assert.equal(report.rumusan.orang,5);assert.equal(report.rumusan.penyertaan,0);
  report=binaLaporanPeserta(data,{ptj:PTJ_KOSONG});assert.equal(report.rumusan.orang,3);assert.equal(report.rumusan.ptj,0);
  report=binaLaporanPeserta(data,{ptj:'ptj-2',bayaran:'sah'});assert.equal(report.rumusan.orang,0);
});
test('pendua dan rujukan peserta lama tidak menggandakan jumlah; PTJ dibezakan dengan ID',()=>{
  const data=fixture();
  data.aktiviti[0].penyertaan.push({...data.aktiviti[0].penyertaan[0],id:999},{id:1000,penyertaan_id:1,peserta_id:'peserta-lama'});
  data.pendaftaran[1].ptj='Selangor';
  const report=binaLaporanPeserta(data);
  assert.equal(report.rumusan.penyertaan,6);assert.equal(report.rumusan.ptj,2);
  assert.equal(report.ptj.filter(p=>p.nama==='Selangor').length,2);
});
test('cetakan mengikut penapis dan mod; teks pengguna di-escape dan jadual boleh dipaginasi',()=>{
  const data=fixture();data.pendaftaran[0].peserta[0].nama='<script>alert(1)</script>';
  const report=binaLaporanPeserta(data,{ptj:'ptj-1'});
  const options={acara:{nama_acara:'Hari Keluarga <img src=x onerror=alert(1)>'},laporan:report,penapis:['PTJ: Selangor'],now:new Date('2026-12-17T00:00:00Z')};
  const html=htmlLaporanPeserta(options);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));assert.ok(!html.includes('<script>'));assert.ok(!html.includes('<img'));
  assert.ok(html.includes('PTJ: Selangor'));assert.ok(!html.includes('Bibi'));assert.ok(!html.includes('Bakar'));
  assert.ok(html.includes('A4 landscape'));assert.ok(html.includes('table-header-group'));assert.ok(html.includes('break-inside:avoid'));assert.ok(html.includes('Tandatangan'));
  assert.ok(html.includes('Senarai peserta acara'));
  assert.ok(!htmlLaporanPeserta({...options,mod:'rumusan'}).includes('Tandatangan'));
  assert.ok(!htmlLaporanPeserta({...options,mod:'sukaneka'}).includes('Senarai peserta acara'));
});
test('laporan kosong dan sebahagian butiran keluarga tidak menghasilkan kiraan palsu',()=>{
  assert.equal(binaLaporanPeserta({}).rumusan.orang,0);
  const data=fixture();data.pendaftaran=[{...data.pendaftaran[0],bilangan_orang:5}];
  const report=binaLaporanPeserta(data);
  assert.equal(report.rumusan.orang,5);assert.equal(report.rumusan.belumLengkap,2);assert.equal(report.peserta.filter(p=>!p.lengkap).length,1);
});
