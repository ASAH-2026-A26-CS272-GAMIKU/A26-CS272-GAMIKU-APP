import json
from pathlib import Path
from typing import Any


def normalize_text(text: str, mode: str = "title") -> str:
    """Merapikan spasi berlebih dan menyeragamkan kapitalisasi teks."""
    cleaned = " ".join(str(text or "").strip().split())
    if mode == "lower":
        return cleaned.lower()
    return cleaned.title()


def to_non_negative_float(value: Any, default: float = 0.0) -> float:
    """Mengubah nilai menjadi float aman (>= 0)."""
    try:
        num = float(value)
        return max(0.0, round(num, 3))
    except (TypeError, ValueError):
        return default


def classify_stock_status(sisa_stok: float, batas_minimum: float) -> str:
    """Menentukan label status stok berdasarkan sisa dan batas minimum."""
    if sisa_stok <= 0:
        return "HABIS"
    if sisa_stok <= batas_minimum:
        return "MENIPIS"
    return "AMAN"


def preprocess_item(item: dict[str, Any]) -> dict[str, Any]:
    """Memproses satu item bahan baku Gamiku."""
    nama = normalize_text(item.get("nama", "Tanpa Nama"), mode="title")
    satuan = normalize_text(item.get("satuan", "unit"), mode="lower") or "unit"

    stok_awal = to_non_negative_float(item.get("stok_awal", 0))
    stok_masuk = to_non_negative_float(item.get("stok_masuk", 0))
    stok_terpakai = to_non_negative_float(item.get("stok_terpakai", 0))
    batas_minimum = to_non_negative_float(item.get("batas_minimum", 0))

    raw_sisa = item.get("sisa_stok")
    if raw_sisa is None:
        sisa_stok = max(0.0, round(stok_awal + stok_masuk - stok_terpakai, 3))
    else:
        sisa_stok = to_non_negative_float(raw_sisa)

    selisih_vs_minimum = round(sisa_stok - batas_minimum, 3)
    status = classify_stock_status(sisa_stok, batas_minimum)

    return {
        "nama": nama,
        "satuan": satuan,
        "stok_awal": stok_awal,
        "stok_masuk": stok_masuk,
        "stok_terpakai": stok_terpakai,
        "sisa_stok": sisa_stok,
        "batas_minimum": batas_minimum,
        "selisih_vs_minimum": selisih_vs_minimum,
        "status": status,
    }


def preprocess_stok_list(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Memproses daftar bahan baku."""
    return [preprocess_item(item) for item in items]


def load_sample_stok(filepath: str | Path | None = None) -> list[dict[str, Any]]:
    """Memuat data sampel JSON dari folder gamiku-ai-service/data/."""
    if filepath is None:
        filepath = Path(__file__).resolve().parent.parent / "data" / "sample_stok.json"
    with open(filepath, "r", encoding="utf-8") as f:
        return json.load(f)


if __name__ == "__main__":
    raw_data = load_sample_stok()
    processed_data = preprocess_stok_list(raw_data)
    print(json.dumps(processed_data, indent=2, ensure_ascii=False))