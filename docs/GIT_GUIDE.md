# Panduan Penggunaan Git & GitHub
## Verifikasi Ijazah Digital

Dokumen ini memandu Anda dalam melakukan manajemen versi kode proyek menggunakan Git serta langkah-langkah untuk mengunggah (*push*) pembaruan kode ke repositori GitHub resmi.

---

## 🚀 Langkah Push Pertama (Inisialisasi Awal)

Berikut adalah urutan perintah yang berhasil dilakukan untuk menginisialisasi repositori lokal dan menghubungkannya dengan GitHub:

### 1. Inisialisasi Repositori Git Lokal
Jalankan perintah ini sekali untuk mengaktifkan pelacakan Git di folder proyek Anda:
```bash
git init
```

### 2. Hubungkan ke Repositori GitHub (Remote)
Hubungkan repositori lokal di komputer Anda ke alamat repositori online di GitHub:
```bash
git remote add origin https://github.com/DendiFathurr/Verifikasi-Ijazah-Digital.git
```
> [!NOTE]  
> Jika sebelumnya sudah pernah ditambahkan dan ingin memperbarui alamat URL-nya, gunakan perintah:  
> `git remote set-url origin https://github.com/DendiFathurr/Verifikasi-Ijazah-Digital.git`

### 3. Setel Nama Branch Utama
Mengubah nama branch default menjadi `main` sesuai standar modern GitHub:
```bash
git branch -M main
```

### 4. Tambahkan Semua File ke Staging Area
Kumpulkan semua file perubahan agar siap untuk disimpan (commit):
```bash
git add .
```

### 5. Buat Commit Pertama
Beri pesan penanda untuk perubahan pertama Anda:
```bash
git commit -m "feat: Nambihan Fe"
```

### 6. Push Kode ke GitHub
Unggah kode lokal Anda ke cabang utama (`main`) di GitHub:
```bash
git push -u origin main
```

---

## 🔄 Cara Melakukan Pembaruan di Masa Depan

Jika di kemudian hari Anda melakukan perubahan pada kode program (misalnya mengedit desain atau mengubah fungsionalitas smart contract), Anda hanya perlu menjalankan 3 perintah sederhana berikut untuk memperbarui kode Anda di GitHub:

### Langkah 1: Kumpulkan Perubahan Baru
```bash
git add .
```

### Langkah 2: Buat Commit Baru dengan Deskripsi Perubahan
```bash
git commit -m "feat: deskripsi singkat perubahan Anda"
```

### Langkah 3: Push Pembaruan ke GitHub
```bash
git push
```

---

## 🛠️ Tips & Troubleshooting

### Mengubah Akun / Mengatasi Masalah Hak Akses
Jika saat melakukan `git push` Anda mengalami kendala autentikasi (permission denied), Anda dapat melakukan salah satu opsi berikut:
1. Pastikan Anda masuk ke akun GitHub yang memiliki hak akses (*collaborator/owner*) ke repositori `DendiFathurr/Verifikasi-Ijazah-Digital`.
2. Hapus kredensial Git lama di Windows melalui **Control Panel** > **User Accounts** > **Credential Manager** > **Windows Credentials**, lalu cari data terkait `github.com` dan hapus. Setelah itu, coba `git push` kembali agar diminta login ulang via browser.
