# VhalxWalled (Demo / Simulasi)

> **Catatan Penting:** Aplikasi ini adalah **prototipe / simulasi antarmuka (UI demo)** e-wallet untuk tujuan belajar dan portofolio. Seluruh saldo, nama akun, riwayat transaksi, dan bukti pembayaran adalah **data fiktif** yang disimpan lokal di browser (`localStorage`), **bukan** uang asli dan tidak terhubung dengan bank atau layanan pembayaran mana pun.

## Fitur Simulasi
- Saldo awal demo: **Rp 7.263.742** (dengan tombol sembunyikan/tampilkan saldo & reset demo).
- **Top Up**, **Transfer**, dan **Bayar Tagihan** simulasi lengkap dengan bukti transaksi bertanda `BUKTI SIMULASI`.
- **Terima Dana (ID Demo)** dengan penanda non-aktif (bukan QRIS asli).
- **Kantong Target** untuk menyisihkan saldo demo.
- **Ringkasan Pengeluaran** per kategori serta filter & pencarian riwayat transaksi.
- Tema terang dan gelap (Light/Dark Mode) serta responsif untuk HP maupun desktop.

## Menjalankan Secara Lokal
Cukup buka file `index.html` di browser, atau jalankan server statis sederhana:

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.
