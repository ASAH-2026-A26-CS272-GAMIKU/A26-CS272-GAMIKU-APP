import { Fragment, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Layers,
  Plus,
  Sparkles,
  Send,
  RotateCcw,
} from 'lucide-react';
import headerImage from '../assets/header.jpg';
import { Skeleton } from '../components/Skeleton';
import { fetchStokInsight, askAsistenStok } from '../services/aiService';

const MAKS_BARIS_BERANDA = 5;

function formatTanggalIndo(tanggal) {
  if (!tanggal) return '-';
  // Diurai sebagai waktu lokal agar tanggal tidak bergeser zona waktu.
  const [y, m, d] = String(tanggal).slice(0, 10).split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  if (Number.isNaN(parsed.getTime())) return tanggal;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

function mapStokTerkiniToAiItems(stokTerkini = []) {
  return (Array.isArray(stokTerkini) ? stokTerkini : []).map((row) => ({
    nama: row.nama || '',
    satuan: row.satuan || 'kg',
    stok_awal: Number(row.stok_awal ?? 0) || 0,
    stok_masuk: Number(row.stok_masuk ?? 0) || 0,
    stok_terpakai: Number(row.stok_terpakai ?? 0) || 0,
    sisa_stok:
      row.stok_sisa === null || row.stok_sisa === undefined
        ? null
        : Number(row.stok_sisa) || 0,
    batas_minimum: Number(row.batas_minimum ?? 0) || 0,
  }));
}

function bersihkanTeksMarkdownRingan(teks = '') {
  return String(teks)
    .replace(/\r\n/g, '\n')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function renderBarisDenganBold(baris = '') {
  const bersih = String(baris).replace(/(?<!\*)\*(?!\*)/g, '');
  const parts = bersih.split(/(\*\*.*?\*\*)/g);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-stone-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function TeksTerformat({ teks = '' }) {
  const bersih = bersihkanTeksMarkdownRingan(teks);
  if (!bersih) return null;

  const lines = bersih.split('\n');

  return (
    <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-stone-800">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={lineIdx} className="h-1.5" />;
        }

        const isBullet = /^[-•]\s+/.test(trimmed);
        const content = isBullet ? trimmed.replace(/^[-•]\s+/, '') : line;

        if (isBullet) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C82814]" />
              <p className="flex-1">{renderBarisDenganBold(content)}</p>
            </div>
          );
        }

        return (
          <p key={lineIdx} className="wrap-break-word">
            {renderBarisDenganBold(content)}
          </p>
        );
      })}
    </div>
  );
}

function formatPesanErrorAi(err, fallback) {
  const raw = String(err?.message || '').trim();
  if (!raw) return fallback;
  if (raw.includes('503') || raw.toLowerCase().includes('high demand')) {
    return 'Layanan AI sedang mengalami lonjakan permintaan sementara (503). Silakan coba lagi beberapa saat.';
  }
  return raw;
}

export function PanelAiStokGamiku({ stokItems = [], catatanOperasional = '' }) {
  const [insightResult, setInsightResult] = useState(null);
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  const [insightError, setInsightError] = useState('');

  const [pertanyaan, setPertanyaan] = useState('');
  const [jawabanAi, setJawabanAi] = useState('');
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [chatError, setChatError] = useState('');

  async function handleGenerateInsight() {
    setInsightError('');
    setIsLoadingInsight(true);
    try {
      const res = await fetchStokInsight({
        items: stokItems,
        catatanTambahan: catatanOperasional,
      });
      setInsightResult(res);
    } catch (err) {
      setInsightError(formatPesanErrorAi(err, 'Gagal memuat insight stok.'));
    } finally {
      setIsLoadingInsight(false);
    }
  }

  async function handleAskAssistant(e) {
    e.preventDefault();
    setChatError('');
    setIsLoadingChat(true);
    try {
      const res = await askAsistenStok({
        pertanyaan,
        items: stokItems,
      });
      setJawabanAi(res?.jawaban || '');
    } catch (err) {
      setChatError(formatPesanErrorAi(err, 'Gagal menghubungi asisten stok.'));
    } finally {
      setIsLoadingChat(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-4 sm:p-5 shadow-2xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-1.5 text-sm sm:text-base font-bold text-stone-900">
            <Sparkles className="h-4 w-4 text-[#C82814]" />
            Asisten &amp; Insight Stok AI
          </h2>
          <p className="text-xs text-stone-500">
            Analisis prioritas restock dan tanya-jawab stok harian Gamiku.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateInsight}
          disabled={isLoadingInsight || stokItems.length === 0}
          className="shrink-0 cursor-pointer rounded-xl bg-linear-to-b from-[#C82814] to-[#8F1013] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoadingInsight ? 'Menganalisis...' : 'Analisis Stok'}
        </button>
      </div>

      {insightError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          <span className="flex-1">{insightError}</span>
          <button
            type="button"
            onClick={handleGenerateInsight}
            disabled={isLoadingInsight}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-red-300 bg-white px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100/60"
          >
            <RotateCcw className="h-3 w-3" />
            Coba Lagi
          </button>
        </div>
      )}

      {insightResult && (
        <div className="space-y-2.5 rounded-2xl border border-orange-100 bg-orange-50/40 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orange-200/60 pb-2 text-[11px] font-semibold text-stone-500">
            <span>Model: {insightResult.model}</span>
            <span>{insightResult.jumlah_item} item diproses</span>
          </div>
          <TeksTerformat teks={insightResult.insight} />
        </div>
      )}

      <form onSubmit={handleAskAssistant} className="space-y-2.5 pt-1">
        <div className="flex gap-2">
          <input
            type="text"
            value={pertanyaan}
            onChange={(e) => setPertanyaan(e.target.value)}
            placeholder="Tanyakan prioritas restock atau kondisi stok Gamiku..."
            disabled={isLoadingChat}
            className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#C82814] focus:bg-white focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoadingChat || !pertanyaan.trim()}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-stone-800 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5 text-[#C82814]" />
            {isLoadingChat ? 'Mengirim...' : 'Tanya'}
          </button>
        </div>

        {chatError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            {chatError}
          </div>
        )}

        {jawabanAi && (
          <div className="rounded-2xl border border-stone-200/80 bg-stone-50 p-3.5 sm:p-4">
            <TeksTerformat teks={jawabanAi} />
          </div>
        )}
      </form>
    </section>
  );
}

