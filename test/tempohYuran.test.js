import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tempohAsal, labelTempoh, sertakanTempoh, labelBulan } from '../src/utils/tempohYuran.js';

test('tempoh yuran menyokong bulan tunggal, rentas tahun dan suntingan lama', () => {
  const tempoh = { tahun_yuran: 2026, bulan_yuran: 11, tempoh_bulan: 3 };
  assert.equal(labelTempoh(tempoh), 'November 2026 – Januari 2027');
  assert.equal(labelTempoh({ ...tempoh, tempoh_bulan: 1 }), 'November 2026');
  const tx = { jenis_aliran: 'MASUK', kategori: 'YURAN', no_kp_pihak: 'A', tarikh: '20-05-2025 12:30' };
  assert.equal(labelTempoh(tempohAsal(tx)), 'Januari 2025 – Disember 2025');
  assert.deepEqual(tempohAsal({ ...tx, ...tempoh }), tempoh);
  assert.equal(labelBulan([1, 2, 3, 6, 8, 9]), 'Januari – Mac, Jun, Ogos – September');
});

test('medan tempoh hanya dihantar untuk yuran ahli individu', () => {
  const data = new FormData();
  const form = { kategori: 'YURAN', tempoh: tempohAsal(), no_kp_pihak: 'A' };
  sertakanTempoh(data, { ...form, kategori: 'LAIN' });
  sertakanTempoh(data, { ...form, no_kp_pihak: '' });
  assert.equal([...data].length, 0);
  sertakanTempoh(data, form);
  assert.equal([...data].length, 3);
  assert.equal(data.get('tempoh_bulan'), '1');
});
