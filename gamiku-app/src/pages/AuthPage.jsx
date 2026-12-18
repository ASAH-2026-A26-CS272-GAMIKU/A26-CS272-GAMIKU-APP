import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import logoGamiku from '../assets/logo.png';

const REMEMBER_KEY = 'gamiku_remember_email';

const INPUT_CLASS =
  'w-full rounded-xl border bg-stone-50/80 py-3 pl-10 pr-3.5 text-sm text-stone-800 placeholder:text-stone-400 transition focus:bg-white focus:outline-none focus:ring-2';
const INPUT_NORMAL = 'border-stone-200 focus:border-[#C82814] focus:ring-[#C82814]/15';
const INPUT_ERROR = 'border-red-500 focus:border-red-600 focus:ring-red-500/20';

const POLA_NAMA = /^[\p{L}\p{M}]+(?:[ .'’-]+[\p{L}\p{M}]+)*\.?$/u;
const POLA_EMAIL =
  /^[A-Za-z0-9_%+-]+(\.[A-Za-z0-9_%+-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

// Syarat kata sandi hanya berlaku saat daftar, agar akun lama tetap bisa masuk.
const SYARAT_SANDI = [
  { label: 'Minimal 8 karakter', cek: (s) => s.length >= 8 },
  { label: 'Ada huruf besar dan huruf kecil', cek: (s) => /[a-z]/.test(s) && /[A-Z]/.test(s) },
  { label: 'Ada angka', cek: (s) => /\d/.test(s) },
  { label: 'Tanpa spasi', cek: (s) => s !== '' && !/\s/.test(s) },
];

function validasiNama(nilai) {
  const nama = nilai.trim();
  if (!nama) return 'Nama lengkap wajib diisi.';
  if (/\d/.test(nama)) return 'Nama tidak boleh mengandung angka.';
  if (!POLA_NAMA.test(nama)) return 'Gunakan huruf saja. Tanda baca tidak boleh di awal.';
  if ((nama.match(/\p{L}/gu) || []).length < 3) return 'Nama minimal 3 huruf.';
  if (/(\p{L})\1\1/iu.test(nama)) return 'Huruf yang sama tidak boleh berulang 3 kali.';
  if (nama.length > 50) return 'Nama maksimal 50 karakter.';
  return '';
}

function validasiEmail(nilai) {
  const email = nilai.trim();
  if (!email) return 'Email wajib diisi.';
  if (email.length > 254 || !POLA_EMAIL.test(email)) {
    return 'Format email tidak valid, contoh: nama@email.com.';
  }
  return '';
}

function validasiSandi(sandi, daftar) {
  if (!sandi) return 'Kata sandi wajib diisi.';
  if (!daftar) return '';
  if (!SYARAT_SANDI.every((s) => s.cek(sandi))) return 'Kata sandi belum memenuhi syarat.';
  if (new TextEncoder().encode(sandi).length > 72) return 'Kata sandi terlalu panjang.';
  return '';
}

function readRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_KEY) || '';
  } catch {
    return '';
  }
}

function writeRememberedEmail(email) {
  try {
    if (email) localStorage.setItem(REMEMBER_KEY, email);
    else localStorage.removeItem(REMEMBER_KEY);
  } catch {
    // Penyimpanan browser tidak tersedia (mis. mode privat): abaikan.
  }
}

// Didefinisikan di luar AuthPage agar input tidak kehilangan fokus saat render ulang.
function Field({ id, label, Icon, error, children, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-stone-800">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          id={id}
          name={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${INPUT_CLASS} ${error ? INPUT_ERROR : INPUT_NORMAL} ${children ? 'pr-11' : ''}`}
          {...props}
        />
        {children}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function AuthPage({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  authLoading,
  feedback,
  setFeedback,
  onSubmit,
}) {
  const isRegister = authMode === 'register';
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(readRememberedEmail()));
  const [konfirmasi, setKonfirmasi] = useState('');
  const [disentuh, setDisentuh] = useState({});
  const [modeTerakhir, setModeTerakhir] = useState(authMode);

  // Bersihkan status validasi setiap mode berganti, termasuk setelah daftar berhasil.
  if (modeTerakhir !== authMode) {
    setModeTerakhir(authMode);
    setDisentuh({});
    setKonfirmasi('');
    setShowPassword(false);
  }

  // Isi otomatis email yang pernah diingat.
  useEffect(() => {
    const saved = readRememberedEmail();
    if (saved) {
      setAuthForm((prev) => (prev.email ? prev : { ...prev, email: saved }));
    }
  }, [setAuthForm]);

  const errors = {
    'auth-nama': isRegister ? validasiNama(authForm.nama) : '',
    'auth-email': validasiEmail(authForm.email),
    'auth-password': validasiSandi(authForm.password, isRegister),
    'auth-konfirmasi': !isRegister
      ? ''
      : !konfirmasi
        ? 'Ulangi kata sandi Anda.'
        : konfirmasi !== authForm.password
          ? 'Kata sandi tidak sama.'
          : '',
  };
  const tampilError = (id) => (disentuh[id] ? errors[id] : '');
  const tandai = (id) => () => setDisentuh((prev) => ({ ...prev, [id]: true }));
  const ubah = (kunci, nilai) => setAuthForm((prev) => ({ ...prev, [kunci]: nilai }));

  function switchMode(nextMode) {
    if (nextMode === authMode || authLoading) return;
    setAuthMode(nextMode);
    ubah('password', '');
    setFeedback({ type: '', message: '' });
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (authLoading) return;

    const salah = Object.keys(errors).find((id) => errors[id]);
    if (salah) {
      setDisentuh(Object.fromEntries(Object.keys(errors).map((id) => [id, true])));
      setFeedback({ type: '', message: '' });
      event.currentTarget.elements[salah]?.focus();
      return;
    }

    if (!isRegister) {
      writeRememberedEmail(rememberMe ? authForm.email.trim() : '');
    }
    onSubmit(event);
  }

  const tombolMata = (
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-stone-400 hover:text-stone-600"
    >
      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#FDF8F5] text-stone-800 lg:flex-row">
      {/* Header gradient (mobile) / Panel kiri penuh lebar (desktop) */}
      <header className="flex flex-col items-center justify-center bg-linear-to-b from-[#8F1013] via-[#C82814] to-[#EA580C] px-6 pb-16 pt-12 text-center text-white lg:w-1/2 lg:bg-linear-to-br lg:px-14 lg:py-12">
        <div className="h-24 w-24 rounded-full bg-white p-3 shadow-lg lg:h-32 lg:w-32 lg:p-4">
          <img src={logoGamiku} alt="Logo GAMIKU" className="h-full w-full object-contain" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight lg:mt-6 lg:text-4xl">
          {isRegister ? 'Buat Akun' : 'Selamat Datang!'}
        </h1>
        <p className="mt-1.5 max-w-sm text-sm text-orange-100 lg:mt-3 lg:text-base">
          {isRegister ? 'Daftarkan akun staf GAMIKU' : 'Masuk untuk mengelola stok hari ini'}
        </p>

        <ul className="mt-8 hidden w-full max-w-sm space-y-3 text-left text-sm text-orange-50/95 lg:block">
          <li className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-200" />
            <span>Pantau ketersediaan stok harian lebih cepat</span>
          </li>
          <li className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-200" />
            <span>Akses khusus staf dan pemilik GAMIKU</span>
          </li>
        </ul>
      </header>

      {/* Kolom form penuh lebar sisi kanan di desktop */}
      <main className="-mt-8 flex flex-1 flex-col justify-start rounded-t-[2.5rem] bg-white px-6 pb-10 pt-10 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] lg:mt-0 lg:w-1/2 lg:justify-center lg:rounded-none lg:px-16 lg:py-12 lg:shadow-none">
        <div className="w-full lg:mx-auto lg:max-w-xl">
          {/* Switcher Masuk / Daftar */}
          <div
            role="tablist"
            aria-label="Mode autentikasi"
            className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-stone-100 p-1.5"
          >
            {[
              { id: 'login', label: 'Masuk' },
              { id: 'register', label: 'Daftar' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={authMode === tab.id}
                onClick={() => switchMode(tab.id)}
                className={`cursor-pointer rounded-xl py-2.5 text-xs font-bold transition lg:text-sm ${
                  authMode === tab.id
                    ? 'bg-white text-[#C82814] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {feedback.message && (
            <div
              role="alert"
              className={`mb-6 flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs ${
                feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-900'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              )}
              <span className="font-medium leading-relaxed">{feedback.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {isRegister && (
              <Field
                id="auth-nama"
                label="Nama Lengkap"
                Icon={User}
                error={tampilError('auth-nama')}
                type="text"
                autoComplete="name"
                maxLength={50}
                placeholder="Nama staf / pemilik"
                value={authForm.nama}
                onBlur={tandai('auth-nama')}
                onChange={(e) => {
                  // Angka dan simbol langsung ditolak, spasi ganda dirapikan.
                  ubah(
                    'nama',
                    e.target.value
                      .replace(/[^\p{L}\p{M} .'’-]/gu, '')
                      .replace(/^\s+/, '')
                      .replace(/\s{2,}/g, ' ')
                  );
                }}
              />
            )}

            <Field
              id="auth-email"
              label="Email"
              Icon={Mail}
              error={tampilError('auth-email')}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={254}
              placeholder="nama@email.com"
              value={authForm.email}
              onBlur={tandai('auth-email')}
              onChange={(e) => ubah('email', e.target.value.replace(/\s/g, ''))}
            />

            <Field
              id="auth-password"
              label="Kata Sandi"
              Icon={Lock}
              error={tampilError('auth-password')}
              type={showPassword ? 'text' : 'password'}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              maxLength={72}
              placeholder={isRegister ? 'Buat kata sandi' : 'Masukkan kata sandi'}
              value={authForm.password}
              onBlur={tandai('auth-password')}
              onChange={(e) => ubah('password', e.target.value)}
            >
              {tombolMata}
            </Field>

            {isRegister && (
              <>
                <ul className="-mt-2 grid gap-1.5 sm:grid-cols-2">
                  {SYARAT_SANDI.map((syarat) => {
                    const lolos = syarat.cek(authForm.password);
                    const Tanda = lolos ? CheckCircle2 : Circle;
                    return (
                      <li
                        key={syarat.label}
                        className={`flex items-center gap-1.5 text-xs ${
                          lolos ? 'text-emerald-700' : 'text-stone-500'
                        }`}
                      >
                        <Tanda className="h-3.5 w-3.5 shrink-0" />
                        {syarat.label}
                      </li>
                    );
                  })}
                </ul>

                <Field
                  id="auth-konfirmasi"
                  label="Ulangi Kata Sandi"
                  Icon={Lock}
                  error={tampilError('auth-konfirmasi')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  maxLength={72}
                  placeholder="Ketik ulang kata sandi"
                  value={konfirmasi}
                  onBlur={tandai('auth-konfirmasi')}
                  onChange={(e) => setKonfirmasi(e.target.value)}
                />
              </>
            )}

            {!isRegister && (
              <label className="flex cursor-pointer items-center gap-2.5 pt-0.5 text-sm text-stone-700">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4.5 w-4.5 cursor-pointer rounded border-stone-300 accent-[#C82814]"
                />
                Ingat email saya
              </label>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="mt-2 w-full cursor-pointer rounded-xl bg-linear-to-b from-[#8F1013] via-[#C82814] to-[#EA580C] px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {authLoading ? 'Memproses...' : isRegister ? 'Buat Akun' : 'Masuk'}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-stone-600">
            {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="cursor-pointer font-bold text-[#C82814] hover:underline"
            >
              {isRegister ? 'Masuk' : 'Daftar'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}