export default function BerandaPage({
  loading,
  bahanList,
  stokTerkini,
  onCatatBaru,
  onLihatSemua,
  onPilihBahan,
}) {
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'menipis' | 'aman'

  const itemMenipis = useMemo(
    () => stokTerkini.filter((i) => Boolean(i.menipis)),
    [stokTerkini]
  );
  const itemAman = useMemo(
    () => stokTerkini.filter((i) => !i.menipis),
    [stokTerkini]
  );

  const stokAiItems = useMemo(
    () => mapStokTerkiniToAiItems(stokTerkini),
    [stokTerkini]
  );

  const filteredStok =
    statusFilter === 'menipis'
      ? itemMenipis
      : statusFilter === 'aman'
        ? itemAman
        : stokTerkini;

  // Beranda hanya menampilkan ringkasan, sisanya ada di halaman Catat Stok.
  const stokTampil = filteredStok.slice(0, MAKS_BARIS_BERANDA);

  function handleSelectStatCard(nextFilter) {
    setStatusFilter((prev) => (prev === nextFilter ? 'all' : nextFilter));
  }

  return (
    <div className="space-y-5 pb-4">
      {/* Banner utama (foto sebagai latar) */}
      <section className="relative overflow-hidden rounded-3xl border border-orange-200/80 bg-[#8F1013] p-6 sm:p-8 text-white shadow-sm">
        <img
          src={headerImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Gradasi atas ke bawah agar teks putih tetap terbaca di atas foto */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-[#4A0709]/90 via-[#8F1013]/80 to-[#C82814]/65"
        />

        <div className="relative flex flex-col gap-4">
          <div className="space-y-1 drop-shadow-sm">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              Halo! Siap kelola stok hari ini?
            </h2>
            <p className="text-xs sm:text-sm text-orange-50">
              Pastikan semua bahan baku tersedia untuk operasional dapur.
            </p>
          </div>

          <button
            type="button"
            onClick={onCatatBaru}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-[#8F1013] shadow-md transition hover:bg-orange-50 active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            Catat Stok
          </button>
        </div>
      </section>

      {/* Kartu Ringkasan */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => handleSelectStatCard('all')}
          className={`cursor-pointer rounded-2xl border bg-white p-4 sm:p-5 text-left shadow-2xs transition ${
            statusFilter === 'all'
              ? 'border-red-500 ring-2 ring-red-500/15'
              : 'border-red-200 hover:border-red-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-2xl sm:text-3xl font-extrabold tabular-nums text-stone-900">
              {bahanList.length}
            </p>
            <Layers className="h-4 w-4 text-red-600/80" />
          </div>
          <p className="mt-1.5 text-xs font-semibold text-stone-600">
            Total Bahan
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelectStatCard('aman')}
          className={`cursor-pointer rounded-2xl border bg-emerald-700 p-4 sm:p-5 text-left text-white shadow-sm transition ${
            statusFilter === 'aman'
              ? 'border-emerald-300 ring-2 ring-emerald-500/30'
              : 'border-emerald-600/50 hover:bg-emerald-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
              {itemAman.length}
            </p>
            <CheckCircle2 className="h-4 w-4 text-emerald-200" />
          </div>
          <p className="mt-1.5 text-xs font-semibold text-emerald-100">
            Stok Aman
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelectStatCard('menipis')}
          className={`cursor-pointer rounded-2xl border bg-red-700 p-4 sm:p-5 text-left text-white shadow-sm transition ${
            statusFilter === 'menipis'
              ? 'border-red-300 ring-2 ring-red-500/30'
              : 'border-red-600/50 hover:bg-red-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-2xl sm:text-3xl font-extrabold tabular-nums">
              {itemMenipis.length}
            </p>
            <AlertCircle className="h-4 w-4 text-red-200" />
          </div>
          <p className="mt-1.5 text-xs font-semibold text-red-100">
            Stok Menipis
          </p>
        </button>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7">
          {/* Asisten & Insight Stok AI */}
          <PanelAiStokGamiku
            stokItems={stokAiItems}
            catatanOperasional="Gerai Gamiku di Big Mall Samarinda — operasional luring (menu gami, tempong, geprek, cemilan) sebagai pelengkap pencatatan stok di samping Kasir Pintar agar tidak kehabisan bahan saat jam ramai."
          />

          {/* Bagian Perlu Perhatian */}
          <section className="space-y-3 rounded-2xl border border-stone-200/80 bg-white p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-stone-900">
                  Perlu Perhatian
                </h2>
                <p className="text-xs text-stone-500">Di bawah batas minimum</p>
              </div>
              <span className="shrink-0 rounded-full border border-red-100 bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700 tabular-nums">
                {itemMenipis.length} item
              </span>
            </div>

            {loading && stokTerkini.length === 0 ? (
              <Skeleton className="h-12" />
            ) : itemMenipis.length === 0 ? (
              <div className="rounded-xl bg-emerald-50/60 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-800">
                Seluruh stok dalam batas aman.
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {itemMenipis.map((row) => (
                  <div
                    key={row.bahan_id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-stone-900">
                        {row.nama}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-500 tabular-nums">
                        Sisa {row.stok_sisa ?? 0} {row.satuan} • Min{' '}
                        {row.batas_minimum} {row.satuan}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPilihBahan(row.bahan_id, 'masuk')}
                      className="shrink-0 cursor-pointer rounded-xl bg-linear-to-b from-[#C82814] to-[#8F1013] px-5 py-3 text-sm font-bold text-white shadow-md shadow-red-900/20 transition hover:brightness-110 active:scale-[0.99]"
                    >
                      + Stok
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-5 lg:col-span-5">
          {/* Daftar Stok Bahan Baku */}
          <section
            id="daftar-stok-bahan"
            className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-4 sm:p-5 shadow-2xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold text-stone-900">
                  Stok Bahan Baku
                </h2>
              </div>

              <button
                type="button"
                onClick={onLihatSemua}
                className="flex shrink-0 cursor-pointer items-center gap-0.5 rounded-lg py-1 text-xs font-bold text-[#C82814] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C82814]/40"
              >
                Lihat Selengkapnya
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {loading ? (
              <div className="space-y-3 py-1">
                {[1, 2, 3].map((n) => (
                  <Skeleton key={n} className="h-20 rounded-2xl" />
                ))}
              </div>
            ) : filteredStok.length === 0 ? (
              <div className="flex flex-col items-start gap-2 rounded-xl bg-stone-50 p-4 text-xs sm:text-sm text-stone-500">
                <p>
                  {statusFilter === 'all'
                    ? 'Belum ada bahan baku terdaftar.'
                    : 'Belum ada bahan pada filter ini.'}
                </p>
                {statusFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className="cursor-pointer text-xs font-bold text-[#C82814] hover:underline"
                  >
                    Tampilkan semua
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {stokTampil.map((row) => {
                  const sisa = Number(row.stok_sisa) || 0;
                  const min =
                    Number(row.batas_minimum) > 0 ? Number(row.batas_minimum) : 1;
                  const rasioPersen = Math.min(
                    100,
                    Math.max(8, Math.round((sisa / (min * 2)) * 100))
                  );
                  const inisial = (row.nama || '?').charAt(0).toUpperCase();

                  return (
                    <div
                      key={row.bahan_id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onPilihBahan(row.bahan_id, 'terpakai')}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onPilihBahan(row.bahan_id, 'terpakai');
                        }
                      }}
                      className="cursor-pointer space-y-2.5 rounded-2xl border border-stone-100 bg-stone-50/50 p-3.5 transition hover:border-orange-200 hover:bg-orange-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C82814]/40"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                              row.menipis
                                ? 'bg-red-100 text-red-700'
                                : 'bg-orange-100/90 text-[#C82814]'
                            }`}
                          >
                            {inisial}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-stone-900">
                              {row.nama}
                            </p>
                            <p className="text-[11px] text-stone-500 tabular-nums">
                              Update: {formatTanggalIndo(row.tanggal_terakhir)} • Min:{' '}
                              {row.batas_minimum} {row.satuan}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <span
                            className={`text-sm font-extrabold tabular-nums ${
                              row.menipis ? 'text-red-700' : 'text-emerald-700'
                            }`}
                          >
                            {sisa} {row.satuan}
                          </span>
                        </div>
                      </div>

                      <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200/80">
                        <div
                          style={{ width: `${rasioPersen}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${
                            row.menipis ? 'bg-red-600' : 'bg-emerald-600'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}