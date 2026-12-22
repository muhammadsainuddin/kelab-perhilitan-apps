import { hariKeluarga, acaraSukan } from './acaraKategori.js';
export const saizStandard = ['XS','S','M','L','XL','2XL','3XL','4XL','5XL'];
// Ukuran dalam inci mengikut carta pembekal.
export const ukuranKids = [
  { saiz:'Kids 24', bahu:11.5, dada:25, lengan:4.5, panjang:15.5 },
  { saiz:'Kids 26', bahu:12, dada:27, lengan:5, panjang:17 },
  { saiz:'Kids 28', bahu:12.5, dada:29, lengan:5.5, panjang:18.5 },
  { saiz:'Kids 30', bahu:13, dada:31, lengan:6, panjang:20 },
  { saiz:'Kids 32', bahu:13.5, dada:33, lengan:6.5, panjang:21.5 },
];
export const saizBajuAcara = [...saizStandard, ...ukuranKids.map(item => item.saiz)];
export const wajibSaiz = acara => hariKeluarga(acara) || Boolean(Number(acara?.perlu_saiz_baju));
export function saizProfil(acara, value) {
  const size = saizSah(value);
  return acaraSukan(acara) && !saizStandard.includes(size) ? '' : size;
}
export function saizSah(value) {
  const size = String(value ?? '').trim().toUpperCase();
  if (size === 'XXL') return '2XL';
  return saizBajuAcara.find(s => s.toUpperCase() === size) || '';
}

export function kiraBaju(peserta) {
  const kuantiti = Object.fromEntries(saizBajuAcara.map(s => [s, 0]));
  let standard = 0, kids = 0, semak = 0;
  for (const row of peserta) {
    const size = saizSah(row.saiz_baju);
    if (!row.lengkap || !size) {
      semak += row.bilangan;
      continue;
    }
    kuantiti[size]++;
    if (saizStandard.includes(size)) standard++;
    else kids++;
  }
  return { kuantiti, standard, kids, semak, jumlah:standard + kids };
}
