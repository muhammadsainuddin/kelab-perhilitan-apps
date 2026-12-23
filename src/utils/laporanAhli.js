import { KELAB } from '../config/kelab.js';
import { escapeLaporan as esc } from './acaraLaporan.js';

export function laporanAhli(ahli, namaPenempatan = '', filterInfo = '') {
  const tarikh = new Date().toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' });
  const tajuk = namaPenempatan ? 'Senarai ahli mengikut penempatan' : filterInfo ? 'Senarai ahli' : 'Senarai semua ahli';

  // Pecah gred_sspa kepada { skim, gred } — nilai uppercase
  const pecahGred = (val) => {
    const g = (val || '').trim().toUpperCase();
    if (!g) return { skim: '', gred: -1 };
    // JUSA A / JUSA B / JUSA C
    const jusa = g.match(/^JUSA\s+([ABC])$/);
    if (jusa) return { skim: 'JUSA', gred: { A: 3, B: 2, C: 1 }[jusa[1]] ?? 0 };
    // Skim + nombor: N19, VU7, G14, F41 dsb
    const biasa = g.match(/^([A-Z]+)(\d+)$/);
    if (biasa) return { skim: biasa[1], gred: parseInt(biasa[2]) };
    return { skim: g, gred: 0 };
  };

  // Urutan: JUSA dahulu → skim A-Z → gred tertinggi dalam skim → tiada gred paling bawah
  const sortGred = (a, b) => {
    const ga = (a.gred_sspa || '').trim().toUpperCase();
    const gb = (b.gred_sspa || '').trim().toUpperCase();
    if (!ga && !gb) return 0;
    if (!ga) return 1;
    if (!gb) return -1;
    const pA = pecahGred(ga);
    const pB = pecahGred(gb);
    // JUSA sentiasa paling atas
    if (pA.skim === 'JUSA' && pB.skim !== 'JUSA') return -1;
    if (pB.skim === 'JUSA' && pA.skim !== 'JUSA') return 1;
    // Sama skim → gred tertinggi dahulu
    if (pA.skim === pB.skim) return pB.gred - pA.gred;
    // Skim berlainan → ikut abjad skim
    return pA.skim.localeCompare(pB.skim);
  };

  const senarai = [...ahli].sort(sortGred);
  const jumlahBerbayar = senarai.filter(a => Number(a.is_paid) === 1).length;
  const jumlahBelumBayar = senarai.length - jumlahBerbayar;
  const bilSkim = new Map();
  for (const a of senarai) {
    const { skim } = pecahGred(a.gred_sspa);
    bilSkim.set(skim, (bilSkim.get(skim) || 0) + 1);
  }

  let rowsHtml = '';
  let skimSemasa = null;
  senarai.forEach((ahli, i) => {
    const { skim } = pecahGred(ahli.gred_sspa);
    if (skim !== skimSemasa) {
      skimSemasa = skim;
      const bil = bilSkim.get(skim);
      const label = skimSemasa || 'TIDAK DITETAPKAN';
      rowsHtml += `<tr class="skim"><td colspan="6" style="background:#1e293b;color:#fff;font-weight:bold;font-size:9px;text-transform:uppercase;letter-spacing:1px;padding:5px 10px;">SKIM ${esc(label)} &nbsp;(${bil} orang)</td></tr>`;
    }
    const berbayar = Number(ahli.is_paid) === 1;
    rowsHtml += `<tr class="${berbayar ? 'paid' : 'unpaid'}">
      <td style="text-align:center;color:#94a3b8;font-size:10px;">${i + 1}</td>
      <td style="font-weight:600;text-transform:uppercase;">${esc(ahli.nama_pegawai || '—')}</td>
      <td style="font-family:monospace;font-size:10px;color:#475569;">${esc(ahli.no_ahli || '—')}</td>
      <td style="text-align:center;font-weight:bold;">${esc((ahli.gred_sspa || '').toUpperCase() || '—')}</td>
      <td>${esc(ahli.penempatan || '—')}</td>
      <td class="status">${berbayar ? '✓ BERBAYAR' : '✗ BELUM BAYAR'}</td>
    </tr>`;
  });

  return `<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="UTF-8">
  <title>${tajuk} — ${esc(namaPenempatan || 'Kelab PERHILITAN')}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; font-size: 11px; color: #1e293b; padding: 24px; }
    .kop { text-align: center; border-bottom: 3px solid #0F4C3A; padding-bottom: 14px; margin-bottom: 18px; }
    .kop-sub { font-size: 9px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px; color: #64748b; margin-bottom: 5px; }
    .kop h1 { font-size: 15px; font-weight: bold; color: #0F4C3A; letter-spacing: 0.5px; }
    .kop h2 { font-size: 12px; font-weight: bold; color: #1e293b; margin-top: 4px; }
    .kop h3 { font-size: 11px; color: #0F4C3A; margin-top: 3px; }
    .kop-meta { font-size: 10px; color: #64748b; margin-top: 7px; }
    .kop-filter { font-size: 9px; color: #94a3b8; margin-top: 4px; font-style: italic; }
    .stat-bar { display: flex; justify-content: center; gap: 24px; margin: 12px 0 16px; }
    .stat { text-align: center; }
    .stat-num { font-size: 18px; font-weight: bold; }
    .stat-lbl { font-size: 9px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
    .stat-berbayar .stat-num { color: #065f46; }
    .stat-belum .stat-num { color: #991b1b; }
    .stat-jumlah .stat-num { color: #1e293b; }
    table { width: 100%; border-collapse: collapse; }
    thead th { background: #0F4C3A; color: #fff; padding: 7px 10px; text-align: left; font-size: 9px; text-transform: uppercase; letter-spacing: 0.5px; }
    tbody td { padding: 5px 10px; border-bottom: 1px solid #f1f5f9; font-size: 10.5px; }
    tbody tr.paid:nth-child(even) { background: #f8fafc; }
    tr { break-inside: avoid; }
    tr.skim { break-after: avoid; }
    tr.paid .status { color: #065f46; font-weight: bold; }
    tr.unpaid td { background: #fff1f2; color: #b91c1c !important; }
    tr.unpaid .status { font-weight: bold; }
    thead { display: table-header-group; }
    body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .footer { margin-top: 20px; font-size: 9px; color: #94a3b8; text-align: right; }
    @media print { @page { size: A4 portrait; margin: 1.5cm; } body { padding: 0; } }
  </style>
</head>
<body>
  <div class="kop">
    <p class="kop-sub">${KELAB.namaPendek}</p>
    <h1>KELAB PERHILITAN</h1>
    <h2>${tajuk.toUpperCase()}</h2>
    <h3>${esc((namaPenempatan || 'Semua penempatan').toUpperCase())}</h3>
    <p class="kop-meta">Dijana pada: ${tarikh}</p>
    ${filterInfo ? `<p class="kop-filter">Penapis: ${esc(filterInfo)}</p>` : ''}
  </div>
  <div class="stat-bar">
    <div class="stat stat-jumlah"><div class="stat-num">${senarai.length}</div><div class="stat-lbl">Jumlah Ahli</div></div>
    <div class="stat stat-berbayar"><div class="stat-num">${jumlahBerbayar}</div><div class="stat-lbl">Berbayar</div></div>
    <div class="stat stat-belum"><div class="stat-num">${jumlahBelumBayar}</div><div class="stat-lbl">Belum Bayar</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:5%;">Bil.</th>
        <th style="width:28%;">Nama</th>
        <th style="width:14%;">No. Ahli</th>
        <th style="width:8%;text-align:center;">Gred</th>
        <th style="width:27%;">Penempatan</th>
        <th style="width:18%;">Status Yuran</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="footer">Dokumen ini dijana secara automatik oleh sistem Kelab PERHILITAN</div>
</body>
</html>`;

}
