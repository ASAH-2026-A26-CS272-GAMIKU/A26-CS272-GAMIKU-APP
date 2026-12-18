import os
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.preprocessing import preprocess_stok_list

# Muat variabel lingkungan dari gamiku-ai-service/.env
load_dotenv()

DEFAULT_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
DEFAULT_TEMPERATURE = float(os.getenv("GEMINI_TEMPERATURE", "0.2"))

app = FastAPI(
    title="Gamiku Gen AI Stok Service",
    description="REST API layanan Gen AI untuk analisis stok, rekomendasi restock, dan asisten inventaris UMKM Gamiku.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Batasi ke origin frontend produksi saat deploy penuh
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ItemStokInput(BaseModel):
    nama: str = Field(..., min_length=1, description="Nama bahan baku")
    satuan: str = Field(default="kg", description="Satuan bahan baku")
    stok_awal: float = Field(default=0.0, ge=0)
    stok_masuk: float = Field(default=0.0, ge=0)
    stok_terpakai: float = Field(default=0.0, ge=0)
    sisa_stok: Optional[float] = Field(default=None, ge=0)
    batas_minimum: float = Field(default=0.0, ge=0)


class StokInsightRequest(BaseModel):
    items: list[ItemStokInput] = Field(..., min_length=1, description="Daftar bahan baku")
    catatan_tambahan: Optional[str] = Field(default="", description="Catatan operasional gerai")


class AsistenStokRequest(BaseModel):
    pertanyaan: str = Field(..., min_length=2, max_length=1000, description="Pertanyaan seputar stok & operasional Gamiku")
    items: list[ItemStokInput] = Field(default_factory=list, description="Konteks data stok terkini (opsional)")


def get_genai_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        raise HTTPException(
            status_code=503,
            detail="Layanan AI belum siap: GEMINI_API_KEY belum diatur di berkas .env.",
        )
    return genai.Client(api_key=api_key)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "gamiku-gen-ai",
        "model": DEFAULT_MODEL,
    }


@app.post("/api/v1/ai/stok-insight")
def stok_insight(payload: StokInsightRequest) -> dict:
    raw_items = [item.model_dump() for item in payload.items]
    processed_items = preprocess_stok_list(raw_items)
    client = get_genai_client()

    system_instruction = (
        "Anda adalah asisten operasional inventaris untuk UMKM kuliner Gamiku di Big Mall Samarinda "
        "(menu utama gami, tempong, geprek, dan cemilan). Jawab dalam bahasa Indonesia yang ringkas, "
        "jelas, dan praktis untuk pemilik/staf gerai. Jangan mengarang angka di luar data yang diberikan."
    )

    prompt = (
        f"Data stok bahan baku (sudah dipreproses): {processed_items}\n"
        f"Catatan tambahan: {payload.catatan_tambahan or '-'}\n\n"
        "Susun hasil dengan format jelas:\n"
        "1. Ringkasan Status Stok (kelompokkan HABIS, MENIPIS, AMAN)\n"
        "2. Prioritas Belanja / Restock Hari Ini\n"
        "3. Saran Tindakan Cepat untuk Staf Gerai"
    )

    try:
        response = client.models.generate_content(
            model=DEFAULT_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=DEFAULT_TEMPERATURE,
                max_output_tokens=700,
            ),
        )
        teks_hasil = (response.text or "").strip()
        if not teks_hasil:
            raise HTTPException(
                status_code=502,
                detail="Model AI tidak mengembalikan teks respons. Silakan coba lagi.",
            )

        return {
            "status": "success",
            "model": DEFAULT_MODEL,
            "jumlah_item": len(processed_items),
            "preprocessed_items": processed_items,
            "insight": teks_hasil,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Gagal memproses insight stok dari layanan AI (periksa koneksi atau kuota API): {exc}",
        ) from exc


@app.post("/api/v1/ai/asisten-stok")
def asisten_stok(payload: AsistenStokRequest) -> dict:
    processed_items = preprocess_stok_list([item.model_dump() for item in payload.items]) if payload.items else []
    client = get_genai_client()

    system_instruction = (
        "Anda adalah asisten stok UMKM Gamiku. Jawab hanya hal yang berkaitan dengan stok bahan baku, "
        "prioritas restock, dan pencatatan inventaris harian gerai Gamiku. "
        "Jika pertanyaan di luar konteks stok dan operasional inventaris Gamiku, tolak dengan sopan "
        "dan arahkan kembali ke topik pengelolaan stok."
    )

    prompt = (
        f"Konteks stok saat ini: {processed_items if processed_items else 'Tidak ada data stok dilampirkan'}\n"
        f"Pertanyaan pengguna: {payload.pertanyaan.strip()}"
    )

    try:
        response = client.models.generate_content(
            model=DEFAULT_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                temperature=DEFAULT_TEMPERATURE,
                max_output_tokens=600,
            ),
        )
        jawaban = (response.text or "").strip()
        if not jawaban:
            raise HTTPException(
                status_code=502,
                detail="Model AI tidak mengembalikan jawaban. Silakan coba lagi.",
            )

        return {
            "status": "success",
            "model": DEFAULT_MODEL,
            "jawaban": jawaban,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Layanan asisten stok sedang mengalami kendala (kuota/latensi/koneksi): {exc}",
        ) from exc