"""
GAMIKU - Preprocessing

Mengubah catatan stok harian menjadi tabel fitur + target untuk model klasifikasi
"apakah bahan berisiko di bawah batas minimum besok?".

Cara pakai:
    python preprocessing.py
Hasil: train.csv dan test.csv di folder yang sama.

Fungsi-fungsi di file ini juga dapat dipakai ulang oleh API:
    from preprocessing import buat_fitur_dan_target, FITUR
"""
import numpy as np
import pandas as pd

BAHAN_CSV = "bahan_baku.csv"
STOK_CSV = "catatan_stok_harian.csv"
HARI_TEST = 20  # 20 hari terakhir dipakai sebagai data uji

# Fitur yang dipakai model (bahan_id sengaja tidak dipakai: hanya label, bukan urutan)
FITUR = [
    "stok_sisa", "stok_masuk", "stok_terpakai", "batas_minimum",
    "rata_pakai_3h", "rata_pakai_7h", "rasio_stok_min",
    "perkiraan_sisa_besok", "selisih_ke_min",
    "besok_akhir_pekan", "hari_sejak_masuk",
]


def muat_data():
    bahan = pd.read_csv(BAHAN_CSV)
    # bahan_id 1..7 mengikuti urutan baris bahan_baku.csv (dikonfirmasi tim Data Science)
    bahan["bahan_id"] = range(1, len(bahan) + 1)
    stok = pd.read_csv(STOK_CSV, parse_dates=["tanggal"])
    df = stok.merge(bahan, on="bahan_id", how="left")
    return df.sort_values(["bahan_id", "tanggal"]).reset_index(drop=True)


def hari_sejak_masuk(stok_masuk):
    """Jumlah hari sejak stok terakhir masuk (0 pada hari stok masuk)."""
    hasil, hitung = [], 0
    for ada_masuk in (stok_masuk > 0):
        hitung = 0 if ada_masuk else hitung + 1
        hasil.append(hitung)
    return pd.Series(hasil, index=stok_masuk.index)


def buat_fitur_dan_target(df):
    df = df.copy()
    g = df.groupby("bahan_id")

    # TARGET: stok sisa BESOK di bawah batas minimum? (1 = berisiko)
    df["sisa_besok"] = g["stok_sisa"].shift(-1)
    df["berisiko"] = (df["sisa_besok"] < df["batas_minimum"]).astype(float)
    df.loc[df["sisa_besok"].isna(), "berisiko"] = np.nan  # hari terakhir: tidak ada besok

    # FITUR: hanya memakai informasi sampai HARI INI (tanpa mengintip besok)
    df["rata_pakai_3h"] = g["stok_terpakai"].transform(lambda x: x.rolling(3, min_periods=1).mean())
    df["rata_pakai_7h"] = g["stok_terpakai"].transform(lambda x: x.rolling(7, min_periods=3).mean())
    df["rasio_stok_min"] = df["stok_sisa"] / df["batas_minimum"]
    df["perkiraan_sisa_besok"] = df["stok_sisa"] - df["rata_pakai_7h"]
    df["selisih_ke_min"] = df["perkiraan_sisa_besok"] - df["batas_minimum"]

    # Akhir pekan untuk BESOK (boleh, karena kalender sudah diketahui hari ini)
    besok = df["tanggal"] + pd.Timedelta(days=1)
    df["besok_akhir_pekan"] = (besok.dt.dayofweek >= 5).astype(int)

    df["hari_sejak_masuk"] = g["stok_masuk"].transform(hari_sejak_masuk)
    return df


def split_berdasarkan_waktu(df):
    """Split berurutan waktu (bukan acak) agar tidak terjadi kebocoran data."""
    df = df.dropna(subset=["berisiko"] + FITUR).copy()  # buang baris tanpa target / fitur lengkap
    batas = df["tanggal"].max() - pd.Timedelta(days=HARI_TEST)
    return df[df["tanggal"] <= batas], df[df["tanggal"] > batas]


if __name__ == "__main__":
    df_fitur = buat_fitur_dan_target(muat_data())
    train, test = split_berdasarkan_waktu(df_fitur)

    for nama, d in [("train", train), ("test", test)]:
        print(f"{nama}: {len(d)} baris | {d.tanggal.min().date()} s/d {d.tanggal.max().date()}"
              f" | berisiko = {int(d.berisiko.sum())} ({d.berisiko.mean():.1%})")

    kolom_simpan = ["tanggal", "bahan_id"] + FITUR + ["berisiko"]
    train[kolom_simpan].to_csv("train.csv", index=False)
    test[kolom_simpan].to_csv("test.csv", index=False)
    print("Tersimpan: train.csv, test.csv")
