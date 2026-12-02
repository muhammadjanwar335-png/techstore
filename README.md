# TECHSTORE – Computer & Laptop Accessories
> **Sistem Informasi Penjualan dan Pengadaan Aksesoris Komputer & Laptop Modern Minimalist (Tanpa Database / Zero Backend)**

Project ini dibangun dengan standar presentasi profesional tugas kuliah menggunakan **HTML5, CSS3 (Bootstrap 5.3), dan Vanilla JavaScript** dengan media penyimpanan **LocalStorage**. Website dapat dibuka langsung melalui browser (Google Chrome, Microsoft Edge, Mozilla Firefox) cukup dengan membuka file `index.html` secara langsung (`file:///`) tanpa memerlukan web server lokal (Apache/XAMPP), PHP, Supabase, maupun MySQL.

---

## 🎨 Palet Warna & Desain (Modern Minimalist)

Sesuai spesifikasi desain:
- **Navy Blue (`#202B3C`)** : Warna primer navbar, kartu utama hero, dan sidebar.
- **Off White (`#F8F9FA`)** : Warna latar belakang halaman.
- **Light Gray (`#E9EDF2`)** : Warna latar kartu aksesoris, badge, dan kontainer kontras.
- **Steel Blue (`#52749A`)** : Aksen tombol sekunder, link aktif, dan elemen interaktif.
- **Charcoal (`#252B33`)** : Warna teks utama dan kontras kartu gelap.
- **Gray (`#77808C`)** : Warna teks sekunder, subtitle, dan border tipis.
- **Tipografi** : Plus Jakarta Sans (Google Fonts) & Font Awesome / Bootstrap Icons.

---

## 👥 3 Aktor Utama & Akun Demo

Sistem autentikasi dilengkapi tombol **Quick Demo Login (1-Click)** di halaman `login.html`:

