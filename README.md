# Template Web App: Iuran Bulanan (Contoh Iuran Bulanan Wisata Berastagi)

Aplikasi web *full-stack* berbasis **Google Apps Script** dan **Google Sheets** untuk mengelola iuran liburan secara transparan. Aplikasi ini memiliki dua antarmuka: **Halaman Publik** (untuk melihat siapa yang sudah/belum bayar) dan **Admin Dashboard** (untuk menginput dan mengedit data).

## Fitur Utama

### Admin Dashboard (`?page=admin`)
- **Tanpa Password (By Design):** Akses cepat. *(Catatan: Disarankan untuk mengatur akses "Only Myself" atau "Anyone with Google Account" saat deploy untuk keamanan).*
- **Manajemen Peserta:** Tambah, edit nama, dan hapus peserta. Jika nama diedit, riwayat iurannya otomatis ikut berubah.
- **Input Iuran Fleksibel:** Pilih bulan (Januari-Desember) dan tahun secara terpisah.
- **Format Rupiah Otomatis:** Kolom besaran iuran otomatis memformat angka dengan titik ribuan (contoh: `100.000`) saat diketik.
- **Edit & Hapus Iuran:** Bisa memperbaiki data yang salah input atau menghapusnya.
- **Notifikasi Responsif:** Pop-up konfirmasi (berhasil/gagal) muncul tepat di bawah tombol form, serta notifikasi *toast* melayang untuk aksi hapus.
- **Desain Modern:** Tampilan berbasis *Card* dan *Modal* yang bersih, tidak kaku, dan responsif di HP maupun PC.

### 🌐 Halaman Pengunjung (`/`)
- **Total Terkumpul:** Menampilkan total uang yang sudah masuk secara keseluruhan.
- **Status Per Bulan:** Daftar kartu yang menunjukkan status "Lunas" atau "Belum Lunas" untuk setiap bulan yang ada di database.
- **Transparansi:** Menampilkan daftar nama yang **Sudah Bayar** (beserta nominal) dan yang **Belum Bayar** di bulan tersebut.

## Teknologi yang Digunakan
- **Backend:** Google Apps Script (JavaScript V8)
- **Database:** Google Sheets API (Spreadsheet)
- **Frontend:** HTML5, CSS3 (Custom Properties, Flexbox, Grid), Vanilla JavaScript
- **Font:** Plus Jakarta Sans (via Google Fonts)

## 📂 Struktur File

```text
📦 root
 ┣ 📜 Code.gs          # Logika backend, routing, dan koneksi ke Google Sheets
 ┣ 📜 Admin.html       # Tampilan dan logika frontend untuk Admin Dashboard
 ┣ 📜 Visitor.html     # Tampilan dan logika frontend untuk halaman publik
 ┗ 📜 Styles.html      # Kumpulan CSS global (dipakai oleh Admin & Visitor)
 ```
 

## Panduan Deployment (Langkah demi Langkah)

Ikuti panduan ini untuk mengonlinekan aplikasi Anda ke Google Web App.

### Langkah 1: Persiapan File di Google Apps Script
1. Buka [Google Apps Script](https://script.google.com/) di browser Anda. Pastikan Anda login dengan akun Google yang akan digunakan sebagai *host* database.
2. Klik tombol **"New Project"** (Proyek Baru).
3. Ganti nama proyek (misal: *Iuran Brastagi 2027*) dengan mengklik tulisan "Untitled project" di pojok kiri atas.
4. **Salin semua kode dari repositori ini:**
   - Buka file `Code.gs` di editor Apps Script, hapus isinya, lalu *paste* kode dari file `Code.gs` di repositori Anda.
   - Klik ikon **+** di sebelah tulisan *Files* (panel kiri), pilih **HTML**.
   - Beri nama file tersebut **`Admin`** (tanpa `.html`). *Paste* kode dari `Admin.html`.
   - Ulangi langkah di atas untuk membuat file **`Visitor`** dan **`Styles`**.
5. Klik ikon 💾 (Simpan) atau tekan `Ctrl + S` / `Cmd + S`.

### Langkah 2: Proses Deploy
1. Di pojok kanan atas editor Apps Script, klik tombol **Deploy** > **New deployment**.
2. Klik ikon **Gerigi (⚙️)** di samping tulisan "Select type", lalu pilih **Web app**.
3. Isi konfigurasi deployment sebagai berikut:
   - **Description:** (Opsional) Misal, "Rilis Versi 1.0".
   - **Execute as:** Pilih **Me (email Anda)**. *(Ini wajib agar Apps Script bisa membuat dan mengakses Google Sheets di Drive Anda).*
   - **Who has access:** 
     - Pilih **Anyone** jika ingin halaman pengunjung bisa diakses publik tanpa login.
     - Pilih **Anyone with Google account** atau **Only myself** jika Anda ingin membatasi akses.
4. Klik **Deploy**.

### Langkah 3: Otorisasi Izin
1. Saat pertama kali deploy, Google akan meminta otorisasi. Klik **Authorize access**.
2. Pilih akun Google yang sama dengan langkah 1.
3. Akan muncul peringatan "Google hasn’t verified this app". Klik **Advanced** di kiri bawah, lalu klik **Go to [Nama Proyek] (unsafe)**.
4. Klik **Allow** (Izinkan) untuk memberikan akses baca/tulis ke Google Sheets.

### Langkah 4: Mengakses Aplikasi
Setelah proses deploy selesai, Anda akan mendapatkan sebuah **Web app URL** (berakhiran `/exec`). **Copy URL tersebut.**
- **Halaman Pengunjung:** Buka URL tersebut di tab baru.
- **Halaman Admin:** Tambahkan `?page=admin` di belakang URL.
  - Contoh: `https://script.google.com/macros/s/xxxxxxxxxxxx/exec?page=admin`

*(Catatan: Saat pertama kali dibuka, script akan otomatis membuat file Spreadsheet baru bernama **"DB Iuran Liburan Brastagi"** di Google Drive Anda. Semua data akan disimpan di sana).*

### 🔄 Cara Update Aplikasi (Jika Ada Perubahan Kode)
Jika Anda mengubah kode di repositori ini dan ingin memperbaruinya di Web App:
1. *Copy* kode terbaru ke editor Apps Script.
2. Klik **Deploy** > **Manage deployments**.
3. Klik ikon **Pensil (Edit)** di deployment yang sedang aktif.
4. Pada bagian **Version**, pilih **New version**.
5. Klik **Deploy**. *(URL Web App Anda akan tetap sama).*

---

## 🗄️ Cara Kerja Database

Saat aplikasi pertama kali dijalankan, script akan otomatis membuat file Spreadsheet baru bernama **"DB Iuran Liburan Brastagi"** di Google Drive Anda (di bawah akun yang men-deploy). 
- **Sheet `Peserta`:** Menyimpan daftar nama (Kolom: `Nama`).
- **Sheet `Iuran`:** Menyimpan riwayat pembayaran (Kolom: `ID`, `Nama`, `Bulan` (YYYY-MM), `Besaran`, `Timestamp`).

Jika Anda ingin memindahkan database ke Spreadsheet lain yang sudah ada, buka **Project Settings** (ikon gerigi di Apps Script) > **Script Properties**, lalu tambahkan properti `SPREADSHEET_ID` dan isi dengan ID Spreadsheet Anda.

## 🤝 Kontribusi
Proyek ini dibuat untuk kebutuhan pribadi, namun Anda dipersilakan untuk melakukan *fork*, memodifikasi, atau menggunakan kode ini untuk kegiatan liburan Anda sendiri.

---