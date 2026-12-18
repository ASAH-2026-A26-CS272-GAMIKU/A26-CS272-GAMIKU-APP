// Kerangka pemuatan dengan efek kilau (shimmer).
// Butuh animasi `shimmer` di index.css (lihat catatan di bawah).
//
//   @theme {
//     --animate-shimmer: shimmer 1.6s infinite;
//     @keyframes shimmer {
//       100% { transform: translateX(100%); }
//     }
//   }

export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-xl bg-stone-200/70 before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-linear-to-r before:from-transparent before:via-white/70 before:to-transparent motion-reduce:before:animate-none ${className}`}
    />
  );
}

const KARTU = 'space-y-4 rounded-2xl border border-stone-200/80 bg-white p-4 sm:p-5 shadow-2xs';

function SkeletonJudul() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-3 w-56 max-w-full" />
    </div>
  );
}

function SkeletonBahan() {
  return (
    <div className="space-y-2.5 rounded-2xl border border-stone-100 bg-stone-50/50 p-3.5">
      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-9 shrink-0" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3 w-3/4" />
        </div>
        <Skeleton className="h-4 w-14" />
      </div>
      <Skeleton className="h-2 w-full rounded-full" />
    </div>
  );
}

function SkeletonBaris() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-stone-100 bg-stone-50/50 p-3.5">
      <Skeleton className="h-5 w-5 shrink-0 rounded-md" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-2/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
      <Skeleton className="h-6 w-16 rounded-full" />
    </div>
  );
}

function SkeletonBeranda() {
  return (
    <>
      <SkeletonJudul />
      <div className="grid grid-cols-3 gap-3">
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-20 rounded-2xl" />
      </div>
      <div className={KARTU}>
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-10 w-full" />
        <div className="space-y-3">
          <SkeletonBahan />
          <SkeletonBahan />
          <SkeletonBahan />
          <SkeletonBahan />
        </div>
      </div>
    </>
  );
}

function SkeletonCatat() {
  return (
    <>
      <SkeletonJudul />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
      <div className={KARTU}>
        <div className="space-y-2">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-3 w-36" />
        </div>
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-3 gap-2">
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
          <Skeleton className="h-11" />
        </div>
        <div className="space-y-3">
          <SkeletonBahan />
          <SkeletonBahan />
          <SkeletonBahan />
          <SkeletonBahan />
        </div>
      </div>
    </>
  );
}

function SkeletonBelanja() {
  return (
    <>
      <SkeletonJudul />
      <div className={KARTU}>
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-20" />
        </div>
        <div className="space-y-3">
          <SkeletonBaris />
          <SkeletonBaris />
          <SkeletonBaris />
          <SkeletonBaris />
          <SkeletonBaris />
        </div>
      </div>
    </>
  );
}

function SkeletonRiwayat() {
  return (
    <>
      <SkeletonJudul />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </div>
      <div className={KARTU}>
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-8 w-24" />
        </div>
        <div className="space-y-3">
          <SkeletonBaris />
          <SkeletonBaris />
          <SkeletonBaris />
          <SkeletonBaris />
          <SkeletonBaris />
          <SkeletonBaris />
        </div>
      </div>
    </>
  );
}

const LAYOUT = {
  beranda: SkeletonBeranda,
  catat: SkeletonCatat,
  belanja: SkeletonBelanja,
  riwayat: SkeletonRiwayat,
};

export function SkeletonHalaman({ tab }) {
  const Layout = LAYOUT[tab] || SkeletonBeranda;
  return (
    <div role="status" aria-busy="true" aria-live="polite" className="space-y-5">
      <span className="sr-only">Memuat data...</span>
      <Layout />
    </div>
  );
}