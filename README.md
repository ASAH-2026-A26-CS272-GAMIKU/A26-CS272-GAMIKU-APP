# <p align="center"> GAMIKU | APLIKASI PENCATATAN STOK BAHAN BAKU

## <p align="center"> Project CAPSTONE ASAH by Dicoding



## ANGGOTA TIM (A26-CS272)

| Deny Candra Kasuma | Aliyah Azzah Sekedang | Franklyn Galvin Lodo | Zidan Daffa Ramadhan | Muhammad Nur Alfian | Dwi Santoso |
|:---:|:---:|:---:|:---:|:---:|:---:|
| FS269B6Y0425 | FS269B6X0151 | FS269B6Y0637 | DS269B6Y1832 | DS269B6Y1218 | AE466B6Y0486 |
| [![GitHub](https://img.shields.io/badge/GITHUB-DENY--006-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/Deny-006) | [![GitHub](https://img.shields.io/badge/GITHUB-ALIYAH06667-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/aliyah06667) | [![GitHub](https://img.shields.io/badge/GITHUB-FRAANKLYNN-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/fraanklynn) | [![GitHub](https://img.shields.io/badge/GITHUB-HTML--ZIDANN-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/html-zidann) | [![GitHub](https://img.shields.io/badge/GITHUB-MUHAMMADNURALFIAN-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/muhammadnuralfian) | [![GitHub](https://img.shields.io/badge/GITHUB-DWISSS1010--STACK-555555?style=flat-square&logo=github&logoColor=white)](https://github.com/dwisss1010-stack) |

---

## 📁 DESKRIPSI APLIKASI

> Stok rapi, dapur lancar!

GAMIKU adalah aplikasi web untuk mencatat dan memantau stok bahan baku
harian pada operasional dapur. Pengguna dapat mencatat stok masuk dan
terpakai, melihat sisa stok, serta mengetahui bahan yang perlu dibeli
berdasarkan batas minimum masing-masing bahan.

Berikut rancangan UI/UX untuk tampilan Aplikasi (Link Figma: https://www.figma.com/design/Ujt2xQd7nFF4gGFCLfCWl5/GAMIKU---STOK-APP?node-id=0-1&t=eZvqldQOMjUNL6yK-1).

---

## 📁 TAMPILAN & FITUR APLIKASI
  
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

## 📁 STRUKTUR FOLDER



---

## 📁 TEKNOLOGI

<p>

<img src="https://img.shields.io/badge/REACT-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"/>
<img src="https://img.shields.io/badge/JAVASCRIPT-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black"/>
<img src="https://img.shields.io/badge/VITE-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
<img src="https://img.shields.io/badge/TAILWIND%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white"/>
<img src="https://img.shields.io/badge/SUPABASE-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white"/>
<img src="https://img.shields.io/badge/STATE%20MANAGEMENT-React%20Hooks-blueviolet?style=for-the-badge"/>
<img src="https://img.shields.io/badge/NAVIGATION-State%20Based%20Tabs-blue?style=for-the-badge"/>
<img src="https://img.shields.io/badge/ENV-Vite%20Env-yellow?style=for-the-badge"/>

Berikut adalah teknologi utama yang digunakan dalam pengembangan aplikasi **GAMIKU**:

### 1. Frontend & Bahasa Pemrograman

- **React**  
  Library utama untuk membangun tampilan aplikasi (UI) berbasis komponen.

- **JavaScript (JSX)**  
  Bahasa pemrograman untuk mengatur logika aplikasi dan menghubungkan tampilan dengan data.

- **Vite**  
  Build tool untuk menjalankan server pengembangan dan membuat versi produksi.

- **Tailwind CSS**  
  Framework CSS untuk membuat tampilan yang rapi dan responsif.

--- 

### 2. Backend & Database

- **Supabase (Backend-as-a-Service)**  
  Digunakan sebagai backend aplikasi, meliputi:
  - **Database (PostgreSQL)** untuk menyimpan data bahan baku dan catatan stok harian
  - **Database View** untuk menampilkan stok terkini dan daftar belanja
  - **Authentication** untuk pendaftaran, login, dan pengelolaan akun

---

### 3. State & Data Management

- **React Hooks**  
  `useState`, `useEffect`, `useMemo`, `useCallback`, dan `useRef` digunakan untuk mengelola data dan perubahan tampilan.

---

### 4. Konfigurasi & Keamanan

- **Environment Variables (Vite)**  
  URL dan publishable key Supabase disimpan di file `.env`, sehingga tidak ditulis langsung di dalam kode.

---

### 5. Library & Fitur Pendukung

- **Lucide React**: Ikon antarmuka
- **Intl API**: Format tanggal Indonesia
- **Blob API**: Unduh laporan CSV
- **Clipboard API**: Salin daftar belanja
- **Google Fonts**: Font Plus Jakarta Sans dan Montserrat
- **ESLint**: Memeriksa kualitas kode

---

### 6. Arsitektur Aplikasi

Kode dipisahkan sesuai folder:
- **pages**: Halaman aplikasi
- **components**: Komponen yang dapat dipakai ulang
- **services**: Pengolahan data stok ke Supabase
- **utils**: Fungsi bantu
- **lib**: Konfigurasi koneksi Supabase

</p>

---