| Aktor / Role | Email / Username | Password | Halaman Dashboard |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@techstore.com` atau `admin` | `admin123` | `pages/admin/dashboard.html` |
| **Customer** | `customer@techstore.com` atau `customer` | `customer123` | `pages/customer/dashboard.html` |
| **Supplier** | `supplier@techstore.com` atau `supplier` | `supplier123` | `pages/supplier/dashboard.html` |

> *Catatan: Data akun disimpan aman pada LocalStorage peramban dan tidak menimpa akun baru yang didaftarkan melalui form registrasi.*

---

## 🔄 Alur Lengkap Fitur Pengadaan Mitra Supplier (8 Status)

Sistem mengintegrasikan siklus hidup pengadaan barang antara Supplier dan Admin melalui 8 tahapan terstruktur:

1. **`Menunggu Review`** : Supplier mengajukan penawaran barang aksesoris baru (spesifikasi, jumlah, foto, dan harga tawaran per unit).
2. **`Sedang Ditinjau`** : Admin membuka berkas penawaran dan melakukan verifikasi kelayakan produk.
3. **`Negosiasi`** : Admin dapat mengajukan tawaran balik harga (counter-offer price) beserta catatan. Supplier dapat **Menerima** atau **Menolak** harga negosiasi tersebut.
4. **`Disetujui`** : Kesepakatan harga tercapai. Supplier diinstruksikan mengirimkan fisik barang ke gudang TechStore.
5. **`Ditolak`** : Penawaran ditolak karena tidak memenuhi kriteria / negosiasi tidak disepakati.
6. **`Barang Diterima`** : Fisik barang diverifikasi tiba di gudang oleh Admin. **Sistem secara otomatis menambah kuantitas stok produk ke katalog penjualan TechStore**.
7. **`Menunggu Pembayaran`** : Pengadaan diteruskan ke antrean finance untuk persiapan pencairan dana ke rekening bank supplier.
8. **`Sudah Dibayar`** : Admin mengonfirmasi transfer dana ke rekening bank supplier. **Sistem secara otomatis mencatat pengeluaran pengadaan (HPP) ke dalam Laporan Keuangan Finansial**.

---

## 📊 Integrasi Laporan Keuangan Dinamis

Pada menu **Laporan Keuangan Admin** (`pages/admin/reports.html`), sistem menghitung laba rugi secara otomatis dan real-time:
$$\text{Laba Kotor Bersih} = \text{Total Penjualan Customer} - \text{Total Biaya Pengadaan Supplier}$$
- Menampilkan grafik tren keuangan bulanan (menggunakan Chart.js).
- Menyediakan tombol cetak laporan bersih berskala A4 (`window.print()`).

---

## 🧾 Modul Invoice & Struk Kasir

Tersedia dua format dokumen transaksi yang siap cetak:
1. **Invoice Standar A4** (`invoice/index.html?orderId=...`) : Dokumen resmi dilengkapi rincian biaya, alamat pengiriman, status pembayaran, serta stempel QR verifikasi.
2. **Struk Kasir Thermal POS** (`invoice/struk.html?orderId=...`) : Format thermal roll 80mm/58mm dengan font monospace, separator garis putus-putus, dan simulasi barcode.

---

## 📂 Struktur Folder Proyek

```text
techstore/
├── index.html                   # Halaman beranda (12 kategori & produk unggulan)
├── login.html                   # Portal login multi-aktor (1-click demo buttons)
├── register.html                # Form registrasi Customer & Mitra Supplier
├── product-detail.html          # Detail produk aksesoris & tombol beli
├── README.md                    # Dokumentasi lengkap proyek
│
├── auth/
│   ├── login.html               # Redirector kompatibilitas lama
│   └── register.html            # Redirector registrasi lama
│
├── invoice/
│   ├── index.html               # Cetak Invoice A4
│   └── struk.html               # Cetak Struk Kasir Thermal POS (80mm)
│
├── pages/
│   ├── admin/
│   │   ├── dashboard.html       # Statistik eksekutif & grafik tren finansial
│   │   ├── products.html        # CRUD manajemen katalog & stok aksesoris
│   │   ├── categories.html      # Manajemen 12 master kategori
│   │   ├── supplier-submissions.html # Hub eksekusi pengadaan 8 status
│   │   ├── suppliers.html       # Direktori mitra supplier & rekening bank
│   │   ├── customers.html       # Data pelanggan & histori belanja
│   │   ├── transactions.html    # Manajemen pesanan & update status kirim
│   │   └── reports.html         # Laporan laba kotor & ekspor PDF
│   │
│   ├── customer/
│   │   ├── dashboard.html       # Ringkasan belanja & shortcut pesanan
│   │   ├── products.html        # Katalog lengkap dengan filter kategori & sortir harga
│   │   ├── cart.html            # Keranjang interaktif & kupon promo
│   │   ├── checkout.html        # Alamat kirim, ekspedisi (JNE/SiCepat), & metode bayar
│   │   ├── payment.html         # Instruksi QRIS otomatis & transfer Virtual Account
│   │   ├── history.html         # Riwayat pesanan & tombol cetak struk
│   │   └── profile.html         # Manajemen profil & alamat pengiriman
│   │
│   └── supplier/
│       ├── dashboard.html       # Metrik 8 status pengadaan & pendapatan
│       ├── create-submission.html # Form pengajuan pasokan stok aksesoris baru
│       ├── submissions.html     # Daftar penawaran & modal respons negosiasi
│       ├── history.html         # Riwayat barang diterima & bukti pencairan dana
│       └── profile.html         # Profil perusahaan vendor & rekening payout
│
└── assets/
    ├── css/
    │   ├── style.css            # Desain tema, palet warna, & card produk
    │   ├── dashboard.css        # Layout sidebar, topbar, & status badges
    │   └── responsive.css       # Mobile drawer & aturan cetak (@media print)
    ├── js/
    │   ├── storage.js           # Core database engine LocalStorage (TechStorage / TechDB)
    │   ├── auth.js              # Manajemen session, login, registrasi, & guards
    │   └── main.js              # Komponen dinamis navbar, sidebar, topbar, toast
    └── images/
        ├── logo.svg             # Logo vektor TechStore
        └── products/            # 13 Aset ilustrasi vektor produk (keyboard, mouse, ssd, dll)
```

---

## 🚀 Cara Menjalankan Website

1. Masuk ke folder `techstore`.
2. Klik dua kali file **`index.html`** untuk langsung membukanya di browser Google Chrome, Edge, atau Firefox.
3. Anda juga dapat menggunakan ekstensi **Live Server** di Visual Studio Code atau meng-upload ke **GitHub Pages / Netlify**.
4. Website langsung aktif dan seluruh fitur dapat diuji secara penuh!
