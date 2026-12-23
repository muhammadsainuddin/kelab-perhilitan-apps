export const namaBulan = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];

export function tempohAsal(tx = {}) {
  const kini = new Date(Date.now() + 8 * 3600000);
  const lama = tx.jenis_aliran === 'MASUK' && tx.kategori === 'YURAN' && tx.no_kp_pihak;
  return {
    tahun_yuran: Number(tx.tahun_yuran ?? (lama ? tx.tarikh.slice(6, 10) : kini.getUTCFullYear())),
    bulan_yuran: Number(tx.bulan_yuran ?? (lama ? 1 : kini.getUTCMonth() + 1)),
    tempoh_bulan: Number(tx.tempoh_bulan ?? (lama ? 12 : 1)),
  };
}

export function labelTempoh({ tahun_yuran: tahun, bulan_yuran: bulan, tempoh_bulan: n }) {
  if (!Number.isInteger(tahun) || tahun < 1900 || tahun > 9999 || !namaBulan[bulan - 1] || !Number.isInteger(n) || n < 1 || n > 12) return '';
  const mula = `${namaBulan[bulan - 1]} ${tahun}`;
  const akhir = bulan + n - 2;
  return n === 1 ? mula : `${mula} – ${namaBulan[akhir % 12]} ${tahun + Math.floor(akhir / 12)}`;
}

export function sertakanTempoh(data, form) {
  if (form.kategori !== 'YURAN' || !form.no_kp_pihak) return;
  if (!labelTempoh(form.tempoh)) throw new Error('Pilih tahun, bulan mula dan bilangan bulan yang sah.');
  for (const [key, value] of Object.entries(form.tempoh)) data.append(key, value);
}

export function labelBulan(bulan) {
  const julat = [];
  for (const b of bulan) {
    if (julat.at(-1)?.akhir === b - 1) julat.at(-1).akhir = b;
    else julat.push({ mula: b, akhir: b });
  }
  return julat.map(({ mula, akhir }) => mula === akhir ? namaBulan[mula - 1] :
    `${namaBulan[mula - 1]} – ${namaBulan[akhir - 1]}`).join(', ');
}
