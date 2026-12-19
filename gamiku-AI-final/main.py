"""
GAMIKU - API prediksi risiko stok bahan baku (FastAPI)

Menjalankan (lokal):
    uvicorn main:app --reload --port 8000
Dokumentasi interaktif (bisa dicoba langsung):
    http://localhost:8000/docs

Variabel lingkungan (opsional):
    MODEL_PATH       lokasi file model          (bawaan: model_risiko_stok.joblib di folder yang sama dengan main.py)
    GEMINI_API_KEY   kunci Google AI Studio untuk rekomendasi AI (kosong = teks standar)
    GEMINI_MODEL, GEMINI_TIMEOUT   lihat rekomendasi_ai.py
    ALLOWED_ORIGINS  daftar alamat web yang boleh memanggil API langsung dari browser,
                     dipisah koma. Tidak perlu diisi bila API hanya dipanggil oleh backend.
"""
import logging
import os
from contextlib import asynccontextmanager
from datetime import date
from typing import List, Literal, Optional

import joblib
import pandas as pd
import sklearn
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, model_validator

from preprocessing import buat_fitur_dan_target
from rekomendasi_ai import PembuatRekomendasi

logger = logging.getLogger("gamiku")
rekomendasi_ai = PembuatRekomendasi.dari_lingkungan()

MODEL_PATH = os.getenv("MODEL_PATH") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "model_risiko_stok.joblib")
MIN_RIWAYAT = 3        # model dilatih tanpa baris yang riwayatnya kurang dari 3 hari
IDEAL_RIWAYAT = 7      # fitur rata-rata 7 hari butuh 7 hari riwayat
MAKS_RIWAYAT = 60
TOLERANSI_SELISIH = 0.15   # toleransi pembulatan saat memeriksa konsistensi stok

REKOMENDASI = {
    "aman": "Stok {bahan} masih aman untuk besok.",
    "waspada": "Stok {bahan} mulai menipis, pantau dan siapkan belanja.",
    "kritis": "Stok {bahan} diperkirakan hampir habis besok, sebaiknya beli hari ini.",
}


# ---------------------------------------------------------------- skema data
class CatatanHarian(BaseModel):
    tanggal: date
    stok_masuk: float = Field(ge=0, allow_inf_nan=False, description="Stok yang masuk (belanja) pada hari itu")
    stok_terpakai: float = Field(ge=0, allow_inf_nan=False, description="Stok yang terpakai pada hari itu")
    stok_sisa: float = Field(ge=0, allow_inf_nan=False, description="Stok sisa di akhir hari")


class PermintaanPrediksi(BaseModel):
    bahan: str = Field(min_length=1, max_length=100, description="Nama bahan")
    batas_minimum: float = Field(gt=0, allow_inf_nan=False, description="Batas minimum stok bahan ini")
    riwayat: List[CatatanHarian] = Field(
        min_length=MIN_RIWAYAT,
        max_length=MAKS_RIWAYAT,
        description=f"Catatan harian terakhir, disarankan {IDEAL_RIWAYAT} hari berurutan (minimal {MIN_RIWAYAT})",
    )

    @model_validator(mode="after")
    def tanggal_tidak_boleh_sama(self):
        tanggal = [r.tanggal for r in self.riwayat]
        if len(tanggal) != len(set(tanggal)):
            raise ValueError("Tanggal pada riwayat tidak boleh ada yang sama.")
        return self

    model_config = {
        "json_schema_extra": {
            "example": {
                "bahan": "Ayam",
                "batas_minimum": 5.0,
                "riwayat": [
                    {"tanggal": "2026-11-20", "stok_masuk": 40.0, "stok_terpakai": 8.0, "stok_sisa": 30.0},
                    {"tanggal": "2026-11-21", "stok_masuk": 0.0, "stok_terpakai": 7.5, "stok_sisa": 22.5},
                    {"tanggal": "2026-11-22", "stok_masuk": 0.0, "stok_terpakai": 9.0, "stok_sisa": 13.5},
                    {"tanggal": "2026-11-23", "stok_masuk": 0.0, "stok_terpakai": 8.2, "stok_sisa": 5.3},
                    {"tanggal": "2026-11-24", "stok_masuk": 0.0, "stok_terpakai": 4.0, "stok_sisa": 1.3},
                ],
            }
        }
    }


class HasilPrediksi(BaseModel):
    bahan: str
    status: Literal["aman", "waspada", "kritis"]
    skor_risiko: float = Field(description="Skor 0-1 dari model. Bukan persentase peluang sebenarnya.")
    rekomendasi: str
    sumber_rekomendasi: Literal["ai", "template"] = Field(
        description="'ai' bila teks dibuat model generatif, 'template' bila memakai teks standar")
    catatan: Optional[List[str]] = Field(default=None, description="Peringatan tentang kualitas data riwayat")

    model_config = {
        "json_schema_extra": {
            "example": {
                "bahan": "Ayam",
                "status": "kritis",
                "skor_risiko": 0.7009,
                "rekomendasi": "Stok ayam diperkirakan tinggal sedikit besok karena pemakaian harian tinggi. Sebaiknya belanja hari ini.",
                "sumber_rekomendasi": "ai",
                "catatan": ["Riwayat hanya 5 hari (disarankan 7 hari), hasil kurang akurat."],
            }
        }
    }


