import { useEffect, useState } from 'react';
import logoGamiku from '../assets/logo.png';

// Waktu minimum splash tampil (ms) supaya seluruh animasi sempat terlihat.
const MIN_DURATION = 2800;
// Kapan bar loading mulai terisi (ms), menunggu teks selesai muncul.
const BAR_START_DELAY = 1200;
// Lama bar menyelesaikan sisa isiannya sampai 100% (ms).
const BAR_FINISH_DURATION = 350;

/**
 * SplashPage
 * - ready      : true jika proses awal aplikasi selesai (cek sesi Supabase).
 * - onComplete : dipanggil saat bar sudah penuh. Setelah itu halaman
 *                berikutnya (login/beranda) bergeser naik menutupi splash.
 *
 * Bar terisi perlahan dari kiri ke kanan sampai 90%, lalu menunggu.
 * Begitu waktu minimum habis DAN ready = true, bar digenapkan ke 100%.
 */
export default function SplashPage({ ready, onComplete }) {
  const [minTimePassed, setMinTimePassed] = useState(false);
  const [barStarted, setBarStarted] = useState(false);

  useEffect(() => {
    const minTimer = setTimeout(() => setMinTimePassed(true), MIN_DURATION);
    const barTimer = setTimeout(() => setBarStarted(true), BAR_START_DELAY);
    return () => {
      clearTimeout(minTimer);
      clearTimeout(barTimer);
    };
  }, []);

  const finishing = ready && minTimePassed;

  useEffect(() => {
    if (!finishing) return undefined;
    const timer = setTimeout(onComplete, BAR_FINISH_DURATION);
    return () => clearTimeout(timer);
  }, [finishing, onComplete]);

  let barScale = 0;
  if (finishing) barScale = 1;
  else if (barStarted) barScale = 0.9;

  const barDuration = finishing
    ? BAR_FINISH_DURATION
    : MIN_DURATION - BAR_START_DELAY;

  return (
    <div
      role="status"
      aria-label="Memuat GAMIKU"
      className="fixed inset-0 z-40 overflow-hidden bg-linear-to-br from-[#8F1013] via-[#C82814] to-[#EA580C] text-white flex flex-col items-center justify-center px-6 text-center"
    >
      {/* Lingkaran dekoratif melayang */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 animate-splash-float motion-reduce:animate-none"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -right-10 h-28 w-28 rounded-full bg-white/10 animate-splash-float motion-reduce:animate-none"
        style={{ animationDelay: '1.5s' }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-white/10 animate-splash-float motion-reduce:animate-none"
        style={{ animationDelay: '3s' }}
      />

      {/* Logo: membesar perlahan dari kecil, lalu riak gelombang */}
      <div className="relative h-40 w-40 sm:h-44 sm:w-44">
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-white/60 opacity-0 animate-splash-ripple motion-reduce:animate-none"
          style={{ animationDelay: '1.3s' }}
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-white/60 opacity-0 animate-splash-ripple motion-reduce:animate-none"
          style={{ animationDelay: '2.2s' }}
        />
        <div className="relative h-full w-full rounded-full bg-white p-4 shadow-2xl animate-splash-logo">
          <img
            src={logoGamiku}
            alt="Logo GAMIKU"
            className="h-full w-full object-contain"
          />
        </div>
      </div>

      {/* Teks */}
      <h1
        className="mt-8 font-gotham text-5xl font-bold tracking-wide animate-splash-fade-up motion-reduce:animate-none"
        style={{ animationDelay: '0.7s' }}
      >
        GAMIKU
      </h1>
      <p
        className="mt-3 text-lg font-semibold animate-splash-fade-up motion-reduce:animate-none"
        style={{ animationDelay: '0.95s' }}
      >
        Stok rapi, dapur lancar!
      </p>
      <p
        className="mt-1 text-sm tracking-wide text-orange-100 animate-splash-fade-up motion-reduce:animate-none"
        style={{ animationDelay: '1.1s' }}
      >
        Aplikasi Pencatatan Stok Bahan Baku
      </p>

      {/* Loading bar: terisi dari kiri ke kanan */}
      <div
        className="mt-10 w-48 animate-splash-fade-up motion-reduce:animate-none"
        style={{ animationDelay: '1s' }}
      >
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full w-full origin-left rounded-full bg-white transition-transform ease-out motion-reduce:transition-none"
            style={{
              transform: `scaleX(${barScale})`,
              transitionDuration: `${barDuration}ms`,
            }}
          />
        </div>
        <p className="mt-2 text-xs tracking-wide text-white/80">Memuat...</p>
      </div>
    </div>
  );
}