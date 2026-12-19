"""
Cek cepat kunci dan model Gemini, tanpa menjalankan API GAMIKU.

    python cek_gemini.py            -> kirim satu permintaan kecil memakai GEMINI_MODEL
    python cek_gemini.py --daftar   -> tampilkan ID model yang bisa dipakai untuk generateContent

Kunci dibaca dari variabel lingkungan GEMINI_API_KEY dan tidak pernah dicetak.
"""
import os
import sys

import httpx

from rekomendasi_ai import MODEL_BAWAAN, URL_DASAR

KUNCI = os.getenv("GEMINI_API_KEY", "").strip()
MODEL = os.getenv("GEMINI_MODEL", MODEL_BAWAAN) or MODEL_BAWAAN
PETUNJUK = {
    400: "Permintaan/ID model tidak valid. Jalankan dengan --daftar lalu isi GEMINI_MODEL dengan salah satu ID.",
    403: "Kunci ditolak atau project perlu verifikasi. Cek kunci di aistudio.google.com/apikey.",
    404: "ID model tidak ditemukan. Jalankan dengan --daftar untuk melihat ID yang tersedia.",
    429: "Kuota habis atau terlalu cepat. Cek batas di aistudio.google.com/rate-limit lalu coba lagi nanti.",
}


def tampilkan_error(r: httpx.Response) -> None:
    try:
        err = r.json().get("error", {})
        print(f"GAGAL ({r.status_code}): {err.get('status', '')} - {str(err.get('message', ''))[:300]}")
    except ValueError:
        print(f"GAGAL ({r.status_code}): {r.text[:300]}")
    if r.status_code in PETUNJUK:
        print("Petunjuk:", PETUNJUK[r.status_code])


if not KUNCI:
    sys.exit("GEMINI_API_KEY belum diisi. Contoh (Linux/macOS): export GEMINI_API_KEY=kunci_kamu")

headers = {"x-goog-api-key": KUNCI}
with httpx.Client(timeout=15) as klien:
    if "--daftar" in sys.argv:
        r = klien.get(URL_DASAR, headers=headers)
        if r.status_code != 200:
            tampilkan_error(r)
            sys.exit(1)
        for m in r.json().get("models", []):
            if "generateContent" in m.get("supportedGenerationMethods", []):
                print(m["name"].removeprefix("models/"))
        print("\nPilih model yang bertanda gratis di aistudio.google.com, lalu isi GEMINI_MODEL.")
    else:
        r = klien.post(f"{URL_DASAR}/{MODEL}:generateContent", headers=headers, json={
            "contents": [{"parts": [{"text": "Balas dengan satu kalimat pendek: halo dari GAMIKU."}]}]})
        if r.status_code != 200:
            tampilkan_error(r)
            sys.exit(1)
        teks = r.json()["candidates"][0]["content"]["parts"][0].get("text", "")
        print(f"OK. Model {MODEL} menjawab: {teks.strip()}")
