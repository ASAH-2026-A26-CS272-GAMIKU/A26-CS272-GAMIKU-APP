// Nilai awal form tambah bahan (dipakai App dan CatatStokPage agar konsisten).
export const BAHAN_FORM_DEFAULT = Object.freeze({
  nama: '',
  satuan: 'kg',
  batas_minimum: 2,
});

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatAngka(value) {
  const num = Number(value) || 0;
  return Number(num.toFixed(2));
}

export function buildPrefillData(bahanId, tanggal, terkiniList, riwayatList, mode) {
  if (!bahanId) {
    return {
      stok_awal: 0,
      stok_masuk: 0,
      stok_terpakai: 0,
      jumlahGerak: 0,
      info: '',
    };
  }

  const numericId = Number(bahanId);
  const existingCatatan = riwayatList.find(
    (r) => Number(r.bahan_id) === numericId && r.tanggal === tanggal
  );

  if (existingCatatan) {
    const awal = existingCatatan.stok_awal ?? 0;
    const masuk = existingCatatan.stok_masuk ?? 0;
    const terpakai = existingCatatan.stok_terpakai ?? 0;
    const gerakAwal = mode === 'masuk' ? masuk : terpakai;
    return {
      stok_awal: awal,
      stok_masuk: masuk,
      stok_terpakai: terpakai,
      jumlahGerak: gerakAwal,
      info: `Tanggal ${tanggal} sudah tercatat; simpan untuk memperbarui.`,
    };
  }

  const terkiniItem = terkiniList.find((t) => Number(t.bahan_id) === numericId);
  const sisaTerakhir = terkiniItem?.stok_sisa ?? 0;

  return {
    stok_awal: sisaTerakhir,
    stok_masuk: 0,
    stok_terpakai: 0,
    jumlahGerak: 0,
    info: terkiniItem?.tanggal_terakhir
      ? `Stok awal dari sisa terakhir (${sisaTerakhir} ${terkiniItem.satuan} • ${terkiniItem.tanggal_terakhir}).`
      : 'Belum ada riwayat; stok awal 0.',
  };
}