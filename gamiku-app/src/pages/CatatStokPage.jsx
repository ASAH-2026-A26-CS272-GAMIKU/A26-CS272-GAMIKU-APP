import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Minus,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import NumberStepper from '../components/NumberStepper';
import { BAHAN_FORM_DEFAULT, getTodayDateString } from '../utils/stokHelpers';

const SATUAN_UMUM = ['kg', 'gram', 'liter', 'ml', 'ekor', 'pcs', 'butir', 'ikat', 'bungkus', 'botol', 'pak'];

function formatTanggalIndo(tanggal) {
  if (!tanggal) return '-';
  const [y, m, d] = String(tanggal).slice(0, 10).split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  if (Number.isNaN(parsed.getTime())) return tanggal;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

function DialogHapus({ nama, memproses, onBatal, onYakin }) {
  useEffect(() => {
    const tutupDenganEsc = (e) => {
      if (e.key === 'Escape' && !memproses) onBatal();
    };
    window.addEventListener('keydown', tutupDenganEsc);
    return () => window.removeEventListener('keydown', tutupDenganEsc);
  }, [memproses, onBatal]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4"
      onClick={() => !memproses && onBatal()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="judul-hapus-bahan"
        aria-describedby="pesan-hapus-bahan"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-5 shadow-xl"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="min-w-0 space-y-1">
            <h3 id="judul-hapus-bahan" className="text-sm font-extrabold text-stone-900">
              Hapus bahan baku?
            </h3>
            <p id="pesan-hapus-bahan" className="text-sm text-stone-600">
              Apakah Anda yakin ingin menghapus{' '}
              <span className="font-bold text-stone-900 wrap-break-word">“{nama}”</span>? Tindakan ini
              tidak dapat dibatalkan.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onBatal}
            disabled={memproses}
            className="w-full cursor-pointer rounded-xl border border-stone-300 py-3 text-sm font-bold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onYakin}
            disabled={memproses}
            className="w-full cursor-pointer rounded-xl bg-linear-to-b from-[#C82814] to-[#8F1013] py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {memproses ? 'Menghapus...' : 'Ya, Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CatatStokPage({
  bukaFormAwal = false,
  bahanList,
  stokTerkini,
  stokForm,
  setStokForm,
  prefillInfo,
  modeGerak,
  jumlahGerak,
  syncedAwal,
  syncedMasuk,
  syncedTerpakai,
  estimasiSisa,
  selectedBahan,
  submitting,
  onUbahBahanAtauTanggal,
  onGantiMode,
  onUbahJumlahGerak,
  onSimpanStok,
  editingBahanId,
  setEditingBahanId,
  onSimpanEditBahan,
  onHapusBahan,
  showBahanPanel,
  setShowBahanPanel,
  bahanForm,
  setBahanForm,
  onTambahBahan,
}) {
  const [formTerbuka, setFormTerbuka] = useState(bukaFormAwal);
  const [cariBahan, setCariBahan] = useState('');
  const [hapusId, setHapusId] = useState(null);

  const bahanTersaring = useMemo(() => {
    const query = cariBahan.trim().toLowerCase();
    if (!query) return bahanList;
    return bahanList.filter((b) => (b.nama || '').toLowerCase().includes(query));
  }, [bahanList, cariBahan]);

  const sedangMencari = cariBahan.trim() !== '';

  const [statusFilter, setStatusFilter] = useState('all');
  const cariStok = (id) =>
    stokTerkini.find((s) => String(s.bahan_id) === String(id));
  const cocokStatus = (b, status) =>
    status === 'all' || Boolean(cariStok(b.id)?.menipis) === (status === 'menipis');
  const bahanTampil = bahanTersaring.filter((b) => cocokStatus(b, statusFilter));

  const bahanHapus = bahanList.find((b) => b.id === hapusId);
  const modeEditBahan = editingBahanId !== null && editingBahanId !== undefined;

  const namaBaru = (bahanForm?.nama || '').trim().toLowerCase();
  const namaSudahAda =
    namaBaru !== '' &&
    bahanList.some(
      (b) =>
        b.id !== editingBahanId &&
        (b.nama || '').trim().toLowerCase() === namaBaru
    );

  const sisaMinus =
    Math.round((syncedAwal + syncedMasuk - syncedTerpakai) * 1000) / 1000 < 0;
  const hariIni = getTodayDateString();
  const tanggalSudahLewat = Boolean(stokForm.tanggal && stokForm.tanggal < hariIni);

  function bukaFormCatat(bahanId = '') {
    if (bahanId) {
      onUbahBahanAtauTanggal(String(bahanId), stokForm.tanggal);
    }
    setFormTerbuka(true);
    setTimeout(() => {
      document
        .getElementById('form-catat-stok')
        ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  }

  function scrollKeFormBahan() {
    setTimeout(() => {
      document
        .getElementById('form-tambah-bahan')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  function tutupFormBahan() {
    setShowBahanPanel?.(false);
    setEditingBahanId(null);
    setBahanForm(BAHAN_FORM_DEFAULT);
  }

  function toggleFormCatat() {
    if (formTerbuka) {
      setFormTerbuka(false);
      return;
    }
    tutupFormBahan();
    bukaFormCatat(stokForm.bahan_id || bahanList[0]?.id || '');
  }

  function toggleFormTambah() {
    if (showBahanPanel) {
      tutupFormBahan();
      return;
    }
    setFormTerbuka(false);
    setEditingBahanId(null);
    setBahanForm(BAHAN_FORM_DEFAULT);
    setShowBahanPanel?.(true);
    scrollKeFormBahan();
  }

  function mulaiEditBahan(b) {
    setHapusId(null);
    setFormTerbuka(false);
    setEditingBahanId(b.id);
    setBahanForm({
      nama: b.nama ?? '',
      satuan: b.satuan ?? 'kg',
      batas_minimum: Number(b.batas_minimum ?? 0),
    });
    setShowBahanPanel?.(true);
    scrollKeFormBahan();
  }

  function handleSubmitBahan(e) {
    if (!modeEditBahan) {
      onTambahBahan(e);
      return;
    }

    e.preventDefault();
    onSimpanEditBahan(editingBahanId, {
      nama: bahanForm.nama.trim(),
      satuan: bahanForm.satuan.trim() || 'kg',
      batas_minimum: Number(bahanForm.batas_minimum) || 0,
    });
  }

  function handleHapus(bahan) {
    setHapusId(null);
    if (editingBahanId === bahan.id) tutupFormBahan();
    onHapusBahan(bahan.id, bahan.nama);
  }

  function handleResetPencarian() {
    setCariBahan('');
    setStatusFilter('all');
  }

  return (
    <>
      <div className="space-y-5 pb-2">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-stone-900">Catat Stok</h2>
          <p className="text-xs text-stone-500">Catat stok harian dan kelola bahan baku</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={toggleFormCatat}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-3.5 text-sm font-bold transition ${
              formTerbuka
                ? 'bg-stone-900 text-white shadow-sm hover:bg-stone-800'
                : 'bg-linear-to-b from-[#C82814] to-[#8F1013] text-white shadow-md shadow-red-900/20 hover:brightness-105 active:scale-[0.99]'
            }`}
          >
            {formTerbuka ? (
              <>
                <X className="h-4 w-4 stroke-[2.5]" />
                Tutup Form
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 stroke-[2.5]" />
                Catat Stok
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleFormTambah}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-3.5 text-sm font-bold transition active:scale-[0.99] ${
              showBahanPanel
                ? 'border-stone-900 bg-stone-900 text-white shadow-sm hover:bg-stone-800'
                : 'border-[#C82814]/40 bg-white text-[#C82814] shadow-2xs hover:bg-red-50'
            }`}
          >
            {showBahanPanel ? (
              <>
                <X className="h-4 w-4 stroke-[2.5]" />
                Tutup Form
              </>
            ) : (
              <>
                <PackagePlus className="h-4 w-4" />
                Tambah Bahan
              </>
            )}
          </button>
        </div>

        {formTerbuka && (
          <form
            id="form-catat-stok"
            onSubmit={onSimpanStok}
            className="bg-white rounded-2xl border border-orange-200/90 p-5 sm:p-6 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-stone-100">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-stone-900">
                  Form Catat Stok
                </h3>
                <p className="text-xs text-stone-500">
                  {selectedBahan
                    ? `Mengisi pergerakan untuk ${selectedBahan.nama} (${selectedBahan.satuan})`
                    : 'Lengkapi detail stok harian'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormTerbuka(false)}
                title="Sembunyikan form"
                aria-label="Sembunyikan form"
                className="p-1.5 rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="catat-bahan"
                  className="block text-xs font-bold text-stone-600 mb-1.5"
                >
                  Bahan Baku
                </label>
                <select
                  id="catat-bahan"
                  value={stokForm.bahan_id}
                  onChange={(e) =>
                    onUbahBahanAtauTanggal(e.target.value, stokForm.tanggal)
                  }
                  className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm bg-white font-semibold text-stone-800 focus:border-[#C82814] focus:outline-none focus:ring-2 focus:ring-[#C82814]/15"
                >
                  {bahanList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nama} ({b.satuan})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="catat-tanggal"
                  className="block text-xs font-bold text-stone-600 mb-1.5"
                >
                  Tanggal
                </label>
                <input
                  id="catat-tanggal"
                  type="date"
                  required
                  min={hariIni}
                  value={stokForm.tanggal}
                  onChange={(e) =>
                    onUbahBahanAtauTanggal(stokForm.bahan_id, e.target.value)
                  }
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm bg-white text-stone-800 focus:outline-none focus:ring-2 ${
                    tanggalSudahLewat
                      ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                      : 'border-stone-200 focus:border-[#C82814] focus:ring-[#C82814]/15'
                  }`}
                />
                {tanggalSudahLewat && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
                    Tanggal yang sudah berlalu tidak dapat digunakan. Minimal {hariIni}.
                  </p>
                )}
              </div>
            </div>

            {prefillInfo && (
              <p className="text-xs text-stone-600 bg-amber-50/80 border border-amber-200/70 rounded-xl px-3.5 py-2">
                {prefillInfo}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-stone-100">
              <button
                type="button"
                onClick={() => onGantiMode('masuk')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  modeGerak === 'masuk'
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                Stok Masuk (+)
              </button>
              <button
                type="button"
                onClick={() => onGantiMode('terpakai')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  modeGerak === 'terpakai'
                    ? 'bg-[#C82814] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Minus className="w-3.5 h-3.5" />
                Stok Terpakai (-)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="catat-stok-awal"
                  className="block text-xs font-bold text-stone-600 mb-1.5"
                >
                  Stok Awal ({selectedBahan?.satuan || 'unit'})
                </label>
                <input
                  id="catat-stok-awal"
                  type="number"
                  step="any"
                  min="0"
                  required
                  value={stokForm.stok_awal}
                  onChange={(e) =>
                    setStokForm((prev) => ({ ...prev, stok_awal: e.target.value }))
                  }
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 tabular-nums focus:border-[#C82814] focus:outline-none focus:ring-2 focus:ring-[#C82814]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="catat-jumlah"
                  className="block text-xs font-bold text-stone-600 mb-1.5"
                >
                  Jumlah {modeGerak === 'masuk' ? 'Masuk' : 'Terpakai'} (
                  {selectedBahan?.satuan || 'unit'})
                </label>
                <NumberStepper
                  id="catat-jumlah"
                  ariaLabel={`jumlah ${modeGerak === 'masuk' ? 'masuk' : 'terpakai'}`}
                  value={jumlahGerak}
                  onChange={onUbahJumlahGerak}
                />
              </div>
            </div>

            <div
              className={`rounded-2xl border p-4 flex items-center justify-between ${
                sisaMinus
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-orange-50/70 border-orange-200/80 text-stone-900'
              }`}
            >
              <div>
                <p className="text-xs font-bold">Estimasi Sisa Stok</p>
                <p className="text-[11px] text-stone-500 tabular-nums mt-0.5">
                  Awal {syncedAwal} + Masuk {syncedMasuk} − Pakai {syncedTerpakai}
                </p>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-[#C82814] tabular-nums">
                {estimasiSisa} {selectedBahan?.satuan || ''}
              </p>
            </div>

            {sisaMinus && (
              <p role="alert" className="text-xs font-semibold text-red-600">
                Jumlah terpakai melebihi stok yang tersedia.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || sisaMinus || tanggalSudahLewat}
              className="w-full py-3.5 px-4 rounded-xl bg-linear-to-r from-[#B91C1C] via-[#C82814] to-[#EA580C] text-white font-bold text-sm shadow-sm hover:brightness-105 disabled:opacity-50 transition cursor-pointer disabled:cursor-not-allowed"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Catatan Stok'}
            </button>
          </form>
        )}

        {showBahanPanel && (
          <form
            id="form-tambah-bahan"
            onSubmit={handleSubmitBahan}
            className="scroll-mt-4 bg-white rounded-2xl border border-orange-200/90 p-5 sm:p-6 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-stone-100">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-stone-900">
                  {modeEditBahan ? 'Edit Bahan Baku' : 'Tambah Bahan Baku'}
                </h3>
                <p className="text-xs text-stone-500">
                  {modeEditBahan
                    ? 'Ubah nama, satuan, atau minimal stok bahan'
                    : 'Daftarkan bahan baru beserta minimal stoknya'}
                </p>
              </div>
              <button
                type="button"
                onClick={tutupFormBahan}
                title="Sembunyikan form"
                aria-label="Sembunyikan form"
                className="p-1.5 rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="bahan-nama"
                className="block text-xs font-bold text-stone-600 mb-1.5"
              >
                Nama Bahan
              </label>
              <input
                id="bahan-nama"
                maxLength={60}
                type="text"
                required
                autoComplete="off"
                placeholder="Contoh: Cabai Rawit"
                value={bahanForm.nama}
                onChange={(e) =>
                  setBahanForm((prev) => ({ ...prev, nama: e.target.value }))
                }
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-[#C82814] focus:outline-none focus:ring-2 focus:ring-[#C82814]/15"
              />
              {namaSudahAda && (
                <p className="mt-1.5 text-[11px] font-semibold text-red-600">
                  Bahan dengan nama ini sudah ada di daftar.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="bahan-satuan"
                  className="block text-xs font-bold text-stone-600 mb-1.5"
                >
                  Satuan
                </label>
                <input
                  id="bahan-satuan"
                  type="text"
                  list="daftar-satuan"
                  maxLength={15}
                  autoComplete="off"
                  placeholder="kg"
                  value={bahanForm.satuan}
                  onChange={(e) =>
                    setBahanForm((prev) => ({ ...prev, satuan: e.target.value }))
                  }
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:border-[#C82814] focus:outline-none focus:ring-2 focus:ring-[#C82814]/15"
                />
                <datalist id="daftar-satuan">
                  {SATUAN_UMUM.map((satuan) => (
                    <option key={satuan} value={satuan} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="bahan-minimum"
                  className="block text-xs font-bold text-stone-600 mb-1.5"
                >
                  Minimal Stok
                </label>
                <NumberStepper
                  id="bahan-minimum"
                  ariaLabel="minimal stok"
                  value={bahanForm.batas_minimum}
                  onChange={(angka) =>
                    setBahanForm((prev) => ({ ...prev, batas_minimum: angka }))
                  }
                />
              </div>
            </div>

            <p className="text-xs text-stone-500 bg-stone-50 rounded-xl px-3.5 py-2">
              Jika stok turun di bawah minimal stok, bahan ditandai “Menipis” dan
              masuk ke Daftar Belanja.
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={tutupFormBahan}
                className="py-3 px-4 rounded-xl border border-stone-300 bg-white text-stone-700 font-bold text-sm hover:bg-stone-50 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting || namaSudahAda || !bahanForm.nama.trim()}
                className="py-3 px-4 rounded-xl bg-linear-to-b from-[#C82814] to-[#8F1013] text-white font-bold text-sm shadow-sm hover:brightness-105 disabled:opacity-50 transition cursor-pointer disabled:cursor-not-allowed"
              >
                {submitting
                  ? 'Menyimpan...'
                  : modeEditBahan
                    ? 'Simpan Perubahan'
                    : 'Simpan Bahan'}
              </button>
            </div>
          </form>
        )}

        <section className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-5 shadow-2xs space-y-4">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-stone-900">
              Daftar Bahan Baku (
              {sedangMencari || statusFilter !== 'all'
                ? `${bahanTampil.length} dari ${bahanList.length}`
                : bahanList.length}
              )
            </h2>
            <p className="text-xs text-stone-500">
              Klik item untuk mencatat stok
            </p>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Cari bahan baku..."
              aria-label="Cari bahan baku"
              value={cariBahan}
              onChange={(e) => setCariBahan(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-9 text-sm text-stone-800 placeholder:text-stone-400 transition focus:border-[#C82814] focus:outline-none focus:ring-2 focus:ring-[#C82814]/15"
            />
            {cariBahan && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => setCariBahan('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-stone-400 hover:text-stone-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'menipis', label: 'Menipis' },
              { id: 'aman', label: 'Aman' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`w-full cursor-pointer rounded-xl px-2 py-3 text-center text-xs sm:text-sm font-bold transition ${
                  statusFilter === tab.id
                    ? 'bg-[#C82814] text-white shadow-2xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80'
                }`}
              >
                {tab.label} ({bahanList.filter((b) => cocokStatus(b, tab.id)).length})
              </button>
            ))}
          </div>

          {bahanList.length === 0 ? (
            <div className="rounded-xl bg-stone-50 px-4 py-4 text-xs sm:text-sm text-stone-500">
              Belum ada bahan baku terdaftar.
            </div>
          ) : bahanTampil.length === 0 ? (
            <div className="flex flex-col items-start gap-2 rounded-xl bg-stone-50 px-4 py-4 text-xs sm:text-sm text-stone-500">
              <p>
                {sedangMencari
                  ? `Bahan “${cariBahan.trim()}” tidak ditemukan.`
                  : 'Belum ada bahan pada filter ini.'}
              </p>
              <button
                type="button"
                onClick={handleResetPencarian}
                className="cursor-pointer text-xs font-bold text-[#C82814] hover:underline"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {bahanTampil.map((b) => {
                const stok = cariStok(b.id);
                const menipis = Boolean(stok?.menipis);
                const sisa = Number(stok?.stok_sisa) || 0;
                const batasMin = Number(b.batas_minimum ?? 0);
                const rasioPersen = Math.min(
                  100,
                  Math.max(8, Math.round((sisa / ((batasMin || 1) * 2)) * 100))
                );
                const sedangDiedit = modeEditBahan && editingBahanId === b.id;
                const menungguHapus = hapusId === b.id;

                let kartu =
                  'border-stone-200/80 bg-stone-50/60 hover:border-stone-300 hover:shadow-2xs';
                if (sedangDiedit) kartu = 'border-amber-300 bg-amber-50/60 shadow-2xs';
                else if (menungguHapus) kartu = 'border-red-300 bg-red-50/60 shadow-2xs';

                return (
                  <div
                    key={b.id}
                    className={`flex items-stretch overflow-hidden rounded-2xl border transition ${kartu}`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        tutupFormBahan();
                        bukaFormCatat(b.id);
                      }}
                      className="min-w-0 flex-1 cursor-pointer space-y-2.5 p-3.5 sm:p-4 text-left transition hover:bg-orange-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C82814]/40"
                    >
                      <span className="flex items-center justify-between gap-2.5">
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl text-xs sm:text-sm font-extrabold ${
                              menipis
                                ? 'bg-red-100 text-red-700'
                                : 'bg-orange-100/90 text-[#C82814]'
                            }`}
                          >
                            {(b.nama || '?').charAt(0).toUpperCase()}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-stone-900">
                              {b.nama}
                            </span>
                            <span className="block truncate text-[11px] text-stone-500 tabular-nums">
                              Update: {formatTanggalIndo(stok?.tanggal_terakhir)} • Min:{' '}
                              {batasMin} {b.satuan}
                            </span>
                          </span>
                        </span>
                        <span
                          className={`shrink-0 text-sm sm:text-base font-extrabold tabular-nums ${
                            menipis ? 'text-red-700' : 'text-emerald-700'
                          }`}
                        >
                          {sisa} {b.satuan}
                        </span>
                      </span>

                      <span className="block h-2 w-full overflow-hidden rounded-full bg-stone-200/80">
                        <span
                          style={{ width: `${rasioPersen}%` }}
                          className={`block h-full rounded-full transition-all duration-300 ${
                            menipis ? 'bg-red-600' : 'bg-emerald-600'
                          }`}
                        />
                      </span>
                    </button>

                    <div className="flex w-12 sm:w-14 shrink-0 flex-col items-center justify-center gap-1 border-l border-stone-200/70 bg-white/60 px-1">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => mulaiEditBahan(b)}
                        title="Edit nama, satuan, dan minimal stok"
                        aria-label={`Edit ${b.nama}`}
                        className="cursor-pointer rounded-lg p-2 text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 disabled:opacity-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => setHapusId(b.id)}
                        title="Hapus bahan"
                        aria-label={`Hapus ${b.nama}`}
                        className="cursor-pointer rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {bahanHapus && (
        <DialogHapus
          nama={bahanHapus.nama}
          memproses={submitting}
          onBatal={() => setHapusId(null)}
          onYakin={() => handleHapus(bahanHapus)}
        />
      )}
    </>
  );
}