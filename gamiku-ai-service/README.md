# GAMIKU – Generative AI & Machine Learning

Dokumentasi lengkap bagian **AI (Machine Learning & Generative AI)** untuk proyek capstone **GAMIKU**, mencakup dua layanan yang saling melengkapi:

1. **API Prediksi Risiko Stok :** model klasifikasi **Logistic Regression** untuk memprediksi risiko stok bahan baku besok (`aman` / `waspada` / `kritis`) beserta rekomendasi belanja dari **Gemini (`gemini-3.1-flash-lite`)**. Sudah di-deploy online di Vercel: **`https://gamikuapp-a26cs272.vercel.app/docs`**.
2. **Gen AI Stok Service (`gamiku-ai-service/` di `gamiku-app-capstone`):** layanan **FastAPI + Gemini (`gemini-3.5-flash-lite`)** yang terhubung langsung ke antarmuka web `gamiku-app` untuk menghasilkan **ringkasan & prioritas restock harian** serta **asisten tanya jawab inventaris**.

> **Status 19 Des 2026:** Model klasifikasi, kedua layanan Gen AI, dan deployment Vercel untuk API Prediksi Risiko Stok sudah selesai dan teruji. Seluruh angka evaluasi pada Bagian 3–4 berasal dari `Capstone_Project_revisi.ipynb` (scikit-learn `1.6.1`, pandas `2.2.3`, numpy `2.4.6`).

---

## 1. Permasalahan yang Diselesaikan

Pemilik dan staf UMKM kuliner (rumah makan/warung) umumnya mengelola bahan baku seperti ayam, ikan, cabai, dan bumbu secara manual, sehingga sering baru sadar stok hampir habis saat bahan sudah kosong. Akibatnya, belanja terlambat, menu tidak bisa dijual, dan pendapatan hilang.

Solusi AI pada proyek ini menjawab dua kebutuhan sekaligus:
1. **Prediksi dini (`POST /prediksi`):** memprediksi apakah suatu bahan berisiko berada di bawah batas minimum stok **pada hari berikutnya** berdasarkan riwayat stok harian, lalu menerjemahkan hasilnya menjadi saran belanja sederhana.
2. **Ringkasan & tanya jawab stok (`gamiku-ai-service`):** merangkum kondisi seluruh stok hari ini (`HABIS`, `MENIPIS`, `AMAN`), menyusun prioritas belanja, dan menjawab pertanyaan staf gerai seputar inventaris harian.

**Pengguna:** pemilik dan staf usaha kuliner **GAMIKU**.  
**Jenis tugas model:** klasifikasi biner (`aman` vs `berisiko`) dengan tiga tingkat status peringatan (`aman`, `waspada`, `kritis`), ditambah layanan generatif (summarization & Q&A terbatas konteks).

---

## 2. Data dan Sumber

| Item | Keterangan | Sumber |
|---|---|---|
| `bahan_baku.csv` | 7 bahan baku, satuan, dan batas minimum stok | Disediakan tim Data Science (data **dummy**) |
| `catatan_stok_harian.csv` | 630 baris catatan stok harian (7 bahan × 90 hari, 29 Agu – 26 Nov 2026) | Disediakan tim Data Science (data **dummy**) |
| `gamiku-ai-service/data/sample_stok.json` | 6 bahan baku sampel uji untuk layanan insight & benchmark Gen AI | Data sampel internal proyek Gamiku (**dummy**) |
| `scikit-learn 1.6.1` | Model ML, pipeline, dan metrik | https://scikit-learn.org |
| `pandas 2.2.3` | Pengolahan data | https://pandas.pydata.org |
| `numpy 2.4.6` | Perhitungan numerik | https://numpy.org |
| `joblib 1.6.0` | Penyimpanan model (`.joblib`) | https://joblib.readthedocs.io |
| `FastAPI` | Kerangka REST API & dokumentasi Swagger `/docs` (`0.168.1` di API prediksi; `>=0.115.0` di `gamiku-ai-service`) | https://fastapi.tiangolo.com |
| `uvicorn` | Server ASGI lokal (`0.57.0` di `requirements-api.txt`; `>=0.30.0` di `gamiku-ai-service`) | https://www.uvicorn.org |
| `pydantic` | Validasi data request/response (`2.14.4` di API prediksi; `>=2.9.0` di `gamiku-ai-service`) | https://docs.pydantic.dev |
| `httpx 0.29.0` | Memanggil Gemini REST API dari `rekomendasi_ai.py` | https://www.python-httpx.org |
| `google-genai >=1.0.0` | SDK resmi Google Gemini pada `gamiku-ai-service` | https://pypi.org/project/google-genai/ |
| `python-dotenv >=1.0.1` | Memuat variabel lingkungan `.env` pada `gamiku-ai-service` | https://pypi.org/project/python-dotenv/ |
| `pytest` | Uji otomatis (`test_api.py`, `test_rekomendasi.py`) | https://docs.pytest.org |
| Gemini API (tier gratis) | `gemini-3.1-flash-lite` (rekomendasi API prediksi) & `gemini-3.5-flash-lite` (`gamiku-ai-service`) | https://ai.google.dev/gemini-api/docs |

