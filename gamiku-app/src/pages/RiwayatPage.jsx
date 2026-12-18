import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  Download,
  Search,
  X,
} from 'lucide-react';
import { formatAngka, getTodayDateString } from '../utils/stokHelpers';

// Mengambil bagian tanggal YYYY-MM-DD yang valid saja.
function ekstrakTanggalIso(tanggal) {
  if (!tanggal) return '';
  const match = String(tanggal).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';
  const [, y, m, d] = match;
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  if (month < 1 || month > 12 || day < 1 || day > 31) return '';
  const cek = new Date(year, month - 1, day);
  if (
    cek.getFullYear() !== year ||
    cek.getMonth() !== month - 1 ||
    cek.getDate() !== day
  ) {
    return '';
  }
  return `${y}-${m}-${d}`;
}

// Tanggal "YYYY-MM-DD" diurai sebagai waktu lokal agar tidak bergeser zona waktu.
function keTanggalLokal(tanggal) {
  const iso = ekstrakTanggalIso(tanggal);
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatTanggal(tanggal, opsi) {
  const parsed = keTanggalLokal(tanggal);
  if (!parsed || Number.isNaN(parsed.getTime())) return 'Tanggal tidak tersedia';
  return new Intl.DateTimeFormat('id-ID', opsi).format(parsed);
}

const TANGGAL_PENDEK = { day: '2-digit', month: 'short', year: 'numeric' };

function geserHari(tanggal, jumlahHari) {
  const d = keTanggalLokal(tanggal);
  if (!d) return getTodayDateString();
  d.setDate(d.getDate() + jumlahHari);
  const bulan = String(d.getMonth() + 1).padStart(2, '0');
  const hari = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${bulan}-${hari}`;
}

function daftarPreset() {
  const hariIni = getTodayDateString();
  return [
    { label: 'Semua', dari: '', sampai: '' },
    { label: 'Hari ini', dari: hariIni, sampai: hariIni },
    { label: '7 hari', dari: geserHari(hariIni, -6), sampai: hariIni },
    { label: 'Bulan ini', dari: `${hariIni.slice(0, 7)}-01`, sampai: hariIni },
  ];
}

function labelPeriode({ dari, sampai }) {
  if (!dari && !sampai) return 'Semua periode';
  if (!sampai) return `Sejak ${formatTanggal(dari, TANGGAL_PENDEK)}`;
  if (!dari) return `Sampai ${formatTanggal(sampai, TANGGAL_PENDEK)}`;
  if (dari === sampai) return formatTanggal(dari, TANGGAL_PENDEK);
  return `${formatTanggal(dari, TANGGAL_PENDEK)} s/d ${formatTanggal(sampai, TANGGAL_PENDEK)}`;
}

function namaBahan(item) {
  return item.bahan_baku?.nama || `Bahan #${item.bahan_id}`;
}

// Menjumlahkan per satuan agar kg, liter, pcs, dll. tidak tercampur.
function totalPerSatuan(data, kolom, ambilSatuan) {
  const total = new Map();
  data.forEach((item) => {
    const satuan = String(ambilSatuan(item) || '').trim();
    const kunci = satuan || 'unit';
    total.set(kunci, (total.get(kunci) || 0) + (Number(item[kolom]) || 0));
  });
  return [...total].sort(([a], [b]) => a.localeCompare(b, 'id'));
}

function BarisStatistik({ label, total, warna }) {
  const daftar = total.length > 0 ? total : [['', 0]];

  return (
    <div className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 shadow-sm ${warna}`}>
      <p className="shrink-0 text-xs sm:text-sm font-bold">{label}</p>
      <div className="flex flex-wrap justify-end gap-x-3 text-sm sm:text-base font-extrabold tabular-nums">
        {daftar.map(([satuan, nilai]) => (
          <p key={satuan}>
            {formatAngka(nilai)} {satuan}
          </p>
        ))}
      </div>
    </div>
  );
}

const BARIS_AWAL = 5;

export default function RiwayatPage({
  riwayatStok,
  stokTerkini,
  bahanList,
  onUnduhCsv,
}) {
  const [query, setQuery] = useState('');
  const [periode, setPeriode] = useState({ dari: '', sampai: '' });
  const [bukaPeriode, setBukaPeriode] = useState(false);
  const [tampilSemua, setTampilSemua] = useState(false);

  function ubahPencarian(nilai) {
    setQuery(nilai);
    setTampilSemua(false);
  }

  function ubahPeriode(berikutnya) {
    setPeriode(berikutnya);
    setTampilSemua(false);
  }

  const riwayatValid = useMemo(
    () =>
      riwayatStok.map((item) => ({
        ...item,
        tanggalIso: ekstrakTanggalIso(item.tanggal),
      })),
    [riwayatStok]
  );

  // Data dalam periode terpilih: dasar untuk statistik dan unduhan CSV.
  const dataPeriode = useMemo(
    () =>
      riwayatValid.filter((item) => {
        if (!item.tanggalIso) return !periode.dari && !periode.sampai;
        if (periode.dari && item.tanggalIso < periode.dari) return false;
        if (periode.sampai && item.tanggalIso > periode.sampai) return false;
        return true;
      }),
    [riwayatValid, periode]
  );

  // Hasil pencarian, diurutkan terbaru lalu dikelompokkan per bulan.
  const { kelompokBulan, jumlahTampil } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hasil = dataPeriode
      .filter((item) => !q || namaBahan(item).toLowerCase().includes(q))
      .sort((a, b) => String(b.tanggalIso || '').localeCompare(String(a.tanggalIso || '')));

    const kelompok = new Map();
    (tampilSemua ? hasil : hasil.slice(0, BARIS_AWAL)).forEach((item) => {
      const kunci = item.tanggalIso ? item.tanggalIso.slice(0, 7) : 'tanpa-tanggal';
      if (!kelompok.has(kunci)) kelompok.set(kunci, []);
      kelompok.get(kunci).push(item);
    });

    return { kelompokBulan: [...kelompok], jumlahTampil: hasil.length };
  }, [dataPeriode, query, tampilSemua]);

  function satuanStok(item) {
    const id = item.bahan_id ?? item.id;
    return item.satuan || bahanList.find((b) => String(b.id) === String(id))?.satuan || '';
  }

  function ubahDari(dari) {
    ubahPeriode((p) => ({ dari, sampai: p.sampai && dari > p.sampai ? dari : p.sampai }));
  }

  function ubahSampai(sampai) {
    ubahPeriode((p) => ({
      dari: p.dari && sampai && sampai < p.dari ? sampai : p.dari,
      sampai,
    }));
  }

  function renderBaris(item) {
    const masuk = Number(item.stok_masuk) || 0;
    const terpakai = Number(item.stok_terpakai) || 0;
    const satuan = item.bahan_baku?.satuan || satuanStok(item);

    let Ikon = ArrowUpRight;
    let warnaIkon = 'bg-red-50 text-red-600';

    if ((masuk > 0 && terpakai === 0) || masuk > terpakai) {
      Ikon = ArrowDownLeft;
      warnaIkon = 'bg-emerald-50 text-emerald-600';
    }

    return (
      <div className="flex items-center gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${warnaIkon}`}>
          <Ikon className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-stone-900">{namaBahan(item)}</p>
          <p className="mt-0.5 text-[11px] text-stone-500 tabular-nums">
            {item.tanggalIso
              ? formatTanggal(item.tanggalIso, { day: 'numeric', month: 'short' })
              : 'Tanpa tanggal'}{' '}
            • Awal {formatAngka(item.stok_awal ?? 0)} • Sisa {formatAngka(item.stok_sisa ?? 0)}{' '}
            {satuan}
          </p>
        </div>

        <div className="shrink-0 text-right text-xs sm:text-sm font-extrabold tabular-nums">
          {masuk > 0 && (
            <p className="text-emerald-600">
              + {formatAngka(masuk)} {satuan}
            </p>
          )}
          {terpakai > 0 && (
            <p className="text-red-600">
              − {formatAngka(terpakai)} {satuan}
            </p>
          )}
          {masuk === 0 && terpakai === 0 && <p className="text-stone-400">0 {satuan}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      {/* Judul & Unduh */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-stone-900">Riwayat Catatan Stok</h2>
          <p className="text-xs text-stone-500">Data stok masuk &amp; terpakai</p>
        </div>
        <button
          type="button"
          onClick={() => onUnduhCsv(dataPeriode)}
          disabled={dataPeriode.length === 0}
          title="Unduh CSV sesuai periode"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-linear-to-b from-[#C82814] to-[#8F1013] px-5 py-3 text-sm font-bold text-white shadow-md shadow-red-900/20 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Unduh CSV
        </button>
      </div>

      {/* Periode */}
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => setBukaPeriode((v) => !v)}
          aria-expanded={bukaPeriode}
          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-stone-200/80 bg-white px-4 py-3 text-xs sm:text-sm font-bold text-stone-700 shadow-2xs transition hover:border-[#C82814]/40"
        >
          <Calendar className="h-4 w-4 shrink-0 text-[#C82814]" />
          <span className="flex-1 text-center">{labelPeriode(periode)}</span>
          <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${bukaPeriode ? 'rotate-180' : ''}`} />
        </button>

        {bukaPeriode && (
          <div className="w-full space-y-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-2xs">
            <div className="grid grid-cols-4 gap-2">
              {daftarPreset().map((preset) => {
                const aktif = periode.dari === preset.dari && periode.sampai === preset.sampai;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      ubahPeriode({ dari: preset.dari, sampai: preset.sampai });
                      setBukaPeriode(false);
                    }}
                    aria-pressed={aktif}
                    className={`cursor-pointer rounded-xl px-2 py-2 text-xs font-bold transition ${
                      aktif
                        ? 'bg-[#C82814] text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200/80'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Dari', value: periode.dari, onChange: ubahDari },
                { label: 'Sampai', value: periode.sampai, onChange: ubahSampai },
              ].map((input) => (
                <label key={input.label} className="block min-w-0 text-[11px] font-semibold text-stone-500">
                  {input.label}
                  <input
                    type="date"
                    value={input.value}
                    onChange={(e) => input.onChange(e.target.value)}
                    className="mt-1 w-full min-w-0 rounded-xl border border-stone-200 bg-stone-50/80 px-3 py-2 text-xs text-stone-800 focus:border-[#C82814] focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Statistik */}
      <section className="space-y-2.5">
        <BarisStatistik
          label="Total Masuk"
          total={totalPerSatuan(dataPeriode, 'stok_masuk', (item) => item.bahan_baku?.satuan || satuanStok(item))}
          warna="bg-emerald-700 text-white"
        />
        <BarisStatistik
          label="Total Terpakai"
          total={totalPerSatuan(dataPeriode, 'stok_terpakai', (item) => item.bahan_baku?.satuan || satuanStok(item))}
          warna="bg-red-700 text-white"
        />
        <BarisStatistik
          label="Total Sisa Saat Ini"
          total={totalPerSatuan(stokTerkini, 'stok_sisa', satuanStok)}
          warna="border border-red-500 bg-white text-stone-900 ring-2 ring-red-500/15"
        />
      </section>

      {/* Pencarian */}
      {riwayatStok.length > 0 && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Cari nama bahan..."
            aria-label="Cari nama bahan"
            value={query}
            onChange={(e) => ubahPencarian(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-9 text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 transition focus:border-[#C82814] focus:outline-none focus:ring-2 focus:ring-[#C82814]/15"
          />
          {query && (
            <button
              type="button"
              aria-label="Hapus pencarian bahan"
              onClick={() => ubahPencarian('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-stone-400 hover:text-stone-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Daftar per bulan */}
      {jumlahTampil === 0 && query.trim() ? (
        <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-2xs">
          <div className="flex flex-col items-start gap-2 rounded-xl bg-stone-50 px-4 py-4 text-xs sm:text-sm text-stone-500">
            <p>
              Bahan “{query.trim()}” tidak ditemukan
              {(periode.dari || periode.sampai) && ' pada periode ini'}.
            </p>
            <button
              type="button"
              onClick={() => ubahPencarian('')}
              className="cursor-pointer text-xs font-bold text-[#C82814] hover:underline"
            >
              Reset Pencarian
            </button>
          </div>
        </div>
      ) : jumlahTampil === 0 ? (
        <div className="flex flex-col items-start gap-2 rounded-2xl border border-stone-200/80 bg-white p-4 text-xs sm:text-sm text-stone-500">
          {riwayatStok.length === 0 ? (
            <p>Belum ada catatan riwayat.</p>
          ) : (
            <>
              <p>Tidak ada riwayat pada periode ini.</p>
              <button
                type="button"
                onClick={() => ubahPeriode({ dari: '', sampai: '' })}
                className="cursor-pointer text-xs font-bold text-[#C82814] hover:underline"
              >
                Reset Pencarian
              </button>
            </>
          )}
        </div>
      ) : (
        kelompokBulan.map(([bulan, daftar]) => (
          <section key={bulan} className="space-y-2.5">
            <h3 className="pt-1 text-sm font-bold text-stone-900">
              {bulan === 'tanpa-tanggal'
                ? 'Tanpa Tanggal'
                : formatTanggal(`${bulan}-01`, { month: 'long', year: 'numeric' })}
            </h3>
            <ul className="space-y-2.5">
              {daftar.map((item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-2xs"
                >
                  {renderBaris(item)}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {!tampilSemua && jumlahTampil > BARIS_AWAL && (
        <button
          type="button"
          onClick={() => setTampilSemua(true)}
          className="w-full cursor-pointer rounded-lg border border-[#C82814]/40 bg-white px-4 py-3 text-xs font-bold text-[#C82814] transition hover:bg-red-50"
        >
          Lihat selengkapnya
        </button>
      )}
    </div>
  );
}