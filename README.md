# <p align="center"> GAMIKU | APLIKASI PENCATATAN STOK BAHAN BAKU

## <p align="center"> Project CAPSTONE ASAH by Dicoding



## Anggota Tim

| Deny Candra Kasuma | Aliyah Azzah Sekedang | Franklyn Galvin Lodo | Zidan Daffa Ramadhan | Muhammad Nur Alfian | Dwi Santoso |
|:------------------:|:---------------------:|:--------------------:|:--------------------:|:-------------------:|:-----------:|
| FS269B6Y0425       | FS269B6X0151          | FS269B6Y0637         | DS269B6Y1832         | DS269B6Y1218        | AE466B6Y0486 |


## 📁 DESKRIPSI APLIKASI

> Stok rapi, dapur lancar!

GAMIKU adalah aplikasi web untuk mencatat dan memantau stok bahan baku
harian pada operasional dapur. Pengguna dapat mencatat stok masuk dan
terpakai, melihat sisa stok, serta mengetahui bahan yang perlu dibeli
berdasarkan batas minimum masing-masing bahan.

Rancangan UI/UX untuk tampilan Aplikasi (Link Figma: https://www.figma.com/community/file/1713171680877078197).

---

## 📁 TAMPILAN & FITUR APLIKASI
  
### 1. SplashPage

Halaman pembuka berisi logo GAMIKU, slogan singkat, dan bar _loading_ selagi aplikasi memeriksa sesi login.
  
<img width="345" height="748" alt="image" src="https://github.com/user-attachments/assets/e2262170-a680-49fe-8dc1-84face9a7dee" />

---

### 2. AuthPage

#### a. Masuk (Login)

<img width="342" height="743" alt="image" src="https://github.com/user-attachments/assets/ca4fd004-6480-406f-8303-f9a3b91b579b" />

- Login menggunakan email dan kata sandi.
- Tombol ikon mata untuk menampilkan atau menyembunyikan kata sandi.
- Pilihan **Ingat email saya** agar email terisi otomatis.

Ketika berhasil masuk, akan muncul notifikasi.

<img width="346" height="72" alt="image" src="https://github.com/user-attachments/assets/d143a1c9-714a-4766-878b-cdca649d02fd" />

#### Validasi Input

<table>
  <tr>
    <th width="55%" align="center">Penjelasan Validasi</th>
    <th width="45%" align="center">Tampilan</th>
  </tr>
  <tr>
    <td valign="top">
      <b>Email dan Kata Sandi</b>
      <ul>
        <li>Email wajib diisi dengan format yang benar.</li>
        <li>Kata sandi wajib diisi.</li>
        <li>Jika akun tidak cocok, muncul pesan <b>Email atau kata sandi salah.</b></li>
      </ul>
    </td>
    <td align="center" valign="middle">
      <img width="347" height="111" alt="Validasi masuk 1" src="https://github.com/user-attachments/assets/24e2acca-5d65-46ab-9cf7-71d13233def2" /><br/>
      <img width="346" height="96" alt="Validasi masuk 2" src="https://github.com/user-attachments/assets/398d3e8d-b732-4631-9dee-49390321a55d" />
    </td>
  </tr>
</table>


#### b. Daftar (Register)

<img width="345" height="757" alt="image" src="https://github.com/user-attachments/assets/4d564057-c901-4bea-ae75-4266cf7309d6" />

- Mengisi nama lengkap, email, kata sandi, dan ulangi kata sandi.
- Daftar syarat kata sandi berubah hijau saat terpenuhi.
- Pesan kesalahan muncul di bawah isian yang belum sesuai.

#### Validasi Input

<table>
  <tr>
    <th width="55%" align="center">Penjelasan Validasi</th>
    <th width="45%" align="center">Tampilan</th>
  </tr>

  <tr>
    <td valign="top">
      <b>Nama Lengkap</b>
      <ul>
        <li>Wajib diisi. Pesan: <i>Nama lengkap wajib diisi.</i></li>
        <li>Tidak boleh mengandung angka. Pesan: <i>Nama tidak boleh mengandung angka.</i></li>
        <li>Huruf saja, tanda baca tidak di awal. Pesan: <i>Gunakan huruf saja. Tanda baca tidak boleh di awal.</i></li>
        <li>Minimal 3 huruf. Pesan: <i>Nama minimal 3 huruf.</i></li>
        <li>Huruf sama tidak berulang 3 kali. Pesan: <i>Huruf yang sama tidak boleh berulang 3 kali.</i></li>
      </ul>
    </td>
    <td align="center" valign="middle">
      <img width="343" height="107" alt="Validasi nama 1" src="https://github.com/user-attachments/assets/74a637a5-b739-4fce-b32c-cd585f21c833" /><br/>
      <img width="345" height="102" alt="Validasi nama 2" src="https://github.com/user-attachments/assets/addd1a84-7e13-469e-b463-ac26585a8033" /><br/>
      <img width="348" height="107" alt="Validasi nama 3" src="https://github.com/user-attachments/assets/f1669769-c80c-4a3d-b009-ef7014d52d80" />
    </td>
  </tr>

  <tr>
    <td valign="top">
      <b>Email</b>
      <ul>
        <li>Wajib diisi. Pesan: <i>Email wajib diisi.</i></li>
        <li>Format benar, maksimal 254 karakter. Pesan: <i>Format email tidak valid, contoh: nama@email.com.</i></li>
      </ul>
    </td>
    <td align="center" valign="middle">
      <img width="347" height="106" alt="Validasi email 1" src="https://github.com/user-attachments/assets/edf0dbbf-94ef-4529-9237-6acc2e624f59" /><br/>
      <img width="343" height="95" alt="Validasi email 2" src="https://github.com/user-attachments/assets/25a67b2a-95db-4a95-b575-264003e9a02e" />
    </td>
  </tr>

  <tr>
    <td valign="top">
      <b>Kata Sandi</b>
      <ul>
        <li>Wajib diisi. Pesan: <i>Kata sandi wajib diisi.</i></li>
        <li>Minimal 8 karakter, huruf besar, huruf kecil, angka, tanpa spasi. Pesan: <i>Kata sandi belum memenuhi syarat.</i></li>
        <li>Tidak memuat nama email (bagian sebelum @, minimal 3 karakter). Pesan: <i>Kata sandi tidak boleh memuat nama email Anda.</i></li>
      </ul>
    </td>
    <td align="center" valign="middle">
      <img width="347" height="97" alt="Validasi kata sandi 1" src="https://github.com/user-attachments/assets/2a37d057-98b4-43e4-b30b-d6626bcc0889" /><br/>
      <img width="342" height="86" alt="Validasi kata sandi 2" src="https://github.com/user-attachments/assets/91d6639d-8651-4ed3-8a61-1df04d89ade9" />
    </td>
  </tr>

  <tr>
    <td valign="top">
      <b>Ulangi Kata Sandi</b>
      <ul>
        <li>Wajib diisi. Pesan: <i>Ulangi kata sandi Anda.</i></li>
        <li>Sama dengan kata sandi. Pesan: <i>Kata sandi tidak sama.</i></li>
      </ul>
    </td>
    <td align="center" valign="middle">
      <img width="341" height="97" alt="Validasi ulangi kata sandi 1" src="https://github.com/user-attachments/assets/487a7159-15fe-47f2-bba0-54f7f8c4f520" /><br/>
      <img width="346" height="102" alt="Validasi ulangi kata sandi 2" src="https://github.com/user-attachments/assets/a3558719-ebce-4951-898d-d04cc476f5d7" />
    </td>
  </tr>

  <tr>
    <td colspan="2">
      <b>Pencegahan saat mengetik:</b> angka dan simbol tidak bisa dimasukkan ke nama (maksimal 50 karakter), spasi ganda dirapikan, spasi pada email dihapus, dan kata sandi dibatasi 72 karakter.<br/><br/>
      Pesan muncul setelah kolom ditinggalkan atau tombol ditekan. Saat tombol ditekan, kursor diarahkan ke kolom pertama yang salah.
    </td>
  </tr>
</table>
 
---

### 3. BerandaPage

<img width="343" height="752" alt="image" src="https://github.com/user-attachments/assets/b698f8b8-a920-4cf7-b172-e30dcf4b1e96" />

#### a. Navbar/Banner

Berisi logo dan nama aplikasi, tombol **Refresh** untuk memuat ulang data, serta tombol **Profile** untuk membuka pengaturan.

<img width="347" height="76" alt="image" src="https://github.com/user-attachments/assets/59901960-c650-49b6-8cae-eff2f2d3367f" />

#### b. Header

Kalimat sapa kepada pengguna dengan tombol **Catat Stok** sebagai navigasi pintasan untuk ke form pencatatan.

<img width="345" height="176" alt="image" src="https://github.com/user-attachments/assets/009be3ef-64a1-40fe-abd8-88dfa4b572c1" />

#### c. Statistik Stok & Peringatan

<img width="346" height="100" alt="image" src="https://github.com/user-attachments/assets/9cfb1b0e-54a3-472f-a425-724528a7c379" />

Menampilkan **Total Bahan**, **Stok Aman**, dan **Stok Menipis**. Setiap kartu dapat ditekan untuk memfilter daftar stok di bawahnya.

<img width="346" height="140" alt="image" src="https://github.com/user-attachments/assets/39c3dc87-afb6-4b96-ab9f-bca733e9b22d" />

Daftar bahan yang berada di bawah batas minimum. Tombol **+ Stok** membuka form dengan mode stok masuk.

#### e. Thumbnail Stok Bahan Baku

<img width="346" height="503" alt="image" src="https://github.com/user-attachments/assets/6eb8f37b-5e02-4797-b001-1eb5c8cfac4e" />

Ringkasan maksimal lima bahan beserta sisa stok, tanggal pembaruan, batas minimum, dan bar indikator (hijau = aman, merah = menipis). Tekan bahan untuk mencatat stok, atau **Lihat Selengkapnya** untuk membuka halaman Stok.
 
#### f. Bottom Bar

<img width="342" height="45" alt="image" src="https://github.com/user-attachments/assets/4e6eea36-e030-40de-b233-574b738f831e" />

Navigasi utama menuju halaman **Beranda**, **Stok**, **Belanja**, dan **Riwayat**. Menu yang aktif ditandai berwarna merah.

---

### 4. CatatStokPage

#### a. Tombol Aksi dan Daftar Bahan

<img width="342" height="748" alt="image" src="https://github.com/user-attachments/assets/b1b86cc4-9cd6-48c7-a090-4b17d7b97818" />

- Tombol **Catat Stok** dan **Tambah Bahan**.
- Pencarian nama bahan serta filter **Semua**, **Menipis**, dan **Aman**.
- Setiap bahan memiliki tombol edit dan hapus.
 
#### b. Form Catat Stok

<img width="347" height="750" alt="image" src="https://github.com/user-attachments/assets/9e0ad8f4-6698-48d7-87be-72e052ebfc42" />
 
- Memilih bahan dan tanggal pencatatan.
- Memilih mode **Stok Masuk** atau **Stok Terpakai**.
- Stok awal terisi otomatis dan estimasi sisa dihitung langsung.
- Penyimpanan ditolak jika jumlah terpakai melebihi stok.
 
#### c. Form Tambah / Edit Bahan

<img width="348" height="752" alt="image" src="https://github.com/user-attachments/assets/aab11ac7-1837-41ab-b58c-d32ebdf632db" />

<img width="346" height="752" alt="image" src="https://github.com/user-attachments/assets/745f82ef-c221-4dc8-b08a-0696bf9e7cce" />

Mengisi nama bahan, satuan, dan batas minimum stok. Nama bahan yang sama tidak dapat didaftarkan dua kali.
 
#### d. Konfirmasi Hapus

<img width="345" height="260" alt="image" src="https://github.com/user-attachments/assets/b92e4409-9fb9-4351-bd2f-3758f63a25d3" />

Dialog konfirmasi untuk mencegah bahan terhapus tanpa sengaja.
 
---
 
### 6. DaftarBelanjaPage

Berisi bahan yang berada di bawah batas minimum beserta jumlah kekurangannya.
 
<img width="345" height="750" alt="image" src="https://github.com/user-attachments/assets/bcd2a9fe-b3b0-469a-840d-1d47adf69efa" />

#### a. Bahan dapat dicentang sebagai **Sudah Dibeli**, dilengkapi bar progres.

<img width="343" height="307" alt="image" src="https://github.com/user-attachments/assets/17568179-4545-4336-8183-09e2bc43ade0" />

#### b. Tombol **Salin Daftar** menyalin daftar yang belum dibeli.

<img width="343" height="67" alt="image" src="https://github.com/user-attachments/assets/1c546659-4a79-4c5d-b194-77a73fbfd5c9" />

<img width="346" height="71" alt="image" src="https://github.com/user-attachments/assets/3db8b7d9-f629-45a1-9d74-25b2d072469a" />

#### c. Tombol **Catat Masuk** membuka form stok masuk.

<img width="133" height="91" alt="image" src="https://github.com/user-attachments/assets/e671b8d0-0ac5-418f-82a4-4e6fce198893" />
 
---
 
### 7. RiwayatPage
 
<img width="346" height="747" alt="image" src="https://github.com/user-attachments/assets/754e20ef-094e-4aaf-84a8-c3b7552d162c" />

#### a. Filter periode: semua, hari ini, 7 hari, bulan ini, atau tanggal pilihan.

<img width="347" height="180" alt="image" src="https://github.com/user-attachments/assets/57137515-05bb-4426-8130-b24407ee7686" />

#### b. Total masuk, terpakai, dan sisa saat ini dikelompokkan per satuan.

<img width="347" height="166" alt="image" src="https://github.com/user-attachments/assets/3e2c56ba-8641-4bd5-ba03-feaaae4c207b" />

#### c. Tombol **Unduh CSV** untuk menyimpan laporan sesuai periode.

<img width="706" height="187" alt="image" src="https://github.com/user-attachments/assets/ed1c4586-814c-48ab-a354-e863f889cc62" />

---
 
### 8. PengaturanPage

#### a. Menu Akun
 
Berisi menu **Profil dan keamanan** serta tombol **Keluar**.

<img width="342" height="752" alt="image" src="https://github.com/user-attachments/assets/8933d016-ba13-4ca4-befe-9a6651b7dc2a" />

#### b. Profil dan Keamanan
 
Mengubah nama lengkap dan kata sandi, dengan dialog konfirmasi sebelum perubahan disimpan.

<img width="343" height="751" alt="image" src="https://github.com/user-attachments/assets/4f0c844e-2cef-4cb9-96a1-f3ac2d618194" />

---
</details>

<details>
<summary><h2>📁 TEKNOLOGI</h2></summary>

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
</details>


