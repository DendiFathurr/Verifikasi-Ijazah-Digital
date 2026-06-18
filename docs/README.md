# VeriChain — Sistem Validasi Keaslian Ijazah Digital

> Aplikasi web berbasis **React + Vite** untuk memverifikasi keaslian ijazah melalui teknologi **Blockchain**. Dokumen yang diunggah akan dicocokkan hash-nya dengan Smart Contract yang tercatat di jaringan blockchain.

---

## Daftar Isi

- [Gambaran Umum](#gambaran-umum)
- [Tech Stack](#tech-stack)
- [Prasyarat](#prasyarat)
- [Instalasi & Menjalankan](#instalasi--menjalankan)
- [Struktur Folder](#struktur-folder)
- [Arsitektur Aplikasi](#arsitektur-aplikasi)
- [Komponen](#komponen)
- [Integrasi MetaMask](#integrasi-metamask)
- [Design System](#design-system)
- [Pengembangan Lanjutan](#pengembangan-lanjutan)
- [Lisensi](#lisensi)

---

## Gambaran Umum

**VeriChain** adalah platform verifikasi ijazah digital yang memanfaatkan blockchain untuk menjamin keaslian dokumen akademik. Sistem ini memungkinkan:

- **Unggah dokumen** ijazah dalam format PDF atau JSON
- **Verifikasi hash** dokumen terhadap rekaman di Smart Contract
- **Koneksi wallet MetaMask** untuk autentikasi berbasis blockchain
- **Riwayat verifikasi** yang tercatat secara real-time dari blockchain

### Alur Kerja Verifikasi

```
┌──────────────┐     ┌──────────────────┐     ┌────────────────┐
│  Unggah File │────▶│  Hitung Hash     │────▶│  Cocokkan Hash │
│  (PDF/JSON)  │     │  Dokumen (SHA-256)│     │  di Blockchain │
└──────────────┘     └──────────────────┘     └───────┬────────┘
                                                      │
                                          ┌───────────┴───────────┐
                                          │                       │
                                    ┌─────▼─────┐          ┌─────▼─────┐
                                    │   VALID   │          │  INVALID  │
                                    │  (On-Chain)│          │ (Mismatch)│
                                    └───────────┘          └───────────┘
```

---

## Tech Stack

| Teknologi         | Versi    | Keterangan                              |
|-------------------|----------|-----------------------------------------|
| React             | ^19.2.6  | Library UI berbasis komponen            |
| Vite              | ^8.0.12  | Build tool & dev server                 |
| TailwindCSS       | ^4.3.1   | Utility-first CSS framework             |
| Material Symbols  | —        | Icon library dari Google                |
| Inter Font        | —        | Typography utama                        |
| JetBrains Mono    | —        | Font monospace untuk hash/address       |
| MetaMask (window.ethereum) | — | Wallet connector untuk Ethereum    |

---

## Prasyarat

Sebelum memulai, pastikan sudah terinstal:

- **Node.js** versi 18 atau lebih baru
- **npm** (bawaan Node.js)
- **MetaMask** browser extension (untuk fitur koneksi wallet)

---

## Instalasi & Menjalankan

### 1. Clone / Buka Project

```bash
cd ijazah_digital
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Jalankan Development Server

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173/`

### 4. Build untuk Production

```bash
npm run build
```

Hasil build akan tersedia di folder `dist/`.

### 5. Preview Production Build

```bash
npm run preview
```

---

## Struktur Folder

```
ijazah_digital/
├── docs/                              # 📄 Dokumentasi project
│   ├── README.md                      # Dokumen ini
│   ├── ARCHITECTURE.md                # Detail arsitektur & diagram
│   └── COMPONENTS.md                  # Referensi seluruh komponen
│
├── public/                            # Static assets
│   └── favicon.svg
│
├── src/
│   ├── main.jsx                       # Entry point React
│   ├── App.jsx                        # Root component + wallet state
│   ├── index.css                      # Tailwind config + design tokens
│   │
│   ├── components/
│   │   ├── layout/                    # Komponen tata letak
│   │   │   ├── Sidebar.jsx            # Navigasi samping
│   │   │   ├── Header.jsx             # Top bar + MetaMask button
│   │   │   └── Footer.jsx             # Footer
│   │   │
│   │   └── verification/             # Komponen fitur verifikasi
│   │       ├── DropZone.jsx           # Area upload drag & drop
│   │       ├── ModalOverlay.jsx       # Overlay modal reusable
│   │       ├── LoadingState.jsx       # Spinner saat cek blockchain
│   │       ├── SuccessResult.jsx      # Hasil verifikasi valid
│   │       ├── ErrorResult.jsx        # Hasil verifikasi gagal
│   │       └── RecentVerifications.jsx# Tabel riwayat verifikasi
│   │
│   └── pages/
│       └── VerificationPage.jsx       # Halaman utama verifikasi
│
├── index.html                         # HTML entry point
├── vite.config.js                     # Konfigurasi Vite + Tailwind
├── package.json                       # Dependencies & scripts
└── eslint.config.js                   # Konfigurasi ESLint
```

---

## Arsitektur Aplikasi

Lihat [ARCHITECTURE.md](./ARCHITECTURE.md) untuk diagram lengkap.

### Ringkasan Hierarki Komponen

```
App (wallet state)
├── Sidebar (navigasi)
├── Header (search, MetaMask button)
├── VerificationPage
│   ├── DropZone (upload file)
│   ├── ModalOverlay
│   │   ├── LoadingState
│   │   ├── SuccessResult
│   │   └── ErrorResult
│   └── RecentVerifications (tabel)
└── Footer
```

---

## Panduan Menu & Sistem Navigasi

Aplikasi ini menggunakan sistem **React State Tab Routing** yang membuat seluruh menu di Sidebar interaktif dan responsif secara instan tanpa me-refresh halaman. Berikut detail fungsionalitas dari setiap menu:

1. **🛡️ Verifikasi (Menu Utama)**
   * **Fungsi**: Halaman inti tempat pengguna/verifikator mengunggah berkas ijazah digital terenkripsi (`.pdf` atau `.json`).
   * **Interaksi**: Setelah berkas terunggah, tombol *Verifikasi Keaslian* akan memicu simulasi pengecekan hash pada Smart Contract blockchain.

2. **⏳ Riwayat**
   * **Fungsi**: Menampilkan rekaman pemeriksaan keaslian dokumen secara kronologis.
   * **Interaksi**: Jika belum ada ijazah yang diverifikasi, tabel otomatis menampilkan *Empty State* ("Belum ada riwayat verifikasi") dan menyembunyikan tombol aksi eksternal demi kebersihan antarmuka.

3. **🏫 Institusi**
   * **Fungsi**: Menampilkan daftar institusi akademis (Universitas/Sekolah Tinggi) yang tanda tangan digitalnya secara resmi telah diverifikasi (*verified*) dan didaftarkan di jaringan VeriChain.
   * **Interaksi**: Menampilkan status kosong (*Empty State*) dan petunjuk teknis pendaftaran institusi baru melalui fungsi smart contract sebelum ada institusi resmi terdaftar pada blockchain.

4. **💼 Dokumen Saya**
   * **Fungsi**: Menampilkan portofolio ijazah digital milik pribadi pengguna yang terikat langsung di alamat dompet blockchain-nya (*On-chain Certificates*).
   * **Interaksi**: Jika MetaMask belum terkoneksi, antarmuka akan menampilkan petunjuk untuk menghubungkan dompet terlebih dahulu. Jika sudah terkoneksi, sistem siap mencari data aset ijazah terkait.

5. **⚙️ Pengaturan**
   * **Fungsi**: Mengonfigurasi parameter sistem, memutuskan/menghubungkan alamat dompet blockchain, serta melihat rincian node RPC aktif.
   * **Interaksi**: Memudahkan pengujian dan monitoring alamat Smart Contract target serta status jaringan blockchain.

### Mengapa sebelumnya klik menu tidak memicu aksi?
Pada draf HTML statis awal, elemen navigasi menggunakan tautan konvensional (`href="#"`). Di React, hal ini telah digantikan dengan pembaruan dinamis `activeTab` state melalui *onClick event handler*, sehingga konten utama langsung berubah secara dinamis di bawah naungan `App.jsx`.

---

## Komponen

Lihat [COMPONENTS.md](./COMPONENTS.md) untuk dokumentasi lengkap setiap komponen beserta props.

---

---

## Integrasi Smart Contract & Verifikasi Kriptografi

Aplikasi ini terintegrasi langsung dengan Smart Contract di jaringan blockchain EVM melalui pustaka **Ethers.js**.

### Alamat Smart Contract
```
0x4cF1b118f6C3bF301E09b1BAac6b5Fa020A54b95
```

### Cara Kerja Verifikasi Nyata:
1. **Perhitungan Hash SHA-256**:
   * Setiap berkas PDF/JSON yang diunggah atau teks JSON yang ditempel dibaca secara biner oleh browser.
   * Browser menghitung sidik jari digital unik berkas tersebut menggunakan **Web Crypto API** (`crypto.subtle.digest('SHA-256', ...)`).
2. **Kueri Jaringan Blockchain**:
   * Sistem mendeteksi `window.ethereum` (MetaMask Provider) dan menginisiasi `ethers.BrowserProvider`.
   * Program melakukan query secara paralel ke Smart Contract `0x4cF1b...` menggunakan ABI fleksibel untuk mencocokkan hash dokumen tersebut.
3. **Hasil On-Chain**:
   * Jika hash ditemukan terdaftar, kontrak mengembalikan status valid serta rincian data nama mahasiswa, nomor seri, dan universitas penerbit.
   * Jika tidak cocok, dokumen ditolak dengan status **Tidak Valid / Terindikasi Manipulasi**.

---

## Integrasi MetaMask

### Cara Kerja

1. User mengklik tombol **"Connect MetaMask"** di Header
2. Aplikasi memeriksa ketersediaan `window.ethereum`
3. Jika MetaMask terinstal, memanggil `eth_requestAccounts`
4. Alamat wallet tersimpan di state `App.jsx`
5. Header menampilkan alamat terpotong (`0x1234...abcd`) + indikator hijau

### Kode Koneksi

```javascript
const accounts = await window.ethereum.request({
  method: 'eth_requestAccounts',
})
setWalletAddress(accounts[0])
```

### Status Koneksi

| Status         | Tampilan                                        |
|----------------|-------------------------------------------------|
| Belum connect  | Tombol purple gradient "Connect MetaMask"       |
| Sudah connect  | Badge dengan alamat terpotong + titik hijau     |
| MetaMask tidak ada | Alert: "MetaMask tidak terdeteksi"          |

---

## Design System

### Warna Utama

| Token           | Hex       | Kegunaan                         |
|-----------------|-----------|----------------------------------|
| `primary`       | `#6366f1` | Aksen utama, tombol, link        |
| `secondary`     | `#059669` | Status sukses, indikator aktif   |
| `error`         | `#ba1a1a` | Status gagal, peringatan         |
| `on-surface`    | `#0b1c30` | Teks utama                       |
| `background`    | `#f8f9ff` | Latar belakang halaman           |
| `surface-variant` | `#eef2ff` | Background elemen sekunder     |

### Tipografi

| Class               | Size  | Weight | Penggunaan              |
|---------------------|-------|--------|-------------------------|
| `text-headline-xl`  | 32px  | 700    | Judul halaman           |
| `text-headline-lg`  | 24px  | 600    | Judul section/card      |
| `text-body-md`      | 16px  | 400    | Teks body utama         |
| `text-body-sm`      | 14px  | 400    | Teks sekunder           |
| `text-label-bold`   | 12px  | 600    | Label, badge, caption   |
| `text-code-mono`    | 13px  | 400    | Hash, alamat wallet     |

### Animasi

| Class               | Durasi | Kegunaan                         |
|---------------------|--------|----------------------------------|
| `animate-spin-slow` | 2s     | Spinner loading blockchain       |
| `animate-fade-in`   | 0.3s   | Modal muncul                     |
| `animate-slide-up`  | 0.4s   | Hasil verifikasi muncul          |

---

## Pengembangan Lanjutan

### TODO — Integrasi Blockchain Nyata

- [ ] Deploy Smart Contract untuk penyimpanan hash ijazah ke Mainnet
- [x] Integrasi Web3.js / ethers.js untuk membaca data dari Smart Contract
- [x] Implementasi SHA-256 hashing untuk dokumen yang diunggah
- [ ] Menampilkan data verifikasi nyata secara persistent di tabel `RecentVerifications`
- [ ] Tambahkan event listener untuk account/chain change di MetaMask

### TODO — Fitur Tambahan

- [ ] Halaman Riwayat (History) — daftar lengkap semua verifikasi
- [ ] Halaman Institusi — daftar universitas terdaftar
- [ ] Halaman Dokumen Saya — ijazah milik user yang terkoneksi
- [ ] Dark mode
- [ ] Responsive layout untuk mobile (sidebar → hamburger menu)
- [ ] Export hasil verifikasi ke PDF

---

## Lisensi

© 2024 VeriChain Protocol. All rights reserved.
