import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPlus,
  History,
  Home,
  Menu,
  RefreshCw,
  ShoppingCart,
  UserRound,
  X,
} from 'lucide-react';
import logoGamiku from './assets/logo.png';
import { supabase } from './lib/supabaseClient';
import {
  createBahanBaku,
  deleteBahanBaku,
  getBahanBaku,
  getCatatanStokHarian,
  getDaftarBelanja,
  getStokTerkini,
  updateBahanBaku,
  upsertCatatanStokHarian,
} from './services/stokService';
import {
  BAHAN_FORM_DEFAULT,
  buildPrefillData,
  formatAngka,
  getTodayDateString,
} from './utils/stokHelpers';
import AuthPage from './pages/AuthPage';
import SplashPage from './pages/SplashPage';
import BerandaPage from './pages/BerandaPage';
import CatatStokPage from './pages/CatatStokPage';
import BelanjaPage from './pages/BelanjaPage';
import RiwayatPage from './pages/RiwayatPage';
import PengaturanPage from './pages/PengaturanPage';
import { SkeletonHalaman } from './components/Skeleton';

const STOK_FORM_DEFAULT = {
  bahan_id: '',
  stok_awal: 0,
  stok_masuk: 0,
  stok_terpakai: 0,
  sumber: 'manual',
};

const AUTH_FORM_DEFAULT = { nama: '', email: '', password: '' };

const MAKS_ANGKA_STOK = 100000;
const DURASI_NOTIF = { success: 3000, error: 6000 };

function hitungSisa(awal, masuk, terpakai) {
  return Math.round((awal + masuk - terpakai) * 1000) / 1000;
}

function ambilSemuaData() {
  return Promise.all([
    getBahanBaku(),
    getStokTerkini(),
    getDaftarBelanja(),
    getCatatanStokHarian(),
  ]);
}

