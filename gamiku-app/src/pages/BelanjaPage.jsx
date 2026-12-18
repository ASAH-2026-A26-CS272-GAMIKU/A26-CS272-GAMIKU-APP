import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { formatAngka } from '../utils/stokHelpers';
import { Skeleton } from '../components/Skeleton';

const FILTER_STATUS = [
  { id: 'perlu', label: 'Perlu Dibeli' },
  { id: 'dibeli', label: 'Sudah Dibeli' },
];

function buatTeksDaftar(items) {
  const tanggal = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  const baris = items.map(
    (item, i) =>
      `${i + 1}. ${item.nama} - ${formatAngka(item.selisih)} ${item.satuan}`
  );
  return [`Daftar Belanja GAMIKU (${tanggal})`, ...baris].join('\n');
}

export default function BelanjaPage({
  loading = false,
  daftarBelanja,
  checkedBelanjaIds,
  onToggleCentang,
  onResetCentang,
  onCatatMasuk,
}) {
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'perlu' | 'dibeli'
  const [query, setQuery] = useState('');
  const [statusSalin, setStatusSalin] = useState(''); // '' | 'ok' | 'gagal'

  useEffect(() => {
    if (!statusSalin) return undefined;
    const timer = setTimeout(() => setStatusSalin(''), 2000);
    return () => clearTimeout(timer);
  }, [statusSalin]);

  // Hanya id yang masih ada di daftar yang dihitung. Item yang sudah tidak
  // menipis (mis. setelah dicatat masuk) tidak boleh ikut menambah hitungan.
  const items = useMemo(() => {
    const dicentang = new Set(checkedBelanjaIds);
    return daftarBelanja.map((item) => {
      const sisa = Number(item.stok_sisa) || 0;
      const min = Number(item.batas_minimum) || 0;
      return {
        ...item,
        dibeli: dicentang.has(item.bahan_id),
        habis: sisa <= 0,
        rasio: min > 0 ? sisa / min : 0,
      };
    });
  }, [daftarBelanja, checkedBelanjaIds]);

  const total = items.length;
  const jumlahDibeli = items.filter((i) => i.dibeli).length;
  const jumlahPerlu = total - jumlahDibeli;
  const persenSelesai = total > 0 ? Math.round((jumlahDibeli / total) * 100) : 0;

  // Urutan: yang belum dibeli dulu, lalu yang paling kritis (rasio sisa/minimum
  // terkecil), baru nama. Item yang dicentang turun ke bawah.
  const itemTampil = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (q && !(item.nama || '').toLowerCase().includes(q)) return false;
        if (statusFilter === 'perlu') return !item.dibeli;
        if (statusFilter === 'dibeli') return item.dibeli;
        return true;
      })
      .sort(
        (a, b) =>
          Number(a.dibeli) - Number(b.dibeli) ||
          a.rasio - b.rasio ||
          (a.nama || '').localeCompare(b.nama || '', 'id')
      );
  }, [items, query, statusFilter]);

  const itemPerluDibeli = useMemo(() => items.filter((i) => !i.dibeli), [items]);

  // Klik filter yang sedang aktif akan menampilkan semua item kembali.
  function handlePilihFilter(next) {
    setStatusFilter((prev) => (prev === next ? 'all' : next));
  }

  async function handleSalin() {
    try {
      await navigator.clipboard.writeText(buatTeksDaftar(itemPerluDibeli));
      setStatusSalin('ok');
    } catch {
      setStatusSalin('gagal');
    }
  }

  function handleResetPencarian() {
    setQuery('');
    setStatusFilter('all');
  }

  const jumlahPerFilter = { perlu: jumlahPerlu, dibeli: jumlahDibeli };

  return (
    <div className="space-y-5 pb-4">
      {/* Judul & Salin */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold text-stone-900">Daftar Belanja</h2>
          <p className="text-xs text-stone-500">Bahan di bawah batas minimum</p>
        </div>
        <button
          type="button"
          onClick={handleSalin}
          disabled={itemPerluDibeli.length === 0}
          title="Salin daftar yang belum dibeli"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-red-500 bg-white px-5 py-3 text-sm font-bold text-stone-900 ring-2 ring-red-500/15 transition hover:bg-red-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {statusSalin === 'ok' ? (
            <Check className="h-4 w-4 stroke-[2.5] text-emerald-600" />
          ) : (
            <Copy className="h-4 w-4 text-red-600" />
          )}
          <span aria-live="polite">
            {statusSalin === 'ok'
              ? 'Tersalin'
              : statusSalin === 'gagal'
                ? 'Gagal menyalin'
                : 'Salin Daftar'}
          </span>
        </button>
      </div>

      {/* Kartu Ringkasan */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => handlePilihFilter('perlu')}
          aria-pressed={statusFilter === 'perlu'}
          className={`cursor-pointer rounded-2xl border bg-red-700 p-4 sm:p-5 text-left text-white shadow-sm transition ${
            statusFilter === 'perlu'
              ? 'border-red-300 ring-2 ring-red-500/30'
              : 'border-red-600/50 hover:bg-red-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
              {jumlahPerlu}
            </p>
            <AlertCircle className="h-4 w-4 text-red-200" />
          </div>
          <p className="mt-1.5 text-xs font-semibold text-red-100">Perlu Dibeli</p>
        </button>

        <button
          type="button"
          onClick={() => handlePilihFilter('dibeli')}
          aria-pressed={statusFilter === 'dibeli'}
          className={`cursor-pointer rounded-2xl border bg-emerald-700 p-4 sm:p-5 text-left text-white shadow-sm transition ${
            statusFilter === 'dibeli'
              ? 'border-emerald-300 ring-2 ring-emerald-500/30'
              : 'border-emerald-600/50 hover:bg-emerald-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
              {jumlahDibeli}
            </p>
            <CheckCircle2 className="h-4 w-4 text-emerald-200" />
          </div>
          <p className="mt-1.5 text-xs font-semibold text-emerald-100">
            Sudah Dibeli
          </p>
        </button>
      </section>

      {/* Daftar Belanja */}
      <section className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-4 sm:p-5 shadow-2xs">
        {total > 0 && (
          <>
            {/* Progres belanja */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-stone-600">
                  {jumlahDibeli} dari {total} sudah dibeli
                </span>
                <span className="tabular-nums text-emerald-700">{persenSelesai}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200/80">
                <div
                  style={{ width: `${persenSelesai}%` }}
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                />
              </div>
              {jumlahPerlu === 0 && (
                <p className="text-xs text-emerald-800">
                  Semua sudah dibeli. Jangan lupa catat stok masuknya.
                </p>
              )}
            </div>

            {/* Pencarian */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Cari bahan baku..."
                aria-label="Cari bahan baku"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-9 text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 transition focus:border-[#C82814] focus:outline-none focus:ring-2 focus:ring-[#C82814]/15"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-stone-400 hover:text-stone-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filter status cepat */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {FILTER_STATUS.map((tab) => {
                  const aktif = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handlePilihFilter(tab.id)}
                      aria-pressed={aktif}
                      className={`w-full cursor-pointer rounded-xl px-3 py-2.5 text-center text-xs sm:text-sm font-bold transition ${
                        aktif
                          ? 'bg-[#C82814] text-white shadow-2xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80'
                      }`}
                    >
                      {tab.label} ({jumlahPerFilter[tab.id]})
                    </button>
                  );
                })}
              </div>

              {jumlahDibeli > 0 && (
                <div className="flex justify-center pt-0.5">
                  <button
                    type="button"
                    onClick={onResetCentang}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-[#C82814] transition hover:border-red-300 hover:bg-red-100 hover:text-[#8F1013] active:scale-[0.99]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset centang
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {loading && total === 0 ? (
          <div className="space-y-3 py-1">
            {[1, 2, 3].map((n) => (
              <Skeleton key={n} className="h-14 rounded-2xl" />
            ))}
          </div>
        ) : total === 0 ? (
          <div className="rounded-xl bg-emerald-50/60 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-800">
            Seluruh stok di atas batas minimum. Tidak ada yang perlu dibeli.
          </div>
        ) : itemTampil.length === 0 && query.trim() ? (
          <div className="flex flex-col items-start gap-2 rounded-xl bg-stone-50 px-4 py-4 text-xs sm:text-sm text-stone-500">
            <p>
              Bahan “{query.trim()}” tidak ditemukan
              {statusFilter !== 'all' && ' pada filter ini'}.
            </p>
            <button
              type="button"
              onClick={handleResetPencarian}
              className="cursor-pointer text-xs font-bold text-[#C82814] hover:underline"
            >
              Reset Pencarian
            </button>
          </div>
        ) : itemTampil.length === 0 ? (
          <div className="flex flex-col items-start gap-2 rounded-xl bg-stone-50 p-4 text-xs sm:text-sm text-stone-500">
            <p>Belum ada bahan pada filter ini.</p>
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="cursor-pointer text-xs font-bold text-[#C82814] hover:underline"
            >
              Reset Pencarian
            </button>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {itemTampil.map((item) => {
              const inisial = (item.nama || '?').charAt(0).toUpperCase();
              const kekurangan =
                item.selisih == null ? '-' : `+${formatAngka(item.selisih)}`;

              return (
                <div
                  key={item.bahan_id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={item.dibeli}
                      onChange={() => onToggleCentang(item.bahan_id)}
                      aria-label={`Tandai ${item.nama} sudah dibeli`}
                      className="h-5 w-5 shrink-0 cursor-pointer rounded accent-[#C82814]"
                    />
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                        item.dibeli
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {inisial}
                    </span>
                    <span className="block min-w-0">
                      <span className="flex items-center gap-1.5">
                        <span
                          className={`truncate text-sm font-bold ${
                            item.dibeli
                              ? 'text-stone-400 line-through'
                              : 'text-stone-900'
                          }`}
                        >
                          {item.nama}
                        </span>
                        {item.habis && !item.dibeli && (
                          <span className="shrink-0 rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            Habis
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs text-stone-500 tabular-nums">
                        Sisa {formatAngka(item.stok_sisa)} {item.satuan} • Min{' '}
                        {formatAngka(item.batas_minimum)} {item.satuan}
                      </span>
                    </span>
                  </label>

                  <div className="shrink-0 space-y-1.5 text-right">
                    <p
                      className={`text-sm font-extrabold tabular-nums ${
                        item.dibeli ? 'text-stone-400' : 'text-[#C82814]'
                      }`}
                    >
                      {kekurangan} {item.satuan}
                    </p>
                    <button
                      type="button"
                      onClick={() => onCatatMasuk(item.bahan_id, 'masuk')}
                      className={`cursor-pointer inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 active:scale-[0.99] ${
                        item.dibeli
                          ? 'bg-emerald-700 shadow-emerald-900/20'
                          : 'bg-linear-to-b from-[#C82814] to-[#8F1013] shadow-red-900/20'
                      }`}
                    >
                      Catat Masuk
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}