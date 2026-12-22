export const hariKeluarga = acara => acara?.kategori_acara === 'HARI_KELUARGA';
export const acaraSukan = acara => (acara?.kategori_acara || acara?.jenis_acara) === 'SUKAN';

export const kategoriAcara = [
  { id: 'HARI_KELUARGA', jenis: 'SOSIAL', nama: 'Hari keluarga', bantuan: 'Keluarga, sukaneka dan aktiviti bersama', contoh: 'Hari Keluarga PERHILITAN 2027' },
  { id: 'SUKAN', jenis: 'SUKAN', nama: 'Sukan & permainan', bantuan: 'Pendaftaran atlet, pilihan sukan dan jersi', contoh: 'Karnival Sukan PERHILITAN 2027' },
  { id: 'JAMUAN', jenis: 'SOSIAL', nama: 'Jamuan & sambutan', bantuan: 'Makan malam, hari raya dan penghargaan', contoh: 'Majlis Makan Malam PERHILITAN 2027' },
  { id: 'REKREASI', jenis: 'SOSIAL', nama: 'Rekreasi & lawatan', bantuan: 'Lawatan, perkhemahan dan aktiviti luar', contoh: 'Lawatan Kelab PERHILITAN 2027' },
  { id: 'MESYUARAT', jenis: 'MESYUARAT', nama: 'Mesyuarat', bantuan: 'Mesyuarat agung dan perjumpaan ahli', contoh: 'Mesyuarat Agung Kelab PERHILITAN 2027' },
  { id: 'KURSUS', jenis: 'MESYUARAT', nama: 'Kursus & bengkel', bantuan: 'Latihan, seminar dan perkongsian ilmu', contoh: 'Bengkel Kelab PERHILITAN 2027' },
  { id: 'KEBAJIKAN', jenis: 'KEBAJIKAN', nama: 'Kebajikan & sukarelawan', bantuan: 'Sumbangan, khidmat masyarakat dan gotong-royong', contoh: 'Program Khidmat Masyarakat PERHILITAN 2027' },
  { id: 'SOSIAL', jenis: 'SOSIAL', nama: 'Lain-lain aktiviti', bantuan: 'Program kelab yang lain', contoh: 'Program Kelab PERHILITAN 2027' },
];
export const labelKategoriAcara = acara => kategoriAcara.find(item => item.id === (acara.kategori_acara || acara.jenis_acara))?.nama || acara.jenis_acara || 'Aktiviti kelab';
