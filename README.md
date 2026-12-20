# <p align="center"> GAMIKU | APLIKASI PENCATATAN STOK BAHAN BAKU

<img width="1920" height="1080" alt="GAMIKU A26-CS272" src="https://github.com/user-attachments/assets/b7dcb829-4e3c-48e7-8adf-aa27d3d8157b" />

## <p align="center"> Project CAPSTONE ASAH by Dicoding



## ANGGOTA TIM (A26-CS272)

| Deny Candra Kasuma | Aliyah Azzah Sekedang | Franklyn Galvin Lodo | Zidan Daffa Ramadhan | Muhammad Nur Alfian | Dwi Santoso |
|:---:|:---:|:---:|:---:|:---:|:---:|
| FS269B6Y0425 | FS269B6X0151 | FS269B6Y0637 | DS269B6Y1832 | DS269B6Y1218 | AE466B6Y0486 |
| [![GitHub](https://img.shields.io/badge/GITHUB-DENY--006-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/Deny-006) | [![GitHub](https://img.shields.io/badge/GITHUB-ALIYAH06667-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/aliyah06667) | [![GitHub](https://img.shields.io/badge/GITHUB-FRAANKLYNN-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/fraanklynn) | [![GitHub](https://img.shields.io/badge/GITHUB-HTML--ZIDANN-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/html-zidann) | [![GitHub](https://img.shields.io/badge/GITHUB-MUHAMMADNURALFIAN-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/muhammadnuralfian) | [![GitHub](https://img.shields.io/badge/GITHUB-DWISSS1010--STACK-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/dwisss1010-stack) |

---

## 📁 PROFIL SINGKAT MITRA

GAMIKU merupakan usaha kuliner yang beroperasi di Big Mall, Samarinda, Kalimantan Timur. Gerai ini menyajikan menu gami, tempong, geprek, dan cemilan, dengan bahan baku seperti ayam, bebek, ikan nila, cumi, cabai, tomat, dan bumbu khas. GAMIKU memakai Kasir Pintar dalam operasionalnya, dan aplikasi ini melengkapinya dengan pencatatan stok bahan baku.

---

## 📁 PERMASALAHAN & SOLUSI

| Masalah/Kendala | Solusi |
| :--- | :--- |
| Stok bahan baku perlu dicek dan dicatat setiap hari agar dapur tidak kehabisan bahan | Pencatatan stok harian digital (stok awal, bahan masuk, bahan terpakai) dengan sisa stok terhitung otomatis |
| Bahan yang menipis atau habis sulit diketahui lebih awal | Penandaan status stok (Aman atau Menipis) berdasarkan batas minimum tiap bahan, ditampilkan di dashboard |
| Belanja bahan baku memerlukan acuan jumlah yang perlu dibeli | Daftar belanja otomatis dari bahan yang menipis, lengkap dengan centang **Sudah Dibeli** dan fitur salin daftar |
| Pola pemakaian bahan dari hari ke hari sulit dilihat | Riwayat stok per periode dengan unduh CSV, serta asisten AI yang memberi prioritas restock |

---

## 📁 DESKRIPSI APLIKASI

> Stok rapi, dapur lancar!

GAMIKU adalah aplikasi web untuk mencatat dan memantau stok bahan baku
harian pada operasional dapur. Pengguna dapat mencatat stok masuk dan
terpakai, melihat sisa stok, serta mengetahui bahan yang perlu dibeli
berdasarkan batas minimum masing-masing bahan.

**Tautan Aplikasi**

| Layanan | Tautan |
| :--- | :--- |
| Aplikasi web | https://gamikuapp-a26cs272-fe.vercel.app |
| Layanan AI (FastAPI) | https://gamikuapp-a26cs272.vercel.app |
| Dokumentasi API (Swagger) | https://gamikuapp-a26cs272.vercel.app/docs |
| Desain UI/UX (Figma) | [Lihat Figma](https://www.figma.com/design/Ujt2xQd7nFF4gGFCLfCWl5/GAMIKU---STOK-APP?node-id=0-1) |

---

<details>
<summary><h2>📁 SETUP ENVIRONMENT<h2></summary>

**Prasyarat:** Node.js (LTS), Python 3.12, dan akun Supabase serta Google AI Studio (untuk kunci Gemini).

**1. Unduh repositori**

```bash
git clone [isi URL repositori]
cd [isi nama folder repositori]
```

**2. Frontend (`gamiku-app`)**

```bash
cd gamiku-app
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Isi `.env`:

| Variabel | Keterangan |
| :--- | :--- |
| `VITE_SUPABASE_URL` | URL proyek Supabase |
| `VITE_SUPABASE_ANON_KEY` | Anon/publishable key Supabase |
| `VITE_AI_SERVICE_URL` | Alamat layanan AI, mis. `http://127.0.0.1:8000` untuk lokal |

**3. Layanan Gen AI (`gamiku-ai-service`)**

```bash
cd gamiku-ai-service
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # isi GEMINI_API_KEY (dan GEMINI_MODEL bila perlu)
```

**4. Basis data**

Buat tabel `bahan_baku` dan `catatan_stok_harian` serta view `v_stok_terkini` dan `v_daftar_belanja` di Supabase sesuai bagian **Struktur Database**. Data contoh tersedia di `gamiku-ai-service/data/bahan_baku.csv` dan `catatan_stok_harian.csv`.

---

## ▶️ CARA MENJALANKAN APLIKASI

```bash
# Terminal 1: layanan Gen AI
cd gamiku-ai-service
uvicorn app.main:app --reload --port 8000

# Terminal 2: frontend
cd gamiku-app
npm run dev
```

Buka alamat yang tampil di terminal 2 (biasanya `http://localhost:5173`). Aplikasi juga dapat dipakai langsung tanpa menjalankan kode di bagian **Tautan Aplikasi**.

---
## ▶️ MODEL MACHINE LEARNING

| Item | Keterangan |
| :--- | :--- |
| Model | Logistic Regression (`class_weight='balanced'`, `C=1`) untuk memprediksi risiko stok besok (`aman`, `waspada`, `kritis`) |
| Berkas | `gamiku-ai-service/app/model_risiko_stok.joblib` |
| Unduh | [Google Drive: isi tautan] (akses diberikan ke `capstone@student.devacademy.id`) |
| Pelatihan | `gamiku-ai-service/app/Capstone_Project_revisi.ipynb` |
| Versi pustaka | scikit-learn 1.6.1, pandas 2.2.3, numpy 2.4.6, joblib 1.6.0 |
| Detail evaluasi | [README layanan AI](gamiku-ai-service/README.md) |

Memuat model:

```python
import joblib

artefak = joblib.load("gamiku-ai-service/app/model_risiko_stok.joblib")
model = artefak["model"]                      # pipeline scikit-learn
fitur = artefak["fitur"]                      # daftar kolom fitur
ambang = (artefak["ambang_waspada"], artefak["ambang_kritis"])   # (0.3, 0.6)

skor = model.predict_proba(data[fitur])[:, 1]  # skor risiko 0 sampai 1
```

Fitur Gen AI (insight dan asisten stok) memakai **Gemini API**, sehingga tidak ada model yang perlu diunduh untuk fitur tersebut.

---
</details>

<details>
<summary><h2>📁 TAMPILAN & FITUR APLIKASI<h2></summary>
  
### 1. SplashPage

Halaman pembuka berisi logo GAMIKU, slogan singkat, dan bar loading selagi aplikasi memeriksa sesi login.
  
<img width="1917" height="910" alt="image" src="https://github.com/user-attachments/assets/3582828d-1ce2-4205-9c8b-6440a9a2eacb" />

---

### 2. AuthPage

#### a. Masuk (Login)

<img width="1917" height="912" alt="image" src="https://github.com/user-attachments/assets/00be32ee-060f-440f-a9d0-473519706720" />

- Login menggunakan email dan kata sandi.
- Tombol ikon mata untuk menampilkan atau menyembunyikan kata sandi.
- Pilihan **Ingat email saya** agar email terisi otomatis.

<img width="1897" height="70" alt="image" src="https://github.com/user-attachments/assets/b711b267-2532-4c6b-abc9-0bdccf393ffc" />

Ketika berhasil masuk, akan muncul notifikasi.

#### Validasi Input (Masuk/login)

<img width="1917" height="912" alt="image" src="https://github.com/user-attachments/assets/0eab1d82-068b-4f59-a300-6c8a873ceef0" />

- Email: Wajib diisi dengan format email yang valid (maksimal 254 karakter, spasi otomatis dihapus). Jika kosong, muncul pesan Email wajib diisi., dan jika format salah muncul Format email tidak valid, contoh: nama@email.com.
- Kata Sandi: Wajib diisi (Kata sandi wajib diisi.). Tidak menerapkan aturan kompleksitas pendaftaran agar akun lama tetap bisa masuk.
- Kredensial Tidak Sesuai: Jika kombinasi email dan kata sandi tidak cocok, muncul notifikasi Email atau kata sandi salah.
- Fokus & Umpan Balik: Pesan kesalahan tampil di bawah kolom yang disentuh atau saat tombol Masuk ditekan, lalu fokus kursor diarahkan ke kolom pertama yang belum valid.

#### b. Daftar (Register)

<img width="1917" height="910" alt="image" src="https://github.com/user-attachments/assets/87ed00b9-9588-48c6-b650-8027deb2fbff" />

- Mengisi nama lengkap, email, kata sandi, dan ulangi kata sandi.
- Daftar syarat kata sandi berubah hijau saat terpenuhi.
- Pesan kesalahan muncul di bawah isian yang belum sesuai.

#### Validasi Input (Daftar/Register)

<img width="1917" height="910" alt="image" src="https://github.com/user-attachments/assets/a7396da9-ace1-49e1-bd99-7948a80f9349" />

- Nama Lengkap: Wajib diisi (Nama lengkap wajib diisi.), minimal 3 huruf, maksimal 50 karakter, tanpa angka, tanda baca tidak boleh di awal, dan huruf yang sama tidak boleh berulang 3 kali. Saat mengetik, angka/simbol di luar pola difilter dan spasi ganda dirapikan.
- Email: Wajib diisi dan berformat valid (maksimal 254 karakter, spasi dihapus).
- Kata Sandi: Wajib diisi, maksimal 72 byte, serta harus memenuhi indikator syarat langsung di bawah kolom: minimal 8 karakter, ada huruf besar dan huruf kecil, ada angka, dan tanpa spasi (pembatasan berbasis nama email sudah dihapus).
- Ulangi Kata Sandi: Wajib diisi (Ulangi kata sandi Anda.) dan harus sama dengan kolom kata sandi (Kata sandi tidak sama.).
- Fokus & Umpan Balik: Validasi muncul saat kolom kehilangan fokus (blur)
 
---

### 3. BerandaPage

<img width="1917" height="907" alt="image" src="https://github.com/user-attachments/assets/63026248-d779-4ba2-8db0-ec7bc5a0d955" />

#### a. Navbar/Banner

Berisi tombol **Sidebar Hamburger** untuk membuka menu navigasi, logo dan nama aplikasi, tombol Refresh untuk sinkronisasi data, serta tombol Profile untuk membuka pengaturan akun.

<img width="1900" height="72" alt="image" src="https://github.com/user-attachments/assets/dd9a5c64-0436-4e21-ad40-e3c3e90a1cd4" />

#### b. Header

Kalimat sapa kepada pengguna dengan tombol **Catat Stok** sebagai navigasi pintasan untuk ke form pencatatan.

<img width="1916" height="207" alt="image" src="https://github.com/user-attachments/assets/8794c9a9-3ae2-4480-9326-9e8d6739089a" />

#### c. Statistik Stok & Peringatan

<img width="1897" height="126" alt="image" src="https://github.com/user-attachments/assets/155aceaa-f164-482d-a7bc-bff7fca7791e" />

Menampilkan **Total Bahan**, **Stok Aman**, dan **Stok Menipis**. Setiap kartu dapat ditekan untuk memfilter daftar stok di bawahnya.

<img width="656" height="176" alt="image" src="https://github.com/user-attachments/assets/fffccb1c-23cf-437e-866a-4bb04104f080" />

Daftar bahan yang berada di bawah batas minimum. Tombol + Stok membuka form dengan mode stok masuk.

#### d. Thumbnail Stok Bahan Baku

<img width="501" height="577" alt="image" src="https://github.com/user-attachments/assets/49a960d3-d275-4ed0-af71-46f6b027df69" />

Ringkasan maksimal lima bahan beserta sisa stok, tanggal pembaruan, batas minimum, dan bar indikator (hijau = aman, merah = menipis). Tekan bahan untuk mencatat stok, atau **Lihat Selengkapnya** untuk membuka halaman Stok.
 
#### e. Navigasi Sidebar Hamburger

<img width="1897" height="912" alt="image" src="https://github.com/user-attachments/assets/3dc42168-c8ff-46a9-be9f-7752392358c4" />

Navigasi utama menggunakan drawer sidebar (mendukung tutup via tombol X, klik area luar, atau tombol Escape) menuju **Beranda**, **Stok**, **Belanja**, dan **Riwayat**. Akses pengaturan akun tersedia langsung melalui ikon profil di navbar atas.

---

### 4. CatatStokPage

#### a. Tombol Aksi dan Daftar Bahan

<img width="1897" height="907" alt="image" src="https://github.com/user-attachments/assets/833d11d2-700c-4105-88f4-f7fce5a8dbff" />

- Tombol **Catat Stok** dan **Tambah Bahan**.
- Pencarian nama bahan serta filter **Semua**, **Menipis**, dan **Aman**.
- Setiap bahan memiliki tombol edit dan hapus.
 
#### b. Form Catat Stok

<img width="1896" height="910" alt="image" src="https://github.com/user-attachments/assets/64c08599-5420-4d85-9097-f3d4be59f25c" />

- Memilih bahan dan tanggal pencatatan (tanggal yang sudah berlalu diblokir).
- Memilih mode **Stok Masuk** atau **Stok Terpakai**.
- Stok awal terisi otomatis dan estimasi sisa dihitung langsung.
- Penyimpanan ditolak jika jumlah terpakai melebihi stok.
 
#### c. Form Tambah / Edit Bahan

<img width="1901" height="907" alt="image" src="https://github.com/user-attachments/assets/e5c0d812-9553-4371-9870-023ee865bfbc" />

<img width="1897" height="911" alt="image" src="https://github.com/user-attachments/assets/46f49038-ce85-4a48-a705-89b4fb2fbd33" />

Mengisi nama bahan, satuan, dan batas minimum stok. Nama bahan yang sama tidak dapat didaftarkan dua kali.
 
#### d. Konfirmasi Hapus

<img width="1897" height="907" alt="image" src="https://github.com/user-attachments/assets/58229c55-7a0a-4f8f-85d8-6613986d9f7b" />

Dialog konfirmasi untuk mencegah bahan terhapus tanpa sengaja.
 
---
 
### 6. DaftarBelanjaPage

Berisi bahan yang berada di bawah batas minimum beserta jumlah kekurangannya.
 
<img width="1917" height="912" alt="image" src="https://github.com/user-attachments/assets/04d56731-8617-493a-a4b8-804affb77f29" />

#### a. Bahan dapat dicentang sebagai **Sudah Dibeli**, dilengkapi bar progres.

<img width="1917" height="912" alt="image" src="https://github.com/user-attachments/assets/897698b1-632c-43b3-a99c-7fbc43ca78c3" />

#### b. Tombol **Salin Daftar** menyalin daftar yang belum dibeli.

<img width="1917" height="82" alt="image" src="https://github.com/user-attachments/assets/9e50937f-e1d4-4182-93d6-3b2821cbef26" />

<img width="1907" height="82" alt="image" src="https://github.com/user-attachments/assets/9afa9565-cc46-4dea-8280-09d93ce8c980" />

#### c. Tombol **Catat Masuk** membuka form stok masuk.

<img width="1917" height="120" alt="image" src="https://github.com/user-attachments/assets/1ec057bb-95fa-4b11-a172-48ed4e18a68f" />

---
 
### 7. RiwayatPage
 
<img width="1900" height="906" alt="image" src="https://github.com/user-attachments/assets/e670e5da-72dc-4081-87bd-d3baf058ad04" />

#### a. Filter periode: semua, hari ini, 7 hari, bulan ini, atau tanggal pilihan.

<img width="1900" height="195" alt="image" src="https://github.com/user-attachments/assets/8b8e777a-231c-4bef-b9d9-f18d352c48b6" />

#### b. Total masuk, terpakai, dan sisa saat ini dikelompokkan per satuan.

<img width="1901" height="201" alt="image" src="https://github.com/user-attachments/assets/24473909-2e2f-4584-b31e-5e734b7ce357" />

#### c. Tombol **Unduh CSV** untuk menyimpan laporan sesuai periode.

<img width="1318" height="107" alt="image" src="https://github.com/user-attachments/assets/0eabb1cb-c33f-47b6-b46d-1e67c53ffaa3" />

---
 
### 8. PengaturanPage

#### a. Menu Akun
 
Berisi menu **Profil dan keamanan** serta tombol **Keluar**.

<img width="1917" height="912" alt="image" src="https://github.com/user-attachments/assets/10c8677e-434f-4315-8d71-471e1427c657" />

#### b. Profil dan Keamanan
 
Mengubah nama lengkap dan kata sandi, dengan dialog konfirmasi sebelum perubahan disimpan.

<img width="1917" height="912" alt="image" src="https://github.com/user-attachments/assets/1befd7c3-f5a3-4da7-a89f-dbc140c1f8d5" />

---
</details>

<details>
<summary><h2>📁 STRUKTUR FOLDER<h2></summary>


Struktur folder pada project **GAMIKU** disusun untuk mempermudah pengelolaan kode program, pemisahan komponen aplikasi, serta pengembangan sistem manajemen stok dan layanan AI.

```text
/
├── gamiku-app/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   │
│   ├── src/
│   │   ├── assets/
│   │   │   ├── header.jpg
│   │   │   └── logo.png
│   │   │
│   │   ├── components/
│   │   │   ├── NumberStepper.jsx
│   │   │   ├── PanelAiStokGamiku.jsx
│   │   │   └── Skeleton.jsx
│   │   │
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   └── supabaseClient.js
│   │   │
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx
│   │   │   ├── BelanjaPage.jsx
│   │   │   ├── BerandaPage.jsx
│   │   │   ├── CatatStokPage.jsx
│   │   │   ├── PengaturanPage.jsx
│   │   │   ├── RiwayatPage.jsx
│   │   │   └── SplashPage.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── aiService.js
│   │   │   └── stokService.js
│   │   │
│   │   ├── utils/
│   │   │   └── stokHelpers.js
│   │   │
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── supabase/
│   │   └── migrations/
│   │
│   ├── .env.example
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── gamiku-ai-service/
│   ├── app/
│   │   ├── benchmark.py
│   │   ├── main.py
│   │   └── preprocessing.py
│   │
│   ├── data/
│   │   └── sample_stok.json
│   │
│   ├── .env.example
│   ├── .gitignore
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

---
</details>

<details>
<summary><h2>📁 STRUKTUR DATABASE<h2></summary>

Basis data memakai **Supabase (PostgreSQL)** dengan dua tabel utama dan dua view. Autentikasi pengguna ditangani oleh Supabase Auth.
 
### Diagram Relasi
 
```mermaid
erDiagram
    BAHAN_BAKU ||--o{ CATATAN_STOK_HARIAN : "dicatat setiap hari"
    BAHAN_BAKU ||..o| V_STOK_TERKINI : "diringkas"
    BAHAN_BAKU ||..o| V_DAFTAR_BELANJA : "diringkas"
 
    BAHAN_BAKU {
        bigint id PK
        text nama
        text satuan
        numeric batas_minimum
        timestamptz created_at
        timestamptz updated_at
    }
 
    CATATAN_STOK_HARIAN {
        bigint id PK
        bigint bahan_id FK
        date tanggal
        numeric stok_awal
        numeric stok_masuk
        numeric stok_terpakai
        numeric stok_sisa
        text sumber
        timestamptz created_at
    }
 
    V_STOK_TERKINI {
        bigint bahan_id
        text nama
        text satuan
        numeric batas_minimum
        date tanggal_terakhir
        numeric stok_sisa
        boolean menipis
    }
 
    V_DAFTAR_BELANJA {
        bigint bahan_id
        text nama
        text satuan
        numeric stok_sisa
        numeric batas_minimum
        numeric selisih
    }
```
 
### Tabel `bahan_baku`
 
Data master bahan baku.
 
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | bigint (PK) | Identitas bahan baku |
| `nama` | text | Nama bahan baku |
| `satuan` | text | Satuan stok, bawaan `kg` |
| `batas_minimum` | numeric | Batas minimum stok; di bawah nilai ini bahan dianggap menipis, bawaan `0` |
| `created_at` | timestamptz | Waktu data dibuat |
| `updated_at` | timestamptz | Waktu data terakhir diubah |
 
### Tabel `catatan_stok_harian`
 
Catatan stok per bahan per hari.
 
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| `id` | bigint (PK) | Identitas catatan |
| `bahan_id` | bigint (FK) | Mengacu ke `bahan_baku.id` |
| `tanggal` | date | Tanggal pencatatan |
| `stok_awal` | numeric | Stok di awal hari |
| `stok_masuk` | numeric | Bahan yang masuk pada hari itu |
| `stok_terpakai` | numeric | Bahan yang terpakai pada hari itu |
| `stok_sisa` | numeric | Sisa stok, dihitung aplikasi: `stok_awal + stok_masuk - stok_terpakai` |
| `sumber` | text | Asal catatan: `manual` (diinput lewat aplikasi) atau `dummy` (data uji simulasi) |
| `created_at` | timestamptz | Waktu data dibuat |
 
**Aturan unik:** kombinasi `bahan_id` dan `tanggal` tidak boleh ganda. Mencatat ulang bahan yang sama pada tanggal yang sama akan memperbarui catatan yang ada (upsert).
 
**Data uji:** basis data berisi 630 catatan simulasi (`sumber = dummy`) untuk 7 bahan baku selama 90 hari (29 Agustus – 26 November 2026), ditambah 4 catatan `manual` dari pengujian lewat aplikasi. Data ini bukan data nyata GAMIKU.
 
### View `v_stok_terkini`
 
Ringkasan stok terbaru setiap bahan, dipakai untuk dashboard.
 
| Kolom | Keterangan |
| :--- | :--- |
| `bahan_id`, `nama`, `satuan`, `batas_minimum` | Data bahan baku |
| `tanggal_terakhir` | Tanggal catatan stok terakhir |
| `stok_sisa` | Sisa stok pada catatan terakhir |
| `menipis` | Penanda apakah stok sudah menipis |
 
### View `v_daftar_belanja`
 
Daftar bahan yang perlu dibelanjakan, dipakai untuk halaman Belanja.
 
| Kolom | Keterangan |
| :--- | :--- |
| `bahan_id`, `nama`, `satuan` | Data bahan baku |
| `stok_sisa` | Sisa stok saat ini |
| `batas_minimum` | Batas minimum stok |
| `selisih` | Selisih stok terhadap batas minimum |

---
</details>

<details>
<summary><h2>📁  IMPLEMENTASI WIDGET<h2></summary>

Halaman **Beranda** tersusun dari beberapa widget yang menampilkan kondisi stok secara ringkas. Seluruh widget mengambil data dari view `v_stok_terkini` dan tabel `bahan_baku` lewat `stokService.js`, kecuali widget AI yang memanggil layanan FastAPI.

### Daftar Widget

| Widget | Fungsi | Sumber data | Berkas |
| :--- | :--- | :--- | :--- |
| **Banner & tombol Catat Stok** | Pintasan ke halaman Catat Stok | - | `pages/BerandaPage.jsx` |
| **Kartu Ringkasan** (Total Bahan, Stok Aman, Stok Menipis) | Menampilkan jumlah bahan per status; setiap kartu dapat diklik untuk menyaring daftar stok | `bahan_baku`, `v_stok_terkini` | `pages/BerandaPage.jsx` |
| **Asisten & Insight Stok AI** | Analisis prioritas restock dan tanya-jawab stok dengan AI | `v_stok_terkini` → layanan AI | `pages/BerandaPage.jsx` (komponen `PanelAiStokGamiku`), `services/aiService.js` |
| **Perlu Perhatian** | Daftar bahan di bawah batas minimum, dengan tombol **+ Stok** untuk langsung mencatat bahan masuk | `v_stok_terkini` | `pages/BerandaPage.jsx` |
| **Stok Bahan Baku** | Maksimal 5 bahan terbaru lengkap dengan sisa stok, tanggal update, dan bilah progres; mengikuti filter dari kartu ringkasan | `v_stok_terkini` | `pages/BerandaPage.jsx` |

### Fitur Interaktif

- Mengeklik kartu **Stok Aman** atau **Stok Menipis** menyaring widget *Stok Bahan Baku*; mengeklik kartu yang sama lagi mengembalikan ke semua bahan.
- Mengeklik sebuah bahan membuka halaman Catat Stok dengan bahan itu terpilih untuk mencatat pemakaian. Tombol **+ Stok** pada *Perlu Perhatian* membukanya untuk mencatat bahan masuk.
- Panjang bilah progres dihitung dari sisa stok terhadap dua kali batas minimum (minimal 8%, maksimal 100%), merah untuk stok menipis dan hijau untuk stok aman.
- Saat data dimuat, widget menampilkan *skeleton* sebagai indikator loading.

### Widget Asisten & Insight Stok AI

Widget ini memiliki dua fitur:

1. **Analisis Stok**: meminta ringkasan kondisi stok dan prioritas restock. Hasil ditampilkan bersama nama model dan jumlah item yang diproses.
2. **Tanya Asisten**: pengguna mengetik pertanyaan bebas seputar stok, lalu asisten menjawab berdasarkan data stok terkini.

#### Alur Kerja

```mermaid
sequenceDiagram
    actor P as Pengguna
    participant W as Widget AI (React)
    participant S as aiService.js
    participant A as Layanan AI (FastAPI)
    participant G as Gemini API

    P->>W: Klik "Analisis Stok" atau kirim pertanyaan
    W->>S: fetchStokInsight / askAsistenStok
    S->>S: Normalisasi dan validasi item stok
    S->>A: POST /api/v1/ai/stok-insight atau /api/v1/ai/asisten-stok
    A->>A: Preprocessing data stok
    A->>G: Prompt dan data stok
    G-->>A: Teks analisis
    A-->>S: Respons JSON
    S-->>W: Hasil
    W-->>P: Tampilkan hasil atau pesan error
```

#### Validasi dan Penanganan Error

| Kondisi | Penanganan |
| :--- | :--- |
| Daftar bahan baku kosong | Tombol **Analisis Stok** dinonaktifkan |
| Pertanyaan kosong atau kurang dari 2 karakter | Tombol **Tanya** dinonaktifkan dan permintaan ditolak dengan pesan yang jelas |
| Layanan AI tidak merespons dalam 25 detik | Permintaan dibatalkan dan muncul pesan *timeout* |
| Layanan AI tidak dapat dijangkau | Muncul pesan gagal terhubung ke layanan AI |
| Layanan AI mengembalikan status 503 | Ditampilkan pesan ramah bahwa layanan sedang padat, disertai tombol **Coba Lagi** |
| Alamat layanan AI | Dibaca dari variabel lingkungan `VITE_AI_SERVICE_URL` |

#### Keterbatasan

- Analisis AI saat ini berdasarkan **sisa stok dan batas minimum** setiap bahan. Riwayat pemakaian harian belum dikirim ke AI.
- Layanan AI memakai paket gratis, sehingga permintaan pertama setelah lama tidak dipakai dapat terasa lebih lambat.
- Jawaban AI bersifat saran pendukung keputusan, bukan pengganti pengecekan stok langsung di dapur.
  
---
</details>

<details>
<summary><h2>📁  TEKNOLOGI<h2></summary>

<p>
<img src="https://img.shields.io/badge/REACT-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"/>
<img src="https://img.shields.io/badge/JAVASCRIPT-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black"/>
<img src="https://img.shields.io/badge/VITE-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
<img src="https://img.shields.io/badge/TAILWIND%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white"/>
<img src="https://img.shields.io/badge/SUPABASE-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white"/>
<img src="https://img.shields.io/badge/PYTHON-3776AB?style=for-the-badge&logo=python&logoColor=white"/>
<img src="https://img.shields.io/badge/FASTAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white"/>
<img src="https://img.shields.io/badge/GEMINI%20API-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white"/>
<img src="https://img.shields.io/badge/VERCEL-000000?style=for-the-badge&logo=vercel&logoColor=white"/>
</p>

Teknologi utama yang digunakan dalam pengembangan aplikasi **GAMIKU**:

| Bagian | Teknologi | Kegunaan |
| :--- | :--- | :--- |
| **Frontend** | React, JavaScript (JSX), Vite, Tailwind CSS | Tampilan aplikasi yang responsif dan proses build |
| **Backend & Database** | Supabase (PostgreSQL, Database View, Authentication) | Menyimpan data stok serta mengelola pendaftaran dan login |
| **Layanan AI** | Python, FastAPI, Gemini API | Analisis prioritas restock dan asisten tanya-jawab stok |
| **Deployment** | Vercel | Hosting aplikasi web dan layanan AI |
| **Pendukung** | Lucide React, ESLint | Ikon antarmuka dan pemeriksaan kualitas kode |

Kode aplikasi dipisah per folder: `pages` (halaman), `components` (komponen), `services` (akses data dan AI), `utils` (fungsi bantu), dan `lib` (konfigurasi Supabase).

---
</details>

<details>
<summary><h2>📁 PENERAPAN NILAI TAMBAH<h2></summary>

Selain fitur dasar pencatatan stok, proyek ini menerapkan butir **Side Quest** pada tiga learning path: Full-Stack (FS), Data Science (DS), dan AI Engineer (AE).
 
### 🖥️ Full-Stack (FS)
 
| Rincian Side Quest | Status | Penerapan | Bukti |
| :--- | :---: | :--- | :--- |
| Front-end dan back-end terpisah, terhubung lewat panggilan jaringan | Terpenuhi | React (frontend), FastAPI (layanan AI), dan Supabase (database) berdiri sendiri dan saling terhubung lewat jaringan | `gamiku-app/src/services/` dan bagian **Arsitektur Sistem** |
| Front-end memakai module bundler | Terpenuhi | Vite | `gamiku-app/vite.config.js` |
| Antarmuka memakai CSS framework dan komponen UI modern | Terpenuhi | Tailwind CSS, ikon Lucide React, dan komponen buatan sendiri | `gamiku-app/src/components/` |
| Data tersimpan persisten | Terpenuhi | Supabase PostgreSQL (tabel dan view) | Bagian **Struktur Database** |
| Menangani kegagalan aplikasi dan layanan AI dengan pesan yang jelas | Terpenuhi | Pesan khusus untuk batas waktu, layanan tidak terjangkau, dan layanan padat, disertai tombol **Coba Lagi** | `gamiku-app/src/services/aiService.js` |
| Validasi data di sisi back-end | Sebagian | Validasi skema Pydantic pada layanan AI | `gamiku-ai-service/app/main.py` |
| Antarmuka responsif dengan keputusan desain yang jelas | Terpenuhi | Tampilan menyesuaikan ponsel hingga desktop, dengan warna mengikuti identitas GAMIKU | `gamiku-app/src/pages/` |
| Mockup dibuat sebelum pengembangan | Terpenuhi | Rancangan UI/UX dibuat di Figma | [Desain Figma](https://www.figma.com/design/Ujt2xQd7nFF4gGFCLfCWl5/GAMIKU---STOK-APP?node-id=0-1&t=eZvqldQOMjUNL6yK-1) |
| Riwayat kode dikelola dengan Git dan GitHub | Terpenuhi | Repositori GitHub proyek | Repositori ini |
| Aplikasi di-deploy ke free tier | Terpenuhi | Frontend dan layanan AI di Vercel (paket gratis) | Bagian **Tautan Aplikasi** |
 
### 📊 Data Science (DS)
 
| Rincian Side Quest | Status | Penerapan | Bukti |
| :--- | :---: | :--- | :--- |
| Penggunaan data dummy dengan label yang jelas | Terpenuhi | Basis data berisi 630 catatan stok harian simulasi untuk 7 bahan baku selama 90 hari berturut-turut (29 Agustus – 26 November 2026), diberi label `sumber = dummy`. Empat catatan lain berlabel `manual` berasal dari pengujian lewat aplikasi. Data ini bukan data nyata GAMIKU dan belum menggambarkan kondisi operasional usaha. | Tabel `catatan_stok_harian` dan bagian **Hasil Data Science** |
| Kamus data (data dictionary) | Terpenuhi | Setiap tabel, view, kolom, tipe data, dan artinya dijelaskan, termasuk rumus `stok_sisa = stok_awal + stok_masuk - stok_terpakai` | Bagian **Struktur Database** |
 
### 🤖 AI Engineer (AE)
 
| Rincian Side Quest | Status | Penerapan | Bukti |
| :--- | :---: | :--- | :--- |
| Prompt terstruktur agar hasil konsisten dengan gaya bahasa usaha | Sebagian | Template prompt dan *system instruction* khusus untuk asisten stok GAMIKU (belum memakai contoh *few-shot*) | `gamiku-ai-service/app/main.py` |
| Membatasi asisten agar menjawab hanya seputar konteks usaha | Sebagian | Instruksi sistem membatasi jawaban pada stok bahan baku dan operasional GAMIKU (belum diuji dengan 10 pertanyaan di luar konteks) | `gamiku-ai-service/app/main.py` |
| Menangani input tidak valid dan kegagalan layanan AI dengan pesan yang jelas | Terpenuhi | Validasi Pydantic menolak data tidak valid; kegagalan Gemini dan kunci API yang belum diatur dikembalikan sebagai kode error yang jelas | `gamiku-ai-service/app/main.py` |
| Dokumentasi API yang dapat dicoba langsung | Terpenuhi | Swagger UI otomatis dari FastAPI di `/docs` | [Swagger UI](https://gamikuapp-a26cs272.vercel.app/docs) |
 
---
</details>

<details>
<summary><h2>📁 SUMBER & REFERENSI<h2></summary>
 
Seluruh API, library, dan data berikut digunakan dalam proyek ini.
 
| Komponen | Jenis | Sumber |
| :--- | :--- | :--- |
| Gemini API | API model generatif proprietary | https://ai.google.dev |
| `google-genai` | Library Python | https://pypi.org/project/google-genai |
| FastAPI | Framework REST API | https://fastapi.tiangolo.com |
| Pydantic | Validasi data | https://docs.pydantic.dev |
| Uvicorn | Server ASGI | https://www.uvicorn.org |
| python-dotenv | Pembaca variabel lingkungan | https://pypi.org/project/python-dotenv |
| React | Library antarmuka | https://react.dev |
| Vite | Build tool | https://vite.dev |
| Tailwind CSS | Framework CSS | https://tailwindcss.com |
| Lucide React | Ikon antarmuka | https://lucide.dev |
| Supabase | Database PostgreSQL dan autentikasi | https://supabase.com |
| Vercel | Hosting | https://vercel.com |
| Data stok harian simulasi (630 baris) | Dataset dummy buatan tim | Tabel `catatan_stok_harian` (`sumber = dummy`) |
| `sample_stok.json` | Dataset contoh buatan tim | `gamiku-ai-service/data/sample_stok.json` |

---
</details>
