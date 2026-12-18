const DEFAULT_AI_SERVICE_URL = 'http://127.0.0.1:8000';
const DEFAULT_TIMEOUT_MS = 25000;

export function getAiServiceUrl() {
  const rawUrl = import.meta.env?.VITE_AI_SERVICE_URL;
  const cleaned = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  return (cleaned || DEFAULT_AI_SERVICE_URL).replace(/\/+$/, '');
}

function normalizeStokItem(item = {}) {
  const toNonNegativeNumber = (val, fallback = 0) => {
    if (val === null || val === undefined || val === '') return fallback;
    const num = Number(val);
    return Number.isFinite(num) && num >= 0 ? num : fallback;
  };

  return {
    nama: String(item.nama ?? item.name ?? '').trim(),
    satuan: String(item.satuan ?? item.unit ?? 'kg').trim() || 'kg',
    stok_awal: toNonNegativeNumber(item.stok_awal ?? item.stokAwal, 0),
    stok_masuk: toNonNegativeNumber(item.stok_masuk ?? item.stokMasuk, 0),
    stok_terpakai: toNonNegativeNumber(item.stok_terpakai ?? item.stokTerpakai, 0),
    sisa_stok:
      item.sisa_stok !== undefined || item.sisaStok !== undefined
        ? item.sisa_stok === null || item.sisa_stok === ''
          ? null
          : toNonNegativeNumber(item.sisa_stok ?? item.sisaStok, 0)
        : null,
    batas_minimum: toNonNegativeNumber(
      item.batas_minimum ?? item.batasMinimum ?? item.min_stok,
      0
    ),
  };
}

async function postJson(endpointPath, body, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const baseUrl = getAiServiceUrl();
  const url = `${baseUrl}${endpointPath}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    let data = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = text ? { detail: text } : null;
    }

    if (!response.ok) {
      const detailMessage =
        data?.detail ||
        data?.message ||
        `Layanan AI mengembalikan status ${response.status}.`;
      const error = new Error(detailMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutError = new Error(
        'Permintaan ke layanan AI melewati batas waktu (timeout). Silakan coba lagi.'
      );
      timeoutError.code = 'TIMEOUT';
      throw timeoutError;
    }

    if (err instanceof TypeError) {
      const networkError = new Error(
        `Tidak dapat terhubung ke layanan AI (${baseUrl}). Pastikan server FastAPI sedang berjalan.`
      );
      networkError.code = 'NETWORK_ERROR';
      throw networkError;
    }

    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkAiHealth(timeoutMs = 8000) {
  const baseUrl = getAiServiceUrl();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Health check gagal dengan status ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchStokInsight({ items = [], catatanTambahan = '' }) {
  const normalizedItems = (Array.isArray(items) ? items : [])
    .map(normalizeStokItem)
    .filter((item) => item.nama.length > 0);

  if (normalizedItems.length === 0) {
    throw new Error('Daftar bahan baku kosong. Tambahkan minimal satu item stok.');
  }

  return postJson('/api/v1/ai/stok-insight', {
    items: normalizedItems,
    catatan_tambahan: catatanTambahan ? String(catatanTambahan).trim() : '',
  });
}

export async function askAsistenStok({ pertanyaan, items = [] }) {
  const cleanQuestion = typeof pertanyaan === 'string' ? pertanyaan.trim() : '';
  if (cleanQuestion.length < 2) {
    throw new Error('Pertanyaan terlalu singkat. Masukkan pertanyaan seputar stok Gamiku.');
  }

  const normalizedItems = (Array.isArray(items) ? items : [])
    .map(normalizeStokItem)
    .filter((item) => item.nama.length > 0);

  return postJson('/api/v1/ai/asisten-stok', {
    pertanyaan: cleanQuestion,
    items: normalizedItems,
  });
}