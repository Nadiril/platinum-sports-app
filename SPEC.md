# Spesifikasi Platinum Sports

Aplikasi mobile untuk booking lapangan futsal dan badminton.

## 1. Tujuan

- Pengguna bisa melihat jadwal kosong dan memesan lapangan tanpa datang ke lokasi.
- Admin bisa mengelola lapangan dan persetujuan booking di satu tempat.
- Tidak ada dua booking yang disetujui pada lapangan dan jam yang sama.

## 2. Teknologi

| Bagian | Pilihan |
|---|---|
| Aplikasi | React Native dengan Expo |
| Navigasi | Expo Router |

## 3. Peran pengguna

- **Pengguna:** mendaftar, melihat jadwal, booking, membatalkan booking miliknya.
- **Admin:** mengelola lapangan, menyetujui atau menolak booking, melihat rekap.

## 4. Ruang lingkup

**Termasuk:** fitur pada bagian 5.

**Tidak termasuk:** pembayaran online, notifikasi push, ulasan, banyak cabang. Pembayaran dilakukan di lokasi.

## 5. Kebutuhan fungsional

| Kode | Fitur | Kriteria selesai |
|---|---|---|
| F01 | Daftar akun | Nama, email, kata sandi; profil dibuat otomatis |
| F02 | Login dan logout | Sesi tetap tersimpan setelah aplikasi ditutup |
| F03 | Daftar lapangan | Bisa difilter futsal atau badminton |
| F04 | Jadwal | Menampilkan jam kosong dan terisi per tanggal |
| F05 | Booking | Pilih jam, lihat total harga, kirim dengan status menunggu |
| F06 | Riwayat | Pengguna melihat status semua booking miliknya |
| F07 | Batalkan booking | Hanya sebelum jam main |
| F08 | Persetujuan | Admin menyetujui atau menolak booking |
| F09 | Kelola lapangan | Admin menambah, mengubah, menonaktifkan lapangan dan mengunggah foto |
| F10 | Rekap | Admin melihat jumlah booking dan pendapatan per tanggal |

## 6. Aturan bisnis

1. Jam operasional 08.00 sampai 22.00 WIB.
2. Booking dalam kelipatan 1 jam.
3. Waktu yang sudah lewat tidak bisa dipesan.
4. Status booking: `menunggu`, `disetujui`, `ditolak`, `dibatalkan`.
5. Slot dianggap terisi jika booking sudah `disetujui`.
6. Total harga = harga per jam × durasi, dihitung otomatis.

## 7. Layar

| Layar | Isi |
|---|---|
| Login / Daftar | Formulir akun |
| Beranda | Pilihan futsal atau badminton, booking terdekat |
| Jadwal | Pilihan lapangan, tanggal, dan jam |
| Konfirmasi | Ringkasan lapangan, waktu, dan harga |
| Riwayat | Daftar booking dan tombol batalkan |
| Profil | Data akun dan logout |
| Admin: Booking | Daftar menunggu, setujui atau tolak |
| Admin: Lapangan | Tambah dan ubah lapangan |
| Admin: Rekap | Ringkasan per tanggal |

## 8. Struktur folder

```
app/
  (auth)/      login.tsx, daftar.tsx
  (tabs)/      index.tsx, jadwal.tsx, riwayat.tsx, profil.tsx
  admin/       booking.tsx, lapangan.tsx, rekap.tsx
  konfirmasi.tsx
  _layout.tsx
components/
lib/           fungsi bantu
```

## 9. Kebutuhan non-fungsional

- Berjalan di Android.
- Ada tampilan memuat, data kosong, dan pesan gagal.
- Semua teks memakai Bahasa Indonesia.
- Tombol cukup besar untuk disentuh.

## 10. Skenario uji

| Skenario | Hasil yang diharapkan |
|---|---|
| Admin menyetujui dua booking yang bertabrakan | Persetujuan kedua ditolak |
| Booking pukul 23.00 | Ditolak |
| Booking waktu yang sudah lewat | Ditolak |
| Pengguna membuka booking orang lain | Data tidak muncul |
| Pengguna mengubah status menjadi disetujui | Ditolak |

## 11. Tahapan pengerjaan

1. Setup Expo dan navigasi
2. Autentikasi dan peran
3. Daftar lapangan dan jadwal
4. Booking, riwayat, dan pembatalan
5. Fitur admin
6. Pengujian dan perbaikan