# ------------------------------------------------------------------ aplikasi
@asynccontextmanager
async def siklus_hidup(app: FastAPI):
    app.state.artefak = None
    try:
        app.state.artefak = joblib.load(MODEL_PATH)
        versi_model = app.state.artefak.get("versi_sklearn")
        if versi_model != sklearn.__version__:
            logger.warning("Versi scikit-learn berbeda: model dilatih dengan %s, terpasang %s",
                           versi_model, sklearn.__version__)
    except Exception:
        logger.exception("Gagal memuat model dari %s", MODEL_PATH)
    yield


app = FastAPI(
    title="GAMIKU - API Risiko Stok",
    description="Memprediksi apakah bahan baku berisiko berada di bawah batas minimum stok besok.",
    version="1.0.0",
    lifespan=siklus_hidup,
)

def openapi_tanpa_422():
    """Dokumentasi /docs hanya menampilkan kode yang benar-benar dipakai (400, bukan 422)."""
    if app.openapi_schema:
        return app.openapi_schema
    skema = get_openapi(title=app.title, version=app.version,
                        description=app.description, routes=app.routes)
    for jalur in skema["paths"].values():
        for operasi in jalur.values():
            operasi.get("responses", {}).pop("422", None)
    for nama in ("HTTPValidationError", "ValidationError"):
        skema.get("components", {}).get("schemas", {}).pop(nama, None)
    app.openapi_schema = skema
    return skema


app.openapi = openapi_tanpa_422

alamat_diizinkan = [a.strip() for a in os.getenv("ALLOWED_ORIGINS", "").split(",") if a.strip()]
if alamat_diizinkan:
    app.add_middleware(CORSMiddleware, allow_origins=alamat_diizinkan,
                       allow_methods=["GET", "POST"], allow_headers=["*"])

PESAN_ERROR = {
    "missing": "wajib diisi",
    "greater_than": "harus lebih besar dari {gt}",
    "greater_than_equal": "tidak boleh kurang dari {ge}",
    "too_short": "jumlah data minimal {min_length}",
    "too_long": "jumlah data maksimal {max_length}",
    "string_too_short": "tidak boleh kosong",
    "string_too_long": "terlalu panjang",
    "float_parsing": "harus berupa angka",
    "float_type": "harus berupa angka",
    "string_type": "harus berupa teks",
    "date_parsing": "format tanggal harus YYYY-MM-DD",
    "date_type": "format tanggal harus YYYY-MM-DD",
    "date_from_datetime_parsing": "format tanggal harus YYYY-MM-DD",
    "list_type": "harus berupa daftar",
    "json_invalid": "format JSON tidak valid",
}


def terjemahkan_error(err: dict) -> str:
    if err["type"] == "value_error":
        return err["msg"].removeprefix("Value error, ")
    templat = PESAN_ERROR.get(err["type"])
    if templat is None:
        return err["msg"]
    try:
        return templat.format(**err.get("ctx", {}))
    except (KeyError, IndexError):
        return templat


@app.exception_handler(RequestValidationError)
async def tangani_data_tidak_valid(request: Request, exc: RequestValidationError):
    detail = [
        {"field": ".".join(str(x) for x in err["loc"] if x != "body") or "body",
         "pesan": terjemahkan_error(err)}
        for err in exc.errors()
    ]
    return JSONResponse(status_code=400,
                        content={"error": "Data yang dikirim tidak valid.", "detail": detail})




# ------------------------------------------------------------------- logika
def hitung_fitur(permintaan: PermintaanPrediksi, daftar_fitur: List[str]) -> pd.DataFrame:
    """Hitung fitur hari terakhir dari riwayat, dengan fungsi yang sama seperti saat pelatihan."""
    df = pd.DataFrame([r.model_dump() for r in permintaan.riwayat])
    df["tanggal"] = pd.to_datetime(df["tanggal"])
    df = df.sort_values("tanggal").reset_index(drop=True)
    df["bahan_id"] = 1                       # satu bahan per permintaan
    df["batas_minimum"] = permintaan.batas_minimum
    df = buat_fitur_dan_target(df)
    return df.iloc[[-1]][daftar_fitur]


def tentukan_status(skor: float, ambang_waspada: float, ambang_kritis: float) -> str:
    if skor >= ambang_kritis:
        return "kritis"
    if skor >= ambang_waspada:
        return "waspada"
    return "aman"


