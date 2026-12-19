"""
Uji otomatis API GAMIKU.

Menjalankan (dari folder yang sama dengan main.py):
    pip install pytest httpx
    pytest -q

Uji konsistensi dengan notebook membutuhkan bahan_baku.csv, catatan_stok_harian.csv, dan test.csv
di folder yang sama; bila tidak ada, uji itu dilewati.
"""
import os
import random
from datetime import date, timedelta

import joblib
import pandas as pd
import pytest
from fastapi.testclient import TestClient

import main


@pytest.fixture(scope="module")
def client():
    with TestClient(main.app) as c:
        yield c


def buat_riwayat(n=7, pakai=8.0, sisa_akhir=30.0, mulai=date(2026, 11, 10)):
    """Riwayat sintetis: pemakaian tetap per hari, stok masuk 40 pada hari pertama."""
    hasil, sisa = [], sisa_akhir + pakai * (n - 1)
    for i in range(n):
        hasil.append({
            "tanggal": (mulai + timedelta(days=i)).isoformat(),
            "stok_masuk": 40.0 if i == 0 else 0.0,
            "stok_terpakai": pakai,
            "stok_sisa": round(sisa, 1),
        })
        sisa -= pakai
    return hasil


def kirim(client, riwayat, bahan="Ayam", batas=5.0):
    return client.post("/prediksi", json={"bahan": bahan, "batas_minimum": batas, "riwayat": riwayat})


# ---------------------------------------------------------------- kesehatan
def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


# -------------------------------------------------------- prediksi berhasil
@pytest.mark.parametrize("sisa_akhir, status_diharapkan", [
    (30.0, "aman"),
    (15.0, "waspada"),
    (8.0, "kritis"),
])
def test_status_sesuai_kondisi_stok(client, sisa_akhir, status_diharapkan):
    r = kirim(client, buat_riwayat(sisa_akhir=sisa_akhir))
    assert r.status_code == 200
    isi = r.json()
    assert isi["status"] == status_diharapkan
    assert 0.0 <= isi["skor_risiko"] <= 1.0
    assert "Ayam" in isi["rekomendasi"]
    assert isi["catatan"] is None


def test_urutan_riwayat_tidak_memengaruhi_hasil(client):
    riwayat = buat_riwayat(sisa_akhir=12.0)
    acak = riwayat[:]
    random.Random(1).shuffle(acak)
    assert kirim(client, riwayat).json()["skor_risiko"] == kirim(client, acak).json()["skor_risiko"]


def test_catatan_jika_riwayat_kurang_dari_7_hari(client):
    r = kirim(client, buat_riwayat(n=5))
    assert r.status_code == 200
    assert any("disarankan 7 hari" in c for c in r.json()["catatan"])


def test_catatan_jika_ada_hari_bolong(client):
    riwayat = buat_riwayat(n=7)
    del riwayat[3]
    r = kirim(client, riwayat)
    assert r.status_code == 200
    assert any("tidak tercatat" in c for c in r.json()["catatan"])


# ------------------------------------------------------------ data tidak valid
def test_riwayat_kurang_dari_3_hari_ditolak(client):
    r = kirim(client, buat_riwayat(n=2))
    assert r.status_code == 400
    assert r.json()["error"] == "Data yang dikirim tidak valid."


def test_riwayat_kosong_ditolak(client):
    assert kirim(client, []).status_code == 400


def test_stok_negatif_ditolak(client):
    riwayat = buat_riwayat()
    riwayat[-1]["stok_sisa"] = -1
    assert kirim(client, riwayat).status_code == 400


def test_batas_minimum_nol_ditolak(client):
    assert kirim(client, buat_riwayat(), batas=0).status_code == 400


def test_tanggal_kembar_ditolak(client):
    riwayat = buat_riwayat()
    riwayat[1]["tanggal"] = riwayat[0]["tanggal"]
    r = kirim(client, riwayat)
    assert r.status_code == 400
    assert "tidak boleh ada yang sama" in str(r.json())


