import os
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types
from preprocessing import load_sample_stok, preprocess_stok_list

# Muat variabel lingkungan dari gamiku-ai-service/.env
load_dotenv()

DEFAULT_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

CONFIGS = [
    {
        "label": f"Konfigurasi A ({DEFAULT_MODEL}, temp=0.2)",
        "model": DEFAULT_MODEL,
        "temperature": 0.2,
    },
    {
        "label": f"Konfigurasi B ({DEFAULT_MODEL}, temp=0.7)",
        "model": DEFAULT_MODEL,
        "temperature": 0.7,
    },
]


def run_benchmark() -> None:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_gemini_api_key_here":
        raise ValueError(
            "GEMINI_API_KEY belum diatur di file gamiku-ai-service/.env"
        )

    client = genai.Client(api_key=api_key)

    raw_data = load_sample_stok()
    processed_data = preprocess_stok_list(raw_data)

    # Bahan yang wajib terdeteksi oleh model
    critical_items = [
        item["nama"].lower()
        for item in processed_data
        if item["status"] in ("HABIS", "MENIPIS")
    ]

    prompt = (
        "Anda adalah asisten stok UMKM Gamiku di Big Mall Samarinda. "
        "Berdasarkan data stok bahan baku yang sudah dipreproses berikut, "
        "buatkan ringkasan singkat status stok (HABIS, MENIPIS, AMAN) "
        "dan prioritas restock hari ini:\n\n"
        f"{processed_data}"
    )

    print("=== HASIL BENCHMARK KONFIGURASI GEN AI (GAMIKU) ===", flush=True)
    print(f"Total item data uji : {len(processed_data)}", flush=True)
    print(f"Item kritis wajib   : {critical_items}\n", flush=True)

    print(
        "| Konfigurasi | Akurasi Item Kritis (%) | Latensi (detik) | Panjang Output (karakter) |",
        flush=True,
    )
    print("| :--- | :---: | :---: | :---: |", flush=True)

    for cfg in CONFIGS:
        start = time.perf_counter()
        response = client.models.generate_content(
            model=cfg["model"],
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=cfg["temperature"],
                max_output_tokens=600,
            ),
        )
        latency = time.perf_counter() - start
        output_text = (response.text or "").lower()

        detected = sum(1 for name in critical_items if name in output_text)
        accuracy = (detected / len(critical_items)) * 100 if critical_items else 100.0

        print(
            f"| {cfg['label']} | {accuracy:.1f}% ({detected}/{len(critical_items)}) | "
            f"{latency:.2f}s | {len(output_text)} |",
            flush=True,
        )


if __name__ == "__main__":
    run_benchmark()