import { supabase } from '../lib/supabaseClient';

/**
 * Mengambil seluruh data master bahan baku diurutkan berdasarkan nama.
 */
export async function getBahanBaku() {
  const { data, error } = await supabase
    .from('bahan_baku')
    .select('id, nama, satuan, batas_minimum, created_at, updated_at')
    .order('nama', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/**
 * Menambahkan bahan baku baru ke tabel bahan_baku.
 */
export async function createBahanBaku({ nama, satuan = 'kg', batas_minimum = 0 }) {
  const payload = {
    nama: nama.trim(),
    satuan: satuan.trim() || 'kg',
    batas_minimum: Number(batas_minimum) || 0,
  };

  const { data, error } = await supabase
    .from('bahan_baku')
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Mengubah data bahan baku berdasarkan id.
 */
export async function updateBahanBaku(id, updates) {
  const payload = {
    ...(updates.nama !== undefined && { nama: updates.nama.trim() }),
    ...(updates.satuan !== undefined && { satuan: updates.satuan.trim() }),
    ...(updates.batas_minimum !== undefined && {
      batas_minimum: Number(updates.batas_minimum),
    }),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('bahan_baku')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Menghapus bahan baku berdasarkan id.
 */
export async function deleteBahanBaku(id) {
  const { error } = await supabase.from('bahan_baku').delete().eq('id', id);
  if (error) throw error;
  return true;
}

/**
 * Mengambil ringkasan stok terkini dari view v_stok_terkini.
 */
export async function getStokTerkini() {
  const { data, error } = await supabase
    .from('v_stok_terkini')
    .select('bahan_id, nama, satuan, batas_minimum, tanggal_terakhir, stok_sisa, menipis')
    .order('nama', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/**
 * Mengambil daftar bahan yang perlu dibelanjakan dari view v_daftar_belanja.
 */
export async function getDaftarBelanja() {
  const { data, error } = await supabase
    .from('v_daftar_belanja')
    .select('bahan_id, nama, satuan, stok_sisa, batas_minimum, selisih')
    .order('nama', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/**
 * Mengambil riwayat catatan_stok_harian (opsional filter tanggal).
 */
export async function getCatatanStokHarian({ tanggal } = {}) {
  let query = supabase
    .from('catatan_stok_harian')
    .select(
      `
      id,
      tanggal,
      bahan_id,
      stok_awal,
      stok_masuk,
      stok_terpakai,
      stok_sisa,
      sumber,
      created_at,
      bahan_baku (
        nama,
        satuan,
        batas_minimum
      )
    `
    )
    .order('tanggal', { ascending: false })
    .order('id', { ascending: false });

  if (tanggal) {
    query = query.eq('tanggal', tanggal);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

/**
 * Mencatat atau memperbarui (upsert) catatan stok harian berdasarkan (bahan_id, tanggal).
 * stok_sisa dihitung otomatis: stok_awal + stok_masuk - stok_terpakai.
 */
export async function upsertCatatanStokHarian({
  bahan_id,
  tanggal,
  stok_awal = 0,
  stok_masuk = 0,
  stok_terpakai = 0,
  sumber = 'manual',
}) {
  const awal = Number(stok_awal) || 0;
  const masuk = Number(stok_masuk) || 0;
  const terpakai = Number(stok_terpakai) || 0;
  const stokSisa = awal + masuk - terpakai;

  const payload = {
    bahan_id: Number(bahan_id),
    tanggal,
    stok_awal: awal,
    stok_masuk: masuk,
    stok_terpakai: terpakai,
    stok_sisa: stokSisa,
    sumber,
  };

  const { data, error } = await supabase
    .from('catatan_stok_harian')
    .upsert([payload], { onConflict: 'bahan_id,tanggal' })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Mengubah catatan stok harian berdasarkan id dan menghitung ulang stok_sisa.
 */
export async function updateCatatanStokHarian(id, updates) {
  const stokAwal = Number(updates.stok_awal) || 0;
  const stokMasuk = Number(updates.stok_masuk) || 0;
  const stokTerpakai = Number(updates.stok_terpakai) || 0;
  const stokSisa = stokAwal + stokMasuk - stokTerpakai;

  const payload = {
    ...(updates.tanggal !== undefined && { tanggal: updates.tanggal }),
    ...(updates.bahan_id !== undefined && { bahan_id: Number(updates.bahan_id) }),
    stok_awal: stokAwal,
    stok_masuk: stokMasuk,
    stok_terpakai: stokTerpakai,
    stok_sisa: stokSisa,
    ...(updates.sumber !== undefined && { sumber: updates.sumber }),
  };

  const { data, error } = await supabase
    .from('catatan_stok_harian')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Menghapus catatan stok harian berdasarkan id.
 */
export async function deleteCatatanStokHarian(id) {
  const { error } = await supabase
    .from('catatan_stok_harian')
    .delete()
    .eq('id', id);

  if (error) throw error;
  return true;
}