def test_teks_pada_kolom_angka_ditolak(client):
    riwayat = buat_riwayat()
    riwayat[0]["stok_terpakai"] = "banyak"
    r = kirim(client, riwayat)
    assert r.status_code == 400
    assert "harus berupa angka" in str(r.json())


def test_nilai_tak_terhingga_ditolak(client):
    import json
    riwayat = buat_riwayat()
    riwayat[-1]["stok_sisa"] = float("inf")
    r = client.post("/prediksi", content=json.dumps({"bahan": "Ayam", "batas_minimum": 5, "riwayat": riwayat}),
                    headers={"content-type": "application/json"})
    assert r.status_code == 400


def test_catatan_jika_stok_sisa_tidak_konsisten(client):
    riwayat = buat_riwayat()
    riwayat[3]["stok_sisa"] += 10          # naik 10 tanpa stok masuk
    r = kirim(client, riwayat)
    assert r.status_code == 200
    assert any("tidak cocok" in c for c in r.json()["catatan"])


def test_data_konsisten_tidak_ada_catatan_konsistensi(client):
    r = kirim(client, buat_riwayat())
    assert r.json()["catatan"] is None


def test_dokumentasi_tidak_menampilkan_422(client):
    skema = client.get("/openapi.json").json()
    respons = skema["paths"]["/prediksi"]["post"]["responses"]
    assert "422" not in respons
    assert "400" in respons and "503" in respons
    assert "HTTPValidationError" not in skema["components"]["schemas"]
    contoh = skema["components"]["schemas"]["HasilPrediksi"]["example"]
    assert contoh["status"] == "kritis"


def test_field_wajib_hilang_ditolak(client):
    r = client.post("/prediksi", json={"bahan": "Ayam", "riwayat": buat_riwayat()})
    assert r.status_code == 400
    assert "batas_minimum" in str(r.json())


# ---------------------------------------------------------------- model belum siap
def test_model_belum_dimuat_mengembalikan_503(client):
    tersimpan = main.app.state.artefak
    main.app.state.artefak = None
    try:
        r = kirim(client, buat_riwayat())
        assert r.status_code == 503
        assert "error" in r.json()
    finally:
        main.app.state.artefak = tersimpan


# ------------------------------------------------- konsisten dengan notebook
BERKAS = ("bahan_baku.csv", "catatan_stok_harian.csv", "test.csv", main.MODEL_PATH)


@pytest.mark.skipif(not all(os.path.exists(b) for b in BERKAS), reason="berkas data/model tidak ada")
def test_skor_api_sama_dengan_skor_model_pada_data_test(client):
    """Untuk setiap baris data test, API (riwayat 7 hari) harus memberi skor sama dengan notebook."""
    bahan = pd.read_csv("bahan_baku.csv")
    stok = pd.read_csv("catatan_stok_harian.csv", parse_dates=["tanggal"])
    test = pd.read_csv("test.csv", parse_dates=["tanggal"])
    artefak = joblib.load(main.MODEL_PATH)

    selisih_terbesar = 0.0
    for _, baris in test.iterrows():
        bid = int(baris["bahan_id"])
        data = stok[(stok.bahan_id == bid) & (stok.tanggal <= baris["tanggal"])].tail(7)
        riwayat = [
            {"tanggal": t.date().isoformat(), "stok_masuk": m, "stok_terpakai": p, "stok_sisa": s}
            for t, m, p, s in zip(data.tanggal, data.stok_masuk, data.stok_terpakai, data.stok_sisa)
        ]
        r = kirim(client, riwayat, bahan=bahan.loc[bid - 1, "nama"],
                  batas=float(bahan.loc[bid - 1, "batas_minimum"]))
        assert r.status_code == 200
        assert not any("tidak cocok" in c for c in (r.json()["catatan"] or [])), "catatan konsistensi palsu pada data asli"
        harapan = artefak["model"].predict_proba(baris[artefak["fitur"]].to_frame().T.astype(float))[0, 1]
        selisih_terbesar = max(selisih_terbesar, abs(r.json()["skor_risiko"] - harapan))
    assert selisih_terbesar < 1e-3