function formatTanggalCsv(tanggal) {
  if (!tanggal) return '';
  const match = String(tanggal).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(tanggal);
  const [, y, m, d] = match;
  const parsed = new Date(Number(y), Number(m) - 1, Number(d));
  if (Number.isNaN(parsed.getTime())) return String(tanggal);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

function selCsv(nilai) {
  let teks = String(nilai ?? '');
  if (typeof nilai === 'string' && /^[=+\-@\t\r]/.test(teks)) teks = `'${teks}`;
  return `"${teks.replace(/"/g, '""')}"`;
}

// Memastikan Excel membaca tanggal sebagai teks persis seperti di website
function selTanggalCsv(tanggal) {
  const hasil = formatTanggalCsv(tanggal);
  if (!hasil) return '""';
  return `="${hasil.replace(/"/g, '""')}"`;
}

const PESAN_KODE = {
  23503: 'Data masih dipakai catatan lain sehingga tidak bisa dihapus.',
  23505: 'Data yang sama sudah ada.',
  23514: 'Data tidak memenuhi aturan yang berlaku.',
  42501: 'Anda tidak memiliki izin untuk aksi ini.',
  invalid_credentials: 'Email atau kata sandi salah.',
  user_already_exists: 'Email ini sudah terdaftar.',
  email_not_confirmed: 'Email belum dikonfirmasi. Cek kotak masuk Anda.',
  weak_password: 'Kata sandi terlalu lemah.',
  over_request_rate_limit: 'Terlalu banyak percobaan. Coba lagi sebentar.',
  same_password: 'Kata sandi baru harus berbeda dari yang lama.',
  over_email_send_rate_limit: 'Terlalu banyak email dikirim. Coba lagi nanti.',
};

function pesanError(err, cadangan) {
  if (/failed to fetch|network/i.test(err?.message || '')) {
    return 'Tidak ada koneksi. Periksa internet Anda lalu coba lagi.';
  }
  return PESAN_KODE[err?.code] || err?.message || cadangan;
}

function AppContent({ onAuthChecked }) {
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState(AUTH_FORM_DEFAULT);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('beranda');
  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);
  const [bukaFormCatat, setBukaFormCatat] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dataSiap, setDataSiap] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [bahanList, setBahanList] = useState([]);
  const [stokTerkini, setStokTerkini] = useState([]);
  const [daftarBelanja, setDaftarBelanja] = useState([]);
  const [riwayatStok, setRiwayatStok] = useState([]);

  const [checkedBelanjaIds, setCheckedBelanjaIds] = useState([]);

  const [modeGerak, setModeGerak] = useState('terpakai');
  const [jumlahGerak, setJumlahGerak] = useState(0);
  const [stokForm, setStokForm] = useState(() => ({
    ...STOK_FORM_DEFAULT,
    tanggal: getTodayDateString(),
  }));
  const [prefillInfo, setPrefillInfo] = useState('');

  const [showBahanPanel, setShowBahanPanel] = useState(false);
  const [bahanForm, setBahanForm] = useState(BAHAN_FORM_DEFAULT);
  const [editingBahanId, setEditingBahanId] = useState(null);

  const modeGerakRef = useRef(modeGerak);
  const sedangDaftarRef = useRef(false);
  const userId = session?.user?.id;

  function ubahModeGerak(nextMode) {
    modeGerakRef.current = nextMode;
    setModeGerak(nextMode);
  }

  const bersihkanData = useCallback(() => {
    modeGerakRef.current = 'terpakai';
    setModeGerak('terpakai');
    setAuthMode('login');
    setAuthForm(AUTH_FORM_DEFAULT);
    setActiveTab('beranda');
    setSidebarTerbuka(false);
    setBukaFormCatat(false);
    setBahanList([]);
    setStokTerkini([]);
    setDaftarBelanja([]);
    setRiwayatStok([]);
    setStokForm({ ...STOK_FORM_DEFAULT, tanggal: getTodayDateString() });
    setJumlahGerak(0);
    setPrefillInfo('');
    setCheckedBelanjaIds([]);
    setEditingBahanId(null);
    setShowBahanPanel(false);
    setBahanForm(BAHAN_FORM_DEFAULT);
    setDataSiap(false);
  }, []);

  useEffect(() => {
    if (!sidebarTerbuka) return undefined;
    const tutupEsc = (e) => {
      if (e.key === 'Escape') setSidebarTerbuka(false);
    };
    window.addEventListener('keydown', tutupEsc);
    return () => window.removeEventListener('keydown', tutupEsc);
  }, [sidebarTerbuka]);

  useEffect(() => {
    if (!feedback.message) return undefined;
    const timer = setTimeout(
      () => setFeedback({ type: '', message: '' }),
      DURASI_NOTIF[feedback.type] ?? DURASI_NOTIF.success
    );
    return () => clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    let aktif = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (aktif) setSession(data?.session || null);
      })
      .catch((err) => {
        if (aktif) {
          setFeedback({ type: 'error', message: pesanError(err, 'Gagal memeriksa sesi.') });
        }
      })
      .finally(() => {
        if (aktif) setAuthChecking(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!aktif || sedangDaftarRef.current) return;
      if (event === 'SIGNED_OUT') bersihkanData();
      setSession(nextSession || null);
      setAuthChecking(false);
    });

    return () => {
      aktif = false;
      listener?.subscription?.unsubscribe();
    };
  }, [bersihkanData]);

  useEffect(() => {
    if (!authChecking) onAuthChecked?.();
  }, [authChecking, onAuthChecked]);

  const terapkanData = useCallback((data, targetBahanId, targetTanggal) => {
    const [bahan, terkini, belanja, riwayat] = data;

    setBahanList(bahan);
    setStokTerkini(terkini);
    setDaftarBelanja(belanja);
    setRiwayatStok(riwayat);

    setStokForm((prev) => {
      const kandidat = String(targetBahanId || prev.bahan_id);
      const chosenBahanId = bahan.some((b) => String(b.id) === kandidat)
        ? kandidat
        : String(bahan[0]?.id ?? '');
      const chosenTanggal = targetTanggal || prev.tanggal || getTodayDateString();
      const prefill = buildPrefillData(
        chosenBahanId,
        chosenTanggal,
        terkini,
        riwayat,
        modeGerakRef.current
      );
      setJumlahGerak(prefill.jumlahGerak);
      setPrefillInfo(prefill.info);

      return {
        ...prev,
        bahan_id: chosenBahanId,
        tanggal: chosenTanggal,
        stok_awal: prefill.stok_awal,
        stok_masuk: prefill.stok_masuk,
        stok_terpakai: prefill.stok_terpakai,
      };
    });
  }, []);

  const muatSemuaData = useCallback(
    async (targetBahanId = null, targetTanggal = null) => {
      setLoading(true);
      try {
        terapkanData(await ambilSemuaData(), targetBahanId, targetTanggal);
      } catch (err) {
        setFeedback({ type: 'error', message: pesanError(err, 'Gagal memuat data.') });
      } finally {
        setLoading(false);
      }
    },
    [terapkanData]
  );

  useEffect(() => {
    if (!userId) return undefined;
    let aktif = true;

    async function ambilDataSesi() {
      setLoading(true);
      try {
        const data = await ambilSemuaData();
        if (aktif) terapkanData(data);
      } catch (err) {
        if (aktif) {
          setFeedback({ type: 'error', message: pesanError(err, 'Gagal memuat data.') });
        }
      } finally {
        if (aktif) {
          setLoading(false);
          setDataSiap(true);
        }
      }
    }

    ambilDataSesi();
    return () => {
      aktif = false;
    };
  }, [userId, terapkanData]);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (authLoading) return;
    setFeedback({ type: '', message: '' });

    const email = authForm.email.trim().toLowerCase();
    const password = authForm.password;
    const nama = authForm.nama.trim();
    const daftar = authMode === 'register';

    if (!email || !password || (daftar && !nama)) {
      setFeedback({ type: 'error', message: 'Lengkapi semua isian.' });
      return;
    }
    if (daftar && password.length < 8) {
      setFeedback({ type: 'error', message: 'Kata sandi minimal 8 karakter.' });
      return;
    }

    setAuthLoading(true);
    try {
      if (!daftar) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setAuthForm(AUTH_FORM_DEFAULT);
        setFeedback({ type: 'success', message: 'Berhasil masuk.' });
        return;
      }

      sedangDaftarRef.current = true;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nama_lengkap: nama } },
      });
      if (error) throw error;
      if (data?.session) {
        const { error: errorKeluar } = await supabase.auth.signOut();
        if (errorKeluar) throw errorKeluar;
      }

      setAuthMode('login');
      setAuthForm({ ...AUTH_FORM_DEFAULT, email });
      setFeedback({
        type: 'success',
        message: data?.session
          ? 'Pendaftaran berhasil. Silakan masuk menggunakan akun Anda.'
          : 'Pendaftaran diproses. Cek email Anda untuk konfirmasi.',
      });
    } catch (err) {
      setFeedback({ type: 'error', message: pesanError(err, 'Autentikasi gagal.') });
    } finally {
      sedangDaftarRef.current = false;
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(pesanError(error, 'Gagal keluar.'));
  }

  async function handleUbahNama(nama) {
    const { error } = await supabase.auth.updateUser({ data: { nama_lengkap: nama } });
    if (error) throw new Error(pesanError(error, 'Gagal menyimpan profil.'));
  }

  async function handleGantiSandi(lama, baru) {
    const { error: errorLama } = await supabase.auth.signInWithPassword({
      email: session.user.email,
      password: lama,
    });
    if (errorLama) {
      throw new Error(
        errorLama.code === 'invalid_credentials'
          ? 'Kata sandi lama salah.'
          : pesanError(errorLama, 'Gagal memeriksa kata sandi.')
      );
    }

    const { error } = await supabase.auth.updateUser({ password: baru });
    if (error) throw new Error(pesanError(error, 'Gagal mengganti kata sandi.'));
    return true;
  }

  function handleUbahBahanAtauTanggal(nextBahanId, nextTanggal) {
    const prefill = buildPrefillData(
      nextBahanId,
      nextTanggal,
      stokTerkini,
      riwayatStok,
      modeGerak
    );
    setStokForm((prev) => ({
      ...prev,
      bahan_id: nextBahanId,
      tanggal: nextTanggal,
      stok_awal: prefill.stok_awal,
      stok_masuk: prefill.stok_masuk,
      stok_terpakai: prefill.stok_terpakai,
    }));
    setJumlahGerak(prefill.jumlahGerak);
    setPrefillInfo(prefill.info);
  }

  function handleGantiMode(nextMode) {
    ubahModeGerak(nextMode);
    const nilaiAktif =
      nextMode === 'masuk' ? stokForm.stok_masuk : stokForm.stok_terpakai;
    setJumlahGerak(Number(nilaiAktif) || 0);
  }

  function handleUbahJumlahGerak(nextJumlah) {
    const valid = Math.min(MAKS_ANGKA_STOK, Math.max(0, Number(nextJumlah) || 0));
    setJumlahGerak(valid);
    setStokForm((prev) => ({
      ...prev,
      stok_masuk: modeGerak === 'masuk' ? valid : prev.stok_masuk,
      stok_terpakai: modeGerak === 'terpakai' ? valid : prev.stok_terpakai,
    }));
  }

  function pindahHalaman(tabId, { bukaForm = false } = {}) {
    setBukaFormCatat(bukaForm);
    setActiveTab(tabId);
    setSidebarTerbuka(false);
    setFeedback({ type: '', message: '' });
    window.scrollTo({ top: 0 });
  }

  function bukaHalamanStok() {
    pindahHalaman('catat', { bukaForm: false });
  }

  function bukaCatatUntukBahan(bahanId, modeAwal = 'terpakai') {
    const idStr = String(bahanId ?? '');
    if (!idStr) {
      pindahHalaman('catat', { bukaForm: false });
      setFeedback({ type: 'error', message: 'Tambahkan bahan baku terlebih dahulu.' });
      return;
    }

    const tanggal = stokForm.tanggal || getTodayDateString();
    ubahModeGerak(modeAwal);
    const prefill = buildPrefillData(idStr, tanggal, stokTerkini, riwayatStok, modeAwal);
    setStokForm((prev) => ({
      ...prev,
      bahan_id: idStr,
      tanggal,
      stok_awal: prefill.stok_awal,
      stok_masuk: prefill.stok_masuk,
      stok_terpakai: prefill.stok_terpakai,
    }));
    setJumlahGerak(prefill.jumlahGerak);
    setPrefillInfo(prefill.info);
    pindahHalaman('catat', { bukaForm: true });
  }

  const numJumlahGerak = Math.max(0, Number(jumlahGerak) || 0);
  const syncedAwal = Number(stokForm.stok_awal) || 0;
  const syncedMasuk =
    modeGerak === 'masuk' ? numJumlahGerak : Number(stokForm.stok_masuk) || 0;
  const syncedTerpakai =
    modeGerak === 'terpakai' ? numJumlahGerak : Number(stokForm.stok_terpakai) || 0;
  const sisaStok = hitungSisa(syncedAwal, syncedMasuk, syncedTerpakai);
  const estimasiSisa = formatAngka(sisaStok);
  const selectedBahan = bahanList.find(
    (b) => String(b.id) === String(stokForm.bahan_id)
  );

  async function handleSimpanStokHarian(e) {
    e.preventDefault();
    if (submitting) return;

    const hariIni = getTodayDateString();
    let salah = '';
    if (!selectedBahan) salah = 'Pilih bahan baku.';
    else if (!stokForm.tanggal) salah = 'Tanggal wajib diisi.';
    else if (stokForm.tanggal < hariIni) {
      salah = 'Tanggal penambahan stok tidak boleh tanggal yang sudah berlalu.';
    } else if (String(stokForm.stok_awal).trim() === '') salah = 'Stok awal wajib diisi.';
    else if (syncedAwal < 0 || syncedMasuk < 0 || syncedTerpakai < 0) {
      salah = 'Angka stok tidak boleh negatif.';
    } else if (Math.max(syncedAwal, syncedMasuk, syncedTerpakai) > MAKS_ANGKA_STOK) {
      salah = 'Angka stok terlalu besar.';
    } else if (sisaStok < 0) salah = 'Stok terpakai melebihi stok tersedia.';

    if (salah) {
      setFeedback({ type: 'error', message: salah });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      await upsertCatatanStokHarian({
        bahan_id: Number(stokForm.bahan_id),
        tanggal: stokForm.tanggal,
        stok_awal: syncedAwal,
        stok_masuk: syncedMasuk,
        stok_terpakai: syncedTerpakai,
        sumber: stokForm.sumber || 'manual',
      });
      await muatSemuaData(stokForm.bahan_id, stokForm.tanggal);
      setFeedback({
        type: 'success',
        message: `Tersimpan: ${selectedBahan.nama} (${stokForm.tanggal}) • Sisa ${estimasiSisa} ${selectedBahan.satuan}.`,
      });
    } catch (err) {
      setFeedback({ type: 'error', message: pesanError(err, 'Gagal menyimpan catatan.') });
    } finally {
      setSubmitting(false);
    }
  }

  function validasiBahan({ nama, satuan, batas_minimum }, idSendiri = null) {
    const namaBersih = String(nama ?? '').trim();
    if (!namaBersih) return 'Nama bahan wajib diisi.';
    if ((namaBersih.match(/\p{L}/gu) || []).length < 2) return 'Nama bahan minimal 2 huruf.';
    if (namaBersih.length > 60) return 'Nama bahan maksimal 60 karakter.';
    if (!/^[\p{L}\p{M}\p{N} .,'’()/&%-]+$/u.test(namaBersih)) {
      return 'Nama bahan mengandung simbol yang tidak diizinkan.';
    }
    const ganda = bahanList.some(
      (b) =>
        b.id !== idSendiri &&
        (b.nama || '').trim().toLowerCase() === namaBersih.toLowerCase()
    );
    if (ganda) return 'Bahan dengan nama ini sudah ada.';
    const satuanBersih = String(satuan ?? '').trim();
    if (satuanBersih && !/^\p{L}{1,15}$/u.test(satuanBersih)) {
      return 'Satuan hanya boleh berisi huruf.';
    }
    const minimum = Number(batas_minimum);
    if (!Number.isFinite(minimum) || minimum < 0) return 'Minimal stok tidak boleh negatif.';
    if (minimum > MAKS_ANGKA_STOK) return 'Minimal stok terlalu besar.';
    return '';
  }

  async function handleTambahBahan(e) {
    e.preventDefault();
    if (submitting) return;
    const salah = validasiBahan(bahanForm);
    if (salah) {
      setFeedback({ type: 'error', message: salah });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      const created = await createBahanBaku({
        nama: bahanForm.nama.trim(),
        satuan: bahanForm.satuan.trim() || 'kg',
        batas_minimum: Number(bahanForm.batas_minimum) || 0,
      });
      await muatSemuaData();
      setBahanForm(BAHAN_FORM_DEFAULT);
      setFeedback({ type: 'success', message: `"${created.nama}" ditambahkan.` });
    } catch (err) {
      setFeedback({ type: 'error', message: pesanError(err, 'Gagal menambah bahan.') });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSimpanEditBahan(id, data) {
    if (submitting) return;
    const salah = validasiBahan(data, id);
    if (salah) {
      setFeedback({ type: 'error', message: salah });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      await updateBahanBaku(id, data);
      setEditingBahanId(null);
      setShowBahanPanel(false);
      setBahanForm(BAHAN_FORM_DEFAULT);
      await muatSemuaData();
      setFeedback({ type: 'success', message: `"${data.nama}" diperbarui.` });
    } catch (err) {
      setFeedback({ type: 'error', message: pesanError(err, 'Gagal memperbarui bahan.') });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleHapusBahan(id, nama) {
    if (submitting) return;
    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      await deleteBahanBaku(id);
      await muatSemuaData();
      setFeedback({ type: 'success', message: `"${nama}" dihapus.` });
    } catch (err) {
      setFeedback({ type: 'error', message: pesanError(err, 'Gagal menghapus bahan.') });
    } finally {
      setSubmitting(false);
    }
  }

  function toggleCentangBelanja(bahanId) {
    setCheckedBelanjaIds((prev) =>
      prev.includes(bahanId) ? prev.filter((id) => id !== bahanId) : [...prev, bahanId]
    );
  }

  function resetCentangBelanja() {
    setCheckedBelanjaIds([]);
  }

  function handleUnduhLaporanCsv(data = riwayatStok) {
    if (!data.length) {
      setFeedback({ type: 'error', message: 'Belum ada data untuk diunduh.' });
      return;
    }
    const headers = [
      'ID',
      'Tanggal',
      'Bahan Baku',
      'Satuan',
      'Stok Awal',
      'Stok Masuk',
      'Stok Terpakai',
      'Stok Sisa',
      'Sumber',
    ];
    const rows = data.map((r) => [
      selCsv(r.id),
      selTanggalCsv(r.tanggal),
      selCsv(r.bahan_baku?.nama || `Bahan #${r.bahan_id}`),
      selCsv(r.bahan_baku?.satuan || ''),
      selCsv(r.stok_awal ?? 0),
      selCsv(r.stok_masuk ?? 0),
      selCsv(r.stok_terpakai ?? 0),
      selCsv(r.stok_sisa ?? 0),
      selCsv(r.sumber || ''),
    ]);
    const csvContent = [headers.map(selCsv).join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob(['\uFEFF', csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `laporan-stok-gamiku-${getTodayDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#FDF8F5] text-stone-700 flex items-center justify-center p-6 text-sm font-medium">
        Memeriksa sesi...
      </div>
    );
  }

  if (!session) {
    return (
      <AuthPage
        authMode={authMode}
        setAuthMode={setAuthMode}
        authForm={authForm}
        setAuthForm={setAuthForm}
        authLoading={authLoading}
        feedback={feedback}
        setFeedback={setFeedback}
        onSubmit={handleAuthSubmit}
      />
    );
  }

  const navItems = [
    { id: 'beranda', label: 'Beranda', Icon: Home },
    { id: 'catat', label: 'Stok', Icon: ClipboardPlus },
    { id: 'belanja', label: 'Belanja', Icon: ShoppingCart },
    { id: 'riwayat', label: 'Riwayat', Icon: History },
  ];

  const namaPengguna =
    session?.user?.user_metadata?.nama_lengkap || session?.user?.email || 'Pengguna GAMIKU';

  return (
    <div className="min-h-screen w-full bg-[#FDF8F5] text-stone-800 pb-10">
      <div className="w-full">
        <header className="sticky top-0 z-20 w-full bg-linear-to-r from-[#8F1013] via-[#C82814] to-[#EA580C] text-white shadow-md">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarTerbuka((prev) => !prev)}
                aria-label={sidebarTerbuka ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                aria-expanded={sidebarTerbuka}
                aria-controls="sidebar-navigasi"
                className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition cursor-pointer"
              >
                {sidebarTerbuka ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => pindahHalaman('beranda')}
                className="flex items-center gap-2.5 text-left cursor-pointer"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-sm">
                  <img
                    src={logoGamiku}
                    alt="Logo GAMIKU"
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="text-base sm:text-lg font-extrabold tracking-wide text-white">
                  GAMIKU
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setFeedback({ type: '', message: '' });
                  muatSemuaData();
                }}
                disabled={loading || submitting}
                title="Sinkronkan data"
                aria-label="Sinkronkan data"
                className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => pindahHalaman('akun')}
                title="Pengaturan akun"
                aria-label="Pengaturan akun"
                className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 transition cursor-pointer"
              >
                <UserRound className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Sidebar Navigasi Hamburger */}
        {sidebarTerbuka && (
          <div className="fixed inset-0 z-40 flex">
            <div
              onClick={() => setSidebarTerbuka(false)}
              aria-hidden="true"
              className="fixed inset-0 bg-stone-950/50 backdrop-blur-[1px] transition-opacity"
            />

            <aside
              id="sidebar-navigasi"
              aria-label="Menu navigasi utama"
              className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col bg-white text-stone-800 shadow-2xl border-r border-stone-200/80"
            >
              <div className="flex items-center justify-between gap-3 bg-linear-to-r from-[#8F1013] via-[#C82814] to-[#EA580C] px-4 py-4 text-white">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-xs">
                    <img
                      src={logoGamiku}
                      alt="Logo GAMIKU"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold tracking-wide">GAMIKU</p>
                    <p className="truncate text-[11px] text-orange-100">{namaPengguna}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSidebarTerbuka(false)}
                  aria-label="Tutup sidebar"
                  className="rounded-xl bg-white/15 p-2 text-white hover:bg-white/25 transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Menu Halaman
                </p>

                {navItems.map(({ id, label, Icon }) => {
                  const aktif = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => pindahHalaman(id)}
                      aria-current={aktif ? 'page' : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition cursor-pointer ${
                        aktif
                          ? 'bg-red-50 text-[#C82814] border border-red-200/80 shadow-2xs'
                          : 'text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          aktif
                            ? 'bg-[#C82814] text-white'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1 text-sm font-bold leading-snug">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-stone-100 px-4 py-3 text-[11px] text-stone-400">
                Navigasi Cepat • GAMIKU
              </div>
            </aside>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 space-y-5">
          {!dataSiap && activeTab !== 'akun' ? (
            <SkeletonHalaman tab={activeTab} />
          ) : (
            <>
              {activeTab === 'beranda' && (
                <BerandaPage
                  loading={loading}
                  bahanList={bahanList}
                  stokTerkini={stokTerkini}
                  onCatatBaru={() => bukaCatatUntukBahan(bahanList[0]?.id, 'terpakai')}
                  onLihatSemua={bukaHalamanStok}
                  onPilihBahan={bukaCatatUntukBahan}
                />
              )}

              {activeTab === 'catat' && (
                <CatatStokPage
                  bukaFormAwal={bukaFormCatat}
                  bahanList={bahanList}
                  stokTerkini={stokTerkini}
                  stokForm={stokForm}
                  setStokForm={setStokForm}
                  prefillInfo={prefillInfo}
                  modeGerak={modeGerak}
                  jumlahGerak={jumlahGerak}
                  syncedAwal={syncedAwal}
                  syncedMasuk={syncedMasuk}
                  syncedTerpakai={syncedTerpakai}
                  estimasiSisa={estimasiSisa}
                  selectedBahan={selectedBahan}
                  submitting={submitting}
                  onUbahBahanAtauTanggal={handleUbahBahanAtauTanggal}
                  onGantiMode={handleGantiMode}
                  onUbahJumlahGerak={handleUbahJumlahGerak}
                  onSimpanStok={handleSimpanStokHarian}
                  showBahanPanel={showBahanPanel}
                  setShowBahanPanel={setShowBahanPanel}
                  bahanForm={bahanForm}
                  setBahanForm={setBahanForm}
                  editingBahanId={editingBahanId}
                  setEditingBahanId={setEditingBahanId}
                  onTambahBahan={handleTambahBahan}
                  onSimpanEditBahan={handleSimpanEditBahan}
                  onHapusBahan={handleHapusBahan}
                />
              )}

              {activeTab === 'belanja' && (
                <BelanjaPage
                  loading={loading}
                  daftarBelanja={daftarBelanja}
                  checkedBelanjaIds={checkedBelanjaIds}
                  onToggleCentang={toggleCentangBelanja}
                  onResetCentang={resetCentangBelanja}
                  onCatatMasuk={bukaCatatUntukBahan}
                />
              )}

              {activeTab === 'akun' && (
                <PengaturanPage
                  user={session.user}
                  onUbahNama={handleUbahNama}
                  onGantiSandi={handleGantiSandi}
                  onKeluar={handleLogout}
                  onKembaliBeranda={() => pindahHalaman('beranda')}
                />
              )}

              {activeTab === 'riwayat' && (
                <RiwayatPage
                  riwayatStok={riwayatStok}
                  stokTerkini={stokTerkini}
                  bahanList={bahanList}
                  onUnduhCsv={handleUnduhLaporanCsv}
                />
              )}
            </>
          )}
        </main>
      </div>

      <div className="pointer-events-none fixed inset-x-0 top-3 z-50 px-4">
        {feedback.message && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto mx-auto flex max-w-md items-start gap-3 p-4 rounded-2xl border text-sm shadow-lg ${
              feedback.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            )}
            <span className="flex-1 font-medium leading-relaxed">{feedback.message}</span>
            <button
              type="button"
              onClick={() => setFeedback({ type: '', message: '' })}
              aria-label="Tutup notifikasi"
              className="shrink-0 cursor-pointer rounded-lg p-1 opacity-60 transition hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const SLIDE_DURATION = 700;

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [phase, setPhase] = useState('splash');

  const handleAuthChecked = useCallback(() => setAuthReady(true), []);
  const handleSplashComplete = useCallback(() => setPhase('entering'), []);

  useEffect(() => {
    if (phase !== 'entering') return undefined;
    const timer = setTimeout(() => setPhase('done'), SLIDE_DURATION);
    return () => clearTimeout(timer);
  }, [phase]);

  let wrapperClass = '';
  if (phase === 'splash') {
    wrapperClass = 'fixed inset-0 z-50 overflow-y-auto bg-[#FDF8F5] translate-y-full';
  } else if (phase === 'entering') {
    wrapperClass =
      'fixed inset-0 z-50 overflow-y-auto bg-[#FDF8F5] translate-y-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]';
  }

  return (
    <>
      {phase !== 'done' && (
        <SplashPage ready={authReady} onComplete={handleSplashComplete} />
      )}
      <div className={wrapperClass} inert={phase === 'splash'}>
        <AppContent onAuthChecked={handleAuthChecked} />
      </div>
    </>
  );
}