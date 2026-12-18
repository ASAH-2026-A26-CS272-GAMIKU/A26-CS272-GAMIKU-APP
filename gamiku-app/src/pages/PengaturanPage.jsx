import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Eye,
  EyeOff,
  User,
  XCircle,
} from 'lucide-react';

const INPUT =
  'w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm text-stone-800 focus:border-[#C82814] focus:outline-none focus:ring-2 focus:ring-[#C82814]/15 disabled:bg-stone-100 disabled:text-stone-500';
const KARTU = 'space-y-4 rounded-2xl border border-stone-200/80 bg-white p-4 sm:p-5 shadow-2xs';
const TOMBOL =
  'w-full cursor-pointer rounded-xl bg-linear-to-b from-[#C82814] to-[#8F1013] py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50';
const TOMBOL_BATAL =
  'w-full cursor-pointer rounded-xl border border-stone-300 py-3 text-sm font-bold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50';

const SANDI_KOSONG = { lama: '', baru: '' };

const KONFIRMASI = {
  nama: {
    judul: 'Simpan perubahan profil?',
    pesan: 'Apakah Anda yakin ingin mengubah nama lengkap Anda?',
    tombol: 'Ya, Simpan',
  },
  sandi: {
    judul: 'Ganti kata sandi?',
    pesan: 'Apakah Anda yakin ingin mengganti kata sandi? Gunakan kata sandi baru saat Anda masuk berikutnya.',
    tombol: 'Ya, Ganti',
  },
  keluar: {
    judul: 'Keluar dari akun?',
    pesan: 'Apakah Anda yakin ingin keluar dari akun ini?',
    tombol: 'Ya, Keluar',
  },
};

const bersihkanNama = (nama) => nama.trim().replace(/\s{2,}/g, ' ');

function validasiNama(nama) {
  if (/\d/.test(nama)) return 'Nama tidak boleh mengandung angka.';
  if (!/^[\p{L}\p{M}]+(?:[ .'’-]+[\p{L}\p{M}]+)*\.?$/u.test(nama)) return 'Gunakan huruf saja.';
  if ((nama.match(/\p{L}/gu) || []).length < 3) return 'Nama minimal 3 huruf.';
  if (/(\p{L})\1\1/iu.test(nama)) return 'Huruf yang sama tidak boleh berulang 3 kali.';
  return '';
}

function validasiSandi({ lama, baru }) {
  if (!lama || !baru) return 'Lengkapi kedua isian.';
  if (baru.length < 8 || !/[a-z]/.test(baru) || !/[A-Z]/.test(baru) || !/\d/.test(baru) || /\s/.test(baru)) {
    return 'Minimal 8 karakter, ada huruf besar, huruf kecil, angka, dan tanpa spasi.';
  }
  if (baru === lama) return 'Kata sandi baru harus berbeda dari yang lama.';
  if (new TextEncoder().encode(baru).length > 72) return 'Kata sandi terlalu panjang.';
  return '';
}

function Field({ label, ...props }) {
  return (
    <label className="block text-xs font-bold text-stone-600">
      {label}
      <input className={`${INPUT} mt-1.5 font-normal`} {...props} />
    </label>
  );
}

function PasswordField({ label, ...props }) {
  const [tampil, setTampil] = useState(false);
  const Ikon = tampil ? EyeOff : Eye;

  return (
    <label className="block text-xs font-bold text-stone-600">
      {label}
      <div className="relative mt-1.5">
        <input className={`${INPUT} pr-11 font-normal`} type={tampil ? 'text' : 'password'} {...props} />
        <button
          type="button"
          onClick={() => setTampil((v) => !v)}
          aria-label={tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          aria-pressed={tampil}
          className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-xl text-stone-400 hover:text-stone-700"
        >
          <Ikon className="h-4 w-4" />
        </button>
      </div>
    </label>
  );
}

const KRITERIA_SANDI = [
  { label: 'Minimal 8 karakter', cek: ({ baru }) => baru.length >= 8 },
  { label: 'Ada huruf besar (A-Z)', cek: ({ baru }) => /[A-Z]/.test(baru) },
  { label: 'Ada huruf kecil (a-z)', cek: ({ baru }) => /[a-z]/.test(baru) },
  { label: 'Ada angka (0-9)', cek: ({ baru }) => /\d/.test(baru) },
  { label: 'Tanpa spasi', cek: ({ baru }) => baru.length > 0 && !/\s/.test(baru) },
  { label: 'Berbeda dari kata sandi lama', cek: ({ lama, baru }) => baru.length > 0 && baru !== lama },
];

function KriteriaSandi({ sandi }) {
  return (
    <ul className="space-y-1.5" aria-label="Syarat kata sandi baru">
      {KRITERIA_SANDI.map(({ label, cek }) => {
        const terpenuhi = cek(sandi);
        const Ikon = terpenuhi ? Check : Circle;
        return (
          <li
            key={label}
            className={`flex items-center gap-2 text-xs font-semibold ${terpenuhi ? 'text-emerald-600' : 'text-stone-400'}`}
          >
            <Ikon className="h-3.5 w-3.5 shrink-0" />
            {label}
          </li>
        );
      })}
    </ul>
  );
}

function Notifikasi({ notif, onTutup }) {
  useEffect(() => {
    if (!notif) return undefined;
    const timer = setTimeout(onTutup, 4000);
    return () => clearTimeout(timer);
  }, [notif, onTutup]);

  if (!notif) return null;

  const berhasil = notif.jenis === 'berhasil';
  const Ikon = berhasil ? CheckCircle2 : XCircle;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-60 flex justify-center px-4">
      <div
        role={berhasil ? 'status' : 'alert'}
        className={`pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-semibold shadow-lg ${
          berhasil ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'
        }`}
      >
        <Ikon className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="flex-1">{notif.pesan}</p>
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup notifikasi"
          className="cursor-pointer text-lg leading-none opacity-60 hover:opacity-100"
        >
          ×
        </button>
      </div>
    </div>
  );
}

function DialogKonfirmasi({ konfirmasi, memproses, onBatal, onYakin }) {
  useEffect(() => {
    if (!konfirmasi) return undefined;
    const tutupDenganEsc = (e) => {
      if (e.key === 'Escape' && !memproses) onBatal();
    };
    window.addEventListener('keydown', tutupDenganEsc);
    return () => window.removeEventListener('keydown', tutupDenganEsc);
  }, [konfirmasi, memproses, onBatal]);

  if (!konfirmasi) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4"
      onClick={() => !memproses && onBatal()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="judul-konfirmasi"
        aria-describedby="pesan-konfirmasi"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-5 shadow-xl"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <h3 id="judul-konfirmasi" className="text-sm font-extrabold text-stone-900">
              {konfirmasi.judul}
            </h3>
            <p id="pesan-konfirmasi" className="text-sm text-stone-600">
              {konfirmasi.pesan}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onBatal} disabled={memproses} className={TOMBOL_BATAL}>
            Batal
          </button>
          <button type="button" onClick={onYakin} disabled={memproses} className={TOMBOL}>
            {memproses ? 'Memproses...' : konfirmasi.tombol}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PengaturanPage({ user, onUbahNama, onGantiSandi, onKeluar, onKembaliBeranda }) {
  const namaAwal = user?.user_metadata?.nama_lengkap || '';
  const [nama, setNama] = useState(namaAwal);
  const [sandi, setSandi] = useState(SANDI_KOSONG);
  const [errorNama, setErrorNama] = useState('');
  const [errorSandi, setErrorSandi] = useState('');
  const [proses, setProses] = useState('');
  const [konfirmasi, setKonfirmasi] = useState(null); // 'nama' | 'sandi' | 'keluar' | null
  const [notif, setNotif] = useState(null);
  const [halaman, setHalaman] = useState('menu'); // 'menu' | 'profil'

  const tutupNotif = () => setNotif(null);

  function kembali() {
    setHalaman('menu');
    setNama(namaAwal);
    setSandi(SANDI_KOSONG);
    setErrorNama('');
    setErrorSandi('');
  }
  const tampilkan = (jenis, pesan) => setNotif({ jenis, pesan, id: Date.now() });

  // Tahap 1: validasi, lalu minta konfirmasi.
  function ajukanNama(e) {
    e.preventDefault();
    const salah = validasiNama(bersihkanNama(nama));
    setErrorNama(salah);
    if (!salah) setKonfirmasi('nama');
  }

  function ajukanSandi(e) {
    e.preventDefault();
    const salah = validasiSandi(sandi);
    setErrorSandi(salah);
    if (!salah) setKonfirmasi('sandi');
  }

  // Tahap 2: jalankan aksi setelah pengguna menekan "Ya".
  // Fungsi dari induk dianggap gagal jika melempar error atau mengembalikan false.
  async function jalankan() {
    const jenis = konfirmasi;
    setProses(jenis);
    try {
      if (jenis === 'nama') {
        const hasil = await onUbahNama(bersihkanNama(nama));
        if (hasil === false) throw new Error();
        setNama(bersihkanNama(nama));
        setKonfirmasi(null);
        tampilkan('berhasil', 'Nama berhasil diperbarui.');
      } else if (jenis === 'sandi') {
        const hasil = await onGantiSandi(sandi.lama, sandi.baru);
        if (!hasil) throw new Error();
        setSandi(SANDI_KOSONG);
        setKonfirmasi(null);
        tampilkan('berhasil', 'Kata sandi berhasil diganti.');
      } else if (jenis === 'keluar') {
        await onKeluar();
        setKonfirmasi(null);
      }
    } catch (err) {
      setKonfirmasi(null);
      const gagal = {
        nama: 'Nama gagal diperbarui. Coba lagi.',
        sandi: 'Kata sandi gagal diganti. Periksa kata sandi lama Anda, lalu coba lagi.',
        keluar: 'Gagal keluar dari akun. Coba lagi.',
      };
      tampilkan('gagal', err?.message || gagal[jenis]);
    } finally {
      setProses('');
    }
  }

  const isianSandi = (kunci, label, autoComplete) => (
    <PasswordField
      label={label}
      autoComplete={autoComplete}
      maxLength={72}
      value={sandi[kunci]}
      onChange={(e) => setSandi((prev) => ({ ...prev, [kunci]: e.target.value }))}
    />
  );

  return (
    <div className="pb-2">
      <Notifikasi key={notif?.id} notif={notif} onTutup={tutupNotif} />
      <DialogKonfirmasi
        konfirmasi={konfirmasi ? KONFIRMASI[konfirmasi] : null}
        memproses={Boolean(proses)}
        onBatal={() => setKonfirmasi(null)}
        onYakin={jalankan}
      />

      {halaman === 'menu' ? (
        <div className="space-y-6">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onKembaliBeranda}
              aria-label="Kembali ke Beranda"
              className="-ml-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-stone-800 hover:bg-stone-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="text-base sm:text-lg font-extrabold text-stone-900">Pengaturan Akun</h2>
          </div>

          <section>
            <h3 className="text-xs font-bold text-stone-500">Akun Anda</h3>
            <button
              type="button"
              onClick={() => setHalaman('profil')}
              className="mt-1 flex w-full cursor-pointer items-center gap-3 rounded-xl py-3 text-left hover:bg-stone-50"
            >
              <User className="h-6 w-6 shrink-0 text-stone-800" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-stone-900">Profil dan keamanan</span>
                <span className="block text-xs text-stone-500">Nama lengkap, email, dan kata sandi</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-stone-400" />
            </button>
          </section>

          <section className="border-t border-stone-200 pt-5">
            <h3 className="text-xs font-bold text-stone-500">Login</h3>
            <button
              type="button"
              onClick={() => setKonfirmasi('keluar')}
              disabled={Boolean(proses)}
              className="mt-1 block w-full cursor-pointer rounded-xl py-3 text-left text-sm font-semibold text-[#C82814] hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Keluar
            </button>
          </section>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={kembali}
              disabled={Boolean(proses)}
              aria-label="Kembali ke Pengaturan Akun"
              className="-ml-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-stone-800 hover:bg-stone-100 disabled:opacity-50"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="text-base sm:text-lg font-extrabold text-stone-900">Profil dan Keamanan</h2>
          </div>

          <form onSubmit={ajukanNama} noValidate className={KARTU}>
            <h3 className="text-sm font-bold text-stone-900">Profil</h3>
            <Field label="Nama Lengkap" type="text" maxLength={50} value={nama} onChange={(e) => setNama(e.target.value)} />
            <Field label="Email" type="email" value={user?.email || ''} disabled />
            {errorNama && <p role="alert" className="text-xs font-semibold text-red-600">{errorNama}</p>}
            <button type="submit" disabled={Boolean(proses) || nama.trim() === namaAwal} className={TOMBOL}>
              Simpan Profil
            </button>
          </form>

          <form onSubmit={ajukanSandi} noValidate className={KARTU}>
            <h3 className="text-sm font-bold text-stone-900">Ganti Kata Sandi</h3>
            {isianSandi('lama', 'Kata Sandi Lama', 'current-password')}
            {isianSandi('baru', 'Kata Sandi Baru', 'new-password')}
            <KriteriaSandi sandi={sandi} />
            {errorSandi && <p role="alert" className="text-xs font-semibold text-red-600">{errorSandi}</p>}
            <button type="submit" disabled={Boolean(proses)} className={TOMBOL}>
              Ganti Kata Sandi
            </button>
          </form>
        </div>
      )}
    </div>
  );
}