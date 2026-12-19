# Panduan Deploy API GAMIKU ke Vercel (proyek terpisah)

Hasilnya: API model punya alamat internet sendiri (mis. `https://gamiku-api.vercel.app`) dan dipanggil oleh backend tim Fullstack. Ini **proyek Vercel baru**, terpisah dari proyek frontend dan backend.

## Isi folder
| File | Fungsi |
|---|---|
| `main.py` | API FastAPI (Vercel mengenalinya otomatis sebagai FastAPI) |
| `rekomendasi_ai.py`, `preprocessing.py` | Modul yang dipakai `main.py` |
| `model_risiko_stok.joblib` | Model terlatih (**wajib ikut diunggah**) |
| `requirements.txt` | Library yang dibutuhkan (versi dikunci) |
| `.python-version` | Mengunci Python ke 3.12 (supaya tidak berubah sendiri saat bawaan Vercel berganti) |
| `.gitignore` | Mencegah file rahasia dan folder `venv` terunggah |
| `contoh_request_kritis.json` | Contoh data untuk menguji setelah deploy |
| `README.md`, `PANDUAN_DEPLOY_VERCEL.md` | Dokumentasi |

Tidak perlu ada: file uji, CSV, notebook, atau folder `venv`. Semakin kecil isi proyek, semakin aman dari batas ukuran fungsi Vercel.

## Sebelum mulai
1. Akun **GitHub** dan akun **Vercel** (paket Hobby). Masuk ke Vercel dengan akun GitHub.
2. Kunci Gemini milikmu (yang dipakai saat `cek_gemini.py`).

## Langkah 1: Unggah ke GitHub
1. Di github.com klik **New repository**, beri nama `gamiku-api`, pilih **Private**, lalu **Create repository** (jangan centang tambah README).
2. Di halaman repo klik **uploading an existing file**, lalu seret **semua file di dalam folder ini** (bukan folder induknya) dan klik **Commit changes**.
3. Pastikan file berawalan titik ikut: `.python-version` dan `.gitignore`. Di Windows File Explorer, buka tab **View**, centang **Hidden items** supaya terlihat.
4. Cek di halaman repo: harus tampil `main.py`, `rekomendasi_ai.py`, `preprocessing.py`, `model_risiko_stok.joblib`, `requirements.txt`, `.python-version`, `.gitignore`.

## Langkah 2: Import ke Vercel
1. Buka vercel.com/new, pilih repo `gamiku-api` (beri izin akses GitHub bila diminta).
2. Pada **Configure Project**: Framework Preset harus terdeteksi **FastAPI**. Kalau tertulis *Other*, pilih FastAPI. Root Directory biarkan `./`, Build dan Output biarkan bawaan.
3. Buka **Environment Variables** dan tambahkan **sebelum** menekan Deploy:
   - `GEMINI_API_KEY` = kunci Gemini (tanpa ini, rekomendasi memakai teks standar)
4. Klik **Deploy** dan tunggu build selesai (beberapa menit).

## Langkah 3: Uji
Pakai **alamat produksi** (`https://<nama-proyek>.vercel.app`, lihat tombol *Domains* di halaman proyek).
1. `/health` harus menampilkan `"status":"ok"` dan `rekomendasi_ai` aktif. 
2. `/docs`: klik `POST /prediksi`, **Try it out**, **Execute**.
3. Dari terminal (Command Prompt, ganti alamat):
   ```
   curl -X POST https://<nama-proyek>.vercel.app/prediksi -H "Content-Type: application/json" -d @contoh_request_kritis.json
   ```
4. Panggilan pertama setelah lama sepi bisa lebih lambat beberapa detik (*cold start*, karena pandas dan scikit-learn berat). Itu normal.

## Langkah 4: Beri tahu tim Fullstack
Kirim **alamat produksi**. Di proyek Vercel backend mereka, simpan sebagai environment variable `API_MODEL_URL` (bukan di kode). Setelah mengubah environment variable di Vercel, **redeploy** agar berlaku.

## Penting: pakai alamat produksi
Pengaturan bawaan Vercel (Standard Protection) melindungi alamat deployment dan preview, tetapi **tidak** domain produksi. Backend harus memakai alamat produksi `https://<nama-proyek>.vercel.app`. Alamat per-deployment (mengandung kode acak) akan meminta login Vercel, sehingga panggilan gagal dan balasannya berupa halaman HTML, bukan JSON.

## Risiko karena API terbuka (keputusan tim: tanpa kunci akses)
Di paket Hobby, domain produksi dapat diakses publik, jadi siapa pun yang tahu alamatnya bisa memanggil `POST /prediksi`. API ini tidak menyimpan data, jadi tidak ada data yang bocor. Risikonya adalah **pemakaian berlebih**:
- kuota gratis Gemini habis (rekomendasi lalu memakai teks standar),
- batas pemakaian paket Hobby Vercel terpakai oleh permintaan orang lain.

Pengaman sementara bila belum memakai kunci:
- Jangan menaruh alamat API di tempat umum (README publik, media sosial).
- Periksa dashboard pemakaian Vercel dan kuota Gemini sesekali.
- Bila ada yang mencurigakan, kosongkan `GEMINI_API_KEY` di Vercel dan redeploy (API tetap jalan dengan teks standar).
- Bila risiko ini perlu dikurangi nanti, beri tahu tim Gen AI: perlindungan tambahan bisa dipasang kembali.

## Masalah yang sering muncul
| Gejala | Penyebab dan solusi |
|---|---|
| Build gagal karena ukuran fungsi melebihi batas | Tambahkan environment variable `VERCEL_ANALYZE_BUILD_OUTPUT` bernilai `1`, redeploy, lalu lihat daftar file terbesar di log build. Pastikan tidak ada `venv`, CSV, atau notebook di repo. Cadangan: Render |
| `/health` menampilkan `model belum dimuat` | `model_risiko_stok.joblib` tidak ada di repo. Periksa repo dan log di Vercel |
| `rekomendasi_ai` nonaktif | `GEMINI_API_KEY` belum diisi, atau belum di-redeploy |
| Balasan berupa halaman HTML/login | Memakai alamat per-deployment, bukan alamat produksi |
| `sumber_rekomendasi` selalu `template` | Normal untuk status `aman`. Untuk `waspada` dan `kritis`, cek `GEMINI_API_KEY` dan log |

## Memperbarui dan mengganti kunci
- **Memperbarui kode:** ubah file di GitHub, Vercel mendeploy ulang otomatis.
- **Kunci bocor** (terlihat di GitHub atau chat): hapus kunci lama di sumbernya (AI Studio untuk Gemini; untuk kunci akses, buat yang baru), lalu perbarui di Vercel dan redeploy.