def periksa_konsistensi(permintaan: PermintaanPrediksi) -> Optional[str]:
    """Cek apakah stok_sisa cocok dengan sisa kemarin + masuk - terpakai (hanya untuk hari berurutan)."""
    urut = sorted(permintaan.riwayat, key=lambda r: r.tanggal)
    janggal = []
    for kemarin, hari_ini in zip(urut[:-1], urut[1:]):
        if (hari_ini.tanggal - kemarin.tanggal).days != 1:
            continue   # ada hari bolong: tidak bisa dibandingkan
        seharusnya = kemarin.stok_sisa + hari_ini.stok_masuk - hari_ini.stok_terpakai
        if abs(hari_ini.stok_sisa - seharusnya) > TOLERANSI_SELISIH:
            janggal.append((hari_ini.tanggal, hari_ini.stok_sisa, seharusnya))
    if not janggal:
        return None
    tanggal, tertulis, seharusnya = janggal[0]
    return (f"Stok sisa tidak cocok dengan (sisa kemarin + masuk - terpakai) pada {len(janggal)} hari, "
            f"mis. {tanggal.isoformat()} (tertulis {tertulis:g}, seharusnya sekitar {seharusnya:.1f}). "
            f"Periksa pencatatan stok.")


def buat_catatan(permintaan: PermintaanPrediksi) -> Optional[List[str]]:
    catatan = []
    n = len(permintaan.riwayat)
    if n < IDEAL_RIWAYAT:
        catatan.append(f"Riwayat hanya {n} hari (disarankan {IDEAL_RIWAYAT} hari), hasil kurang akurat.")
    tanggal = sorted(r.tanggal for r in permintaan.riwayat)
    if any((b - a).days != 1 for a, b in zip(tanggal[:-1], tanggal[1:])):
        catatan.append("Ada hari yang tidak tercatat pada riwayat, hasil bisa kurang akurat.")
    konsistensi = periksa_konsistensi(permintaan)
    if konsistensi:
        catatan.append(konsistensi)
    return catatan or None


# ------------------------------------------------------------------ endpoint
@app.get("/", include_in_schema=False)
def beranda():
    return {"layanan": "GAMIKU API Risiko Stok", "dokumentasi": "/docs", "kesehatan": "/health"}


@app.get("/health", summary="Cek apakah layanan dan model siap")
def kesehatan(request: Request):
    artefak = request.app.state.artefak
    return {
        "status": "ok" if artefak is not None else "model belum dimuat",
        "model": artefak["nama_model"] if artefak else None,
        "versi_sklearn_terpasang": sklearn.__version__,
        "versi_sklearn_model": artefak["versi_sklearn"] if artefak else None,
        "rekomendasi_ai": {
            "aktif": rekomendasi_ai.aktif,
            "model": rekomendasi_ai.model if rekomendasi_ai.aktif else None,
        },
    }


@app.post(
    "/prediksi",
    response_model=HasilPrediksi,
    summary="Prediksi risiko stok bahan untuk besok",
    responses={
        400: {
            "description": "Data yang dikirim tidak valid",
            "content": {"application/json": {"example": {
                "error": "Data yang dikirim tidak valid.",
                "detail": [{"field": "riwayat.0.stok_terpakai", "pesan": "harus berupa angka"}],
            }}},
        },
        503: {
            "description": "Model belum siap dipakai",
            "content": {"application/json": {"example": {
                "error": "Model belum siap. Coba lagi beberapa saat lagi."}}},
        },
    },
)
def prediksi(permintaan: PermintaanPrediksi, request: Request):
    artefak = request.app.state.artefak
    if artefak is None:
        return JSONResponse(status_code=503,
                            content={"error": "Model belum siap. Coba lagi beberapa saat lagi."})

    fitur = hitung_fitur(permintaan, artefak["fitur"])
    skor = float(artefak["model"].predict_proba(fitur)[0, 1])
    status = tentukan_status(skor, artefak["ambang_waspada"], artefak["ambang_kritis"])

    catatan = buat_catatan(permintaan) or []

    # Teks dari model generatif hanya untuk status waspada/kritis; bila gagal, pakai teks standar
    teks_ai = None
    if status != "aman" and rekomendasi_ai.aktif:
        terakhir = max(permintaan.riwayat, key=lambda r: r.tanggal)
        teks_ai = rekomendasi_ai.buat(
            bahan=permintaan.bahan,
            status=status,
            stok_sisa=terakhir.stok_sisa,
            rata_pakai=float(fitur.iloc[0]["rata_pakai_7h"]),
            perkiraan=float(fitur.iloc[0]["perkiraan_sisa_besok"]),
            batas_minimum=permintaan.batas_minimum,
        )
        if teks_ai is None:
            catatan.append("Rekomendasi memakai teks standar karena layanan AI sedang tidak tersedia.")

    return HasilPrediksi(
        bahan=permintaan.bahan,
        status=status,
        skor_risiko=round(skor, 4),
        rekomendasi=teks_ai or REKOMENDASI[status].format(bahan=permintaan.bahan),
        sumber_rekomendasi="ai" if teks_ai else "template",
        catatan=catatan or None,
    )
