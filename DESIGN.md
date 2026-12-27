# DESIGN.md: Platinum Sports

Panduan tampilan aplikasi booking lapangan futsal dan badminton.

## 1. Arah desain

Sporty, bersih, dan cepat dipakai, dengan inspirasi dari garis lapangan. Gaya berani hanya di header dan judul; formulir dan daftar tetap polos.

## 2. Prinsip

- Jadwal adalah pusat aplikasi. Dari beranda, booking selesai dalam 3 ketukan: pilih lapangan, pilih jam, konfirmasi.
- Status terbaca sekilas lewat warna dan teks, tidak hanya warna.
- Satu tombol utama per layar, diletakkan di bawah.
- Komponen yang sama tampil sama di semua layar.

## 3. Warna

| Token | Kode | Pemakaian |
|---|---|---|
| `biruArena` | `#12338F` | Header, navigasi aktif, slot dipilih |
| `platinum` | `#F1F3F6` | Latar layar |
| `putih` | `#FFFFFF` | Kartu dan formulir |
| `perak` | `#C5CBD6` | Garis, border, slot terisi |
| `kuningKok` | `#FFD23F` | Tombol utama |
| `hijauLapangan` | `#167A4A` | Penanda futsal, status disetujui |
| `dongker` | `#0E1630` | Teks utama |
| `merah` | `#B3261E` | Ditolak, pesan gagal |

Teks di atas `kuningKok` dan `perak` memakai `dongker`. Teks di atas `biruArena`, `hijauLapangan`, dan `merah` memakai `putih`.

## 4. Tipografi

| Gaya | Font | Ukuran |
|---|---|---|
| Judul layar | Barlow Condensed Bold Italic | 32 |
| Judul bagian | Barlow Condensed Bold Italic | 22 |
| Isi | Barlow Regular | 16 |
| Tombol | Barlow SemiBold | 16 |
| Keterangan | Barlow Regular | 13 |

## 5. Jarak dan bentuk

- Skala jarak: 4, 8, 12, 16, 24, 32.
- Tepi layar: 16.
- Sudut: tombol dan slot 8, kartu 12.
- Area sentuh minimal 48 × 48.
- Kartu memakai border `perak` 1px, tanpa bayangan.

## 6. Komponen

| Komponen | Aturan |
|---|---|
| Tombol utama | Lebar penuh, tinggi 52, latar `kuningKok` |
| Tombol sekunder | Border `biruArena`, teks `biruArena` |
| Kartu lapangan | Foto, nama, jenis, harga per jam |
| Slot jam | Grid 3 kolom: kosong (putih), dipilih (biru), terisi (perak, tidak bisa ditekan) |
| Label status | Menunggu (kuning), disetujui (hijau), ditolak (merah), dibatalkan (perak) |
| Navigasi bawah | Beranda, Jadwal, Riwayat, Profil |

## 7. Tata letak layar utama

```
Beranda                    Jadwal
┌──────────────────────┐   ┌──────────────────────┐
│ Platinum Sports      │   │ Nama lapangan        │
├──────────┬───────────┤   │ [Sen][Sel][Rab][Kam] │
│ Futsal   │ Badminton │   │ [08.00][09.00][10.00]│
├──────────┴───────────┤   │ [11.00][12.00][13.00]│
│ Booking terdekat     │   │ [14.00][15.00][16.00]│
│ ┌──────────────────┐ │   │                      │
│ │ Lapangan, jam    │ │   │ Total harga          │
│ └──────────────────┘ │   │ [ Lanjutkan        ] │
└──────────────────────┘   └──────────────────────┘
```

Grid jadwal berlanjut sampai slot 21.00.

## 8. Teks dan umpan balik

- Tombol menyebut aksinya: "Booking lapangan", "Batalkan booking".
- Data kosong: "Belum ada booking. Pilih lapangan untuk mulai."
- Gagal memuat: "Jadwal gagal dimuat. Periksa koneksi, lalu coba lagi."
- Pembatalan selalu meminta konfirmasi.
- Saat memuat, tampilkan kerangka (skeleton) pada kartu dan slot.