import test from 'node:test';
import assert from 'node:assert/strict';
import { laporanAhli } from '../src/utils/laporanAhli.js';

test('cetakan semua penempatan meliputi semua halaman dan membezakan yuran belum bayar', () => {
  const ahli = Array.from({ length: 1563 }, (_, i) => ({
    nama_pegawai: 'Ahli ' + (i + 1), gred_sspa: i % 3 ? 'G12' : 'F10',
    no_ahli: i ? 'KP-' + i : null, is_paid: i % 2 ? '1' : '0',
  }));
  const html = laporanAhli(ahli);
  assert.match(html, /SENARAI SEMUA AHLI/);
  assert.match(html, /Ahli 1563</);
  assert.equal(html.match(/<tr class="unpaid">/g).length, 782);
  assert.equal(html.match(/<tr class="paid">/g).length, 781);
  assert.match(html, /tr\.unpaid td [^}]*color: #b91c1c/);
  assert.match(html, /BELUM BAYAR/);
  assert.match(html, /782<\/div><div class="stat-lbl">Belum Bayar/);
});

test('cetakan mengikut penempatan dan penapis mengekalkan teks selamat', () => {
  const report = laporanAhli([{ nama_pegawai: 'Ali <script>', is_paid: false, penempatan: 'A & B' }], 'A & B', 'Belum bayar yuran');
  assert.match(report, /SENARAI AHLI MENGIKUT PENEMPATAN/);
  assert.match(report, /A &amp; B/);
  assert.match(report, /Belum bayar yuran/);
  assert.doesNotMatch(report, /<script>/);
  assert.match(report, /Ali &lt;script&gt;/);
});