**Catatan `bahan_id`:** `bahan_baku.csv` tidak memiliki kolom id. `bahan_id` 1–7 pada catatan stok mengikuti urutan baris `bahan_baku.csv` (dikonfirmasi tim Data Science).

**Keterbatasan data:** seluruh dataset berlabel **dummy** (bukan catatan usaha nyata), sehingga hasil model belum tentu sama pada data UMKM asli. Selain itu, keputusan belanja (`stok_masuk`) hari berikutnya tidak dapat diprediksi hanya dari data hari ini.

**Privasi data ke Gemini:** hanya nama bahan dan angka stok yang dikirim ke model generatif; tidak ada data pribadi pelanggan atau staf.

---

## 3. Preprocessing

### 3.1 Model Prediksi Risiko Stok (`preprocessing.py`)
1. **Memuat & menggabungkan data:** `catatan_stok_harian.csv` digabung dengan batas minimum tiap bahan dari `bahan_baku.csv`.
2. **Pemeriksaan kualitas:** tidak ada nilai kosong dan tidak ada duplikat; rumus `stok_awal + stok_masuk − stok_terpakai = stok_sisa` konsisten.
3. **Target `berisiko`:** bernilai `1` jika `stok_sisa` **besok** `< batas_minimum`, selain itu `0`.
4. **Feature engineering** *(hanya memakai informasi sampai hari ini)*: rata-rata pemakaian 3 hari & 7 hari, rasio stok terhadap batas minimum, perkiraan sisa besok, selisih perkiraan terhadap batas minimum, indikator akhir pekan besok, dan jumlah hari sejak stok terakhir masuk.
5. **Baris dibuang:** hari terakhir (tidak ada data "besok") dan baris awal yang fiturnya belum lengkap.
6. **Pembagian data berdasarkan waktu** *(mencegah kebocoran data)*:

| Data | Baris | Periode | Kasus berisiko |
|---|---|---|---|
| Train (`train.csv`) | 469 | 31 Agu – 5 Nov 2026 | 15 (3,2%) |
| Test (`test.csv`) | 140 | 6 – 25 Nov 2026 | 11 (7,9%) |

7. **Scaling (`StandardScaler`):** dipelajari dari data train saja lewat pipeline; `bahan_id` tidak dipakai sebagai fitur karena hanya berupa label.

### 3.2 Layanan Gen AI Stok (`gamiku-ai-service/app/preprocessing.py`)
Sebelum data dikirim ke Gemini pada endpoint `/api/v1/ai/stok-insight` dan `/api/v1/ai/asisten-stok`:
1. **Normalisasi teks (`normalize_text`):** merapikan spasi berlebih, nama bahan menjadi *Title Case*, satuan menjadi huruf kecil.
2. **Validasi angka (`to_non_negative_float`):** memastikan angka `>= 0` dengan pembulatan 3 desimal.
3. **Perhitungan sisa & selisih:** `sisa_stok = stok_awal + stok_masuk − stok_terpakai` (bila belum diisi) dan `selisih_vs_minimum = sisa_stok − batas_minimum`.
4. **Klasifikasi status awal (`classify_stock_status`):** `HABIS` (`<= 0`), `MENIPIS` (`<= batas_minimum`), atau `AMAN` (`> batas_minimum`).

---

## 4. Model Prediksi, Perbandingan, dan Evaluasi (`Capstone_Project_revisi.ipynb`)

### 4.1 Penanganan Data Tidak Seimbang
Kelas `berisiko` hanya **3,2%** di train dan **7,9%** di test, sehingga akurasi tidak dipakai. Metrik utama: **F1-score**, **Recall**, **Precision**, dan **PR-AUC**. Penyeimbangan hanya dilakukan pada data train.

| Cara penanganan (Logistic Regression) | PR-AUC | F1 (0,3) | Recall (0,3) | F1 (0,5) | Recall (0,5) |
|---|---|---|---|---|---|
| Tanpa penanganan | 0,358 | 0,167 | 0,091 | 0,000 | 0,000 |
| **`class_weight="balanced"` (dipakai)** | 0,369 | 0,293 | 1,000 | 0,316 | 0,818 |
| Oversampling acak (train saja) | 0,382 | 0,314 | 1,000 | 0,291 | 0,727 |

Dipilih **`class_weight="balanced"`** karena hasil setara dengan oversampling, lebih sederhana, dan tidak menggandakan baris data.

### 4.2 Perbandingan Model

| Model / Konfigurasi | Ambang | F1 | Recall | Precision | Tertangkap | Alarm palsu | PR-AUC |
|---|---|---|---|---|---|---|---|
| **Logistic Regression** | **0,3** | 0,293 | **1,000** | 0,172 | **11 dari 11** | 53 | **0,369** |
| Logistic Regression | 0,5 | 0,316 | 0,818 | 0,196 | 9 dari 11 | 37 | 0,369 |
| Random Forest (300 pohon, kedalaman 4) | 0,3 | 0,364 | 0,727 | 0,242 | 8 dari 11 | 25 | 0,352 |
| Random Forest (300 pohon, kedalaman 4) | 0,5 | 0,323 | 0,455 | 0,250 | 5 dari 11 | 15 | 0,352 |
| Aturan sederhana tanpa AI (`perkiraan_sisa_besok < batas_minimum`) | - | 0,351 | 0,909 | 0,217 | 10 dari 11 | 36 | - |

### 4.3 Pemilihan Model & Ambang
- **Model terpilih:** **Logistic Regression** (`class_weight="balanced"`, `C=1`), disimpan di `model_risiko_stok.joblib`.
- **Alasan:** prioritas utama UMKM adalah **tidak melewatkan stok kritis** (recall tinggi). Pada ambang `0,3`, Logistic Regression menangkap **11/11** kasus berisiko (Random Forest 8/11).
- **Pembagian status:** `skor_risiko < 0,3` = `aman`, `0,3–<0,6` = `waspada`, `>= 0,6` = `kritis` *(ambang 0,6 masih sementara; skor bukan persentase peluang karena memakai `class_weight="balanced"`)*. Pada data test: **76** `aman` (0 berisiko), **28** `waspada` (3 berisiko), **36** `kritis` (8 berisiko).

### 4.4 Penyetelan Hyperparameter & Keterbatasan
Validasi berurutan waktu (4 lipatan, **hanya di data train**) menunjukkan selisih antar parameter sangat kecil (dalam kisaran *noise* karena hanya 11 kasus berisiko). Pada data test, tuning justru tidak konsisten:

| Model | PR-AUC | F1 (0,3) | F1 (0,5) |
|---|---|---|---|
| **Logistic Regression `C=1` (sebelum tuning, dipakai)** | **0,369** | 0,293 | 0,316 |
| Logistic Regression `C=0,01` (hasil tuning) | 0,309 | 0,222 | 0,351 |
| Random Forest kedalaman 4, daun 3 (sebelum tuning) | 0,352 | 0,364 | 0,323 |
| Random Forest kedalaman 6, daun 3 (hasil tuning) | 0,324 | 0,389 | 0,250 |

Model sebelum tuning tetap dipakai karena PR-AUC turun setelah tuning dan prioritas tetap recall.

**Keterbatasan jujur:**
- Data test hanya berisi **11 kasus berisiko**, sehingga rentang kepercayaan F1 95% (bootstrap 2000×) sangat lebar (mis. LR ambang 0,3: `0,16–0,42`; RF ambang 0,3: `0,18–0,54`).
- Precision rendah (`0,17–0,25`) menimbulkan alarm palsu karena belanja besok tidak dapat diprediksi dari data hari ini.
- Model Random Forest sensitif terhadap versi scikit-learn, sedangkan Logistic Regression stabil.
- Pada data dummy ini, aturan sederhana hampir setara; nilai tambah utama solusi ini adalah pembagian tingkat peringatan (`aman`/`waspada`/`kritis`) dan penjelasan bahasa sederhana dari Gemini.

---

## 5. Fitur Generatif & Perbandingan Konfigurasi

### 5.1 Rekomendasi Belanja pada API Prediksi (`rekomendasi_ai.py`)
- Menggunakan **Gemini (`gemini-3.1-flash-lite`, tier gratis)** khusus untuk status `waspada` dan `kritis` (status `aman` selalu memakai teks standar agar hemat kuota).
- **Prompt terstruktur:** berisi peran asisten kuliner, larangan mengarang angka/satuan/harga, larangan menyebut stok "rendah/sedikit/hanya" bila `stok_sisa > batas_minimum`, penjelasan pemakaian harian tinggi bila perkiraan sisa masih di atas minimum, serta pemisahan blok `<data>` untuk mengurangi risiko *prompt injection*.
- **Pengamanan & fallback (tidak pernah membuat API gagal):**

| Kondisi | Perilaku |
|---|---|
| `GEMINI_API_KEY` kosong | Fitur AI nonaktif, selalu pakai teks standar |
| Timeout (bawaan 8 detik) atau error `5xx` | Pakai teks standar, jeda AI 30 detik |
| Kuota habis (`429`) | Pakai teks standar, jeda AI 120 detik |
| Kunci/model bermasalah (`400`/`403`/`404`) | Pakai teks standar, jeda AI 300 detik |

- Dilengkapi **cache 1 jam** (maks. 500 entri), sanitasi nama bahan (`<`, `>`, baris baru dibuang), dan pembersihan output markdown/tanda kutip (maks. 300 karakter).

### 5.2 Layanan Insight & Asisten Stok (`gamiku-ai-service/`)
Menggunakan SDK resmi **`google-genai`** dengan model bawaan **`gemini-3.5-flash-lite`**:
- `POST /api/v1/ai/stok-insight`: menyusun ringkasan `HABIS`/`MENIPIS`/`AMAN`, prioritas restock, dan tindakan cepat.
- `POST /api/v1/ai/asisten-stok`: menjawab pertanyaan seputar stok Gamiku dan menginstruksikan model menolak pertanyaan di luar konteks inventaris dengan sopan.

**Hasil benchmark konfigurasi (`gamiku-ai-service/app/benchmark.py`):**  
Diuji pada `data/sample_stok.json` (**6 item data uji**, **4 item kritis wajib terdeteksi**: `ayam potong`, `cabai rawit`, `minyak goreng`, `bebek potong`).

| Konfigurasi | Akurasi Item Kritis (%) | Latensi (detik) | Panjang Output (karakter) |
| :--- | :---: | :---: | :---: |
| **Konfigurasi A (`gemini-3.5-flash-lite`, `temp=0.2`)** | **100.0% (4/4)** | 1.92s | 1109 |
| Konfigurasi B (`gemini-3.5-flash-lite`, `temp=0.7`) | 100.0% (4/4) | 1.43s | 994 |

**Alasan pemilihan:** **Konfigurasi A (`temperature=0.2`)** dipilih sebagai nilai bawaan di `gamiku-ai-service/app/main.py`. Meski keduanya mencapai akurasi **100% (4/4)** dan `temp=0.7` lebih cepat `0,49` detik pada satu kali pengujian, `temperature=0.2` memberikan jawaban yang jauh lebih **konsisten, stabil, dan minim risiko mengarang angka** untuk kebutuhan operasional gerai UMKM.

---

## 6. REST API, Kontrak Data, dan Pengujian

### 6.1 API Prediksi Risiko Stok (`https://gamiku-capstone-project.vercel.app`)

| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/health` | Cek layanan, model `.joblib`, versi scikit-learn, dan status Gemini |
| `GET` | `/docs` | Dokumentasi interaktif Swagger UI |
| `POST` | `/prediksi` | Prediksi risiko stok besok (`aman` / `waspada` / `kritis`) + rekomendasi |

- **Request `POST /prediksi`:** `bahan`, `batas_minimum` (`> 0`), `riwayat` (min. 3 hari, disarankan 7 hari, maks. 60 hari; tanggal unik `YYYY-MM-DD`; tiap item berisi `stok_masuk`, `stok_terpakai`, `stok_sisa` `>= 0`).
- **Response (`200`):** `bahan`, `status`, `skor_risiko` (`0–1`), `rekomendasi`, `sumber_rekomendasi` (`"ai"` atau `"template"`), dan `catatan` (peringatan riwayat `< 7` hari, tanggal bolong, selisih konsistensi `stok_sisa` toleransi `0,15`, atau AI fallback).
- **Error:** `400` (data tidak valid dengan pesan bahasa Indonesia per field), `503` (model belum siap).
- **Pengujian otomatis:** **42 uji** di `test_api.py` dan `test_rekomendasi.py` lolos di lokal (validasi input, urutan riwayat, kegagalan AI, cache, dan konsistensi skor seluruh 140 baris data test vs notebook).

### 6.2 API Gen AI Stok (`gamiku-ai-service/`)

| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/health` | Cek status layanan dan model aktif |
| `GET` | `/docs` | Dokumentasi interaktif Swagger UI |
| `POST` | `/api/v1/ai/stok-insight` | Analisis stok & prioritas restock dari daftar bahan |
| `POST` | `/api/v1/ai/asisten-stok` | Asisten tanya jawab seputar stok Gamiku |

- **Error:** `503` bila `GEMINI_API_KEY` belum diatur, `502` bila layanan AI gagal/mengembalikan teks kosong.

---

## 7. Menjalankan Lokal & Deploy

### 7.1 Deploy Online API Prediksi (Vercel)
Proyek **API Prediksi Risiko Stok** sudah aktif di Vercel:
- **Base URL (`API_MODEL_URL`):** `https://gamiku-capstone-project.vercel.app`
- **Cek kesehatan:** `https://gamiku-capstone-project.vercel.app/health`
- **Dokumentasi Swagger:** `https://gamiku-capstone-project.vercel.app/docs`
- **Konfigurasi env Vercel:** `GEMINI_API_KEY` (wajib untuk mode AI), opsional `ALLOWED_ORIGINS` (bila dipanggil langsung dari browser frontend). Python dikunci ke `3.12` via `.python-version`.
- **Catatan keamanan:** API sengaja dibuat tanpa header `X-API-Key` sesuai keputusan tim; bagikan alamat produksi hanya kepada tim dan **jangan pernah mengunggah file `.env`** ke GitHub.

### 7.2 Menjalankan Lokal
- **API Prediksi (`revisi/`):** pastikan `main.py` dan `preprocessing.py` ada dalam satu folder yang sama dengan file di `revisi/`, buat venv Python `3.11–3.13`, lalu jalankan:
  ```bash
  pip install -r requirements-api.txt
  python cek_gemini.py            # opsional: uji kunci Gemini
  uvicorn main:app --reload --port 8000
  pytest -q                       # opsional: jalankan 42 uji otomatis
  ```
- **Gen AI Stok Service (`gamiku-ai-service/`):**
  ```bash
  cd gamiku-ai-service
  pip install -r requirements.txt
  # Salin .env.example menjadi .env lalu isi GEMINI_API_KEY
  uvicorn app.main:app --reload --port 8000
  python app/benchmark.py         # opsional: jalankan ulang benchmark suhu
  ```

---

## 8. Catatan Struktur & Sinkronisasi Antar Layanan

- **Folder `revisi/`** berisi artefak lengkap model ML (`Capstone_Project_revisi.ipynb`, dataset DS `bahan_baku.csv` & `catatan_stok_harian.csv`, `train.csv`, `test.csv`, `model_risiko_stok.joblib`, `rekomendasi_ai.py`, `cek_gemini.py`, uji otomatis `test_api.py` & `test_rekomendasi.py`, `conftest.py`, `requirements.txt`, `requirements-api.txt`, `PANDUAN_DEPLOY_VERCEL.md`, `contoh_request_kritis.json`). Untuk menjalankan atau menguji ulang secara lokal dari `revisi/`, pastikan `main.py` dan `preprocessing.py` dari paket deploy ikut disalin ke folder tersebut.
- **Folder `gamiku-ai-service/`** di `gamiku-app-capstone` adalah layanan Gemini terpisah yang saat ini dipanggil oleh frontend `gamiku-app` melalui `VITE_AI_SERVICE_URL`.
- **Keamanan `.env`:** sebelum membagikan repo atau zip, pastikan tidak ada file `.env` yang ikut terunggah dan cabut/perbarui kunci API lama bila pernah ikut terkirim.
