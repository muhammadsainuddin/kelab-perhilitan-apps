export const statusPendaftaranAcara = status => ({
  PERCUMA: 'Pendaftaran disahkan', DISAHKAN: 'Bayaran disahkan', MENUNGGU_BAYARAN: 'Menunggu bayaran',
  MENUNGGU_SEMAKAN: 'Resit sedang disemak', DITOLAK: 'Resit perlu dibetulkan', TAMAT_TEMPOH: 'Tempoh bayaran tamat', BATAL: 'Pendaftaran dibatalkan'
}[status] || status);
export const saizBajuAcara = ['2XS','XS','S','M','L','XL','XXL','2XL','3XL','4XL','5XL','6XL','2','4','6','8','10','12','14','16'];
export const wangAcara = value => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR' }).format(Number(value) || 0);
export async function simpanFailAcara(blob, filename) {
  const { Capacitor } = await import('@capacitor/core');
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const base64 = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result.split(',')[1]); reader.onerror = reject; reader.readAsDataURL(blob); });
    const file = await Filesystem.writeFile({ path: filename, data: base64, directory: Directory.Cache });
    await Share.share({ title: filename, url: file.uri });
  } else {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
}
