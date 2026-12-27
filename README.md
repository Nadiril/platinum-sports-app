# Platinum Sports

Aplikasi mobile booking lapangan **futsal** dan **badminton** berbasis **React Native (Expo)** dengan backend **Supabase** (Auth, Postgres, Storage).

> Seluruh antarmuka aplikasi menggunakan **Bahasa Indonesia**, zona waktu **WIB (`Asia/Jakarta`)**, dan dirancang mengikuti panduan visual di [DESIGN.md](./DESIGN.md).

---

## Fitur Utama

### Pengguna (`pengguna`)
- **Daftar & Login** — autentikasi email/kata sandi dengan persistensi sesi (`AsyncStorage`) dan pembuatan profil otomatis.
- **Beranda** — pilihan cepat kategori **Futsal** / **Badminton**, kartu **Booking Terdekat**, dan daftar kartu lapangan aktif.
- **Jadwal** — filter jenis olahraga, pilih lapangan, pilih tanggal (7 hari ke depan), dan grid slot jam 3 kolom (`08.00–22.00` WIB) dengan status **`Kosong`**, **`Dipilih`**, **`Terisi`**, dan **`Lewat`**. Jadwal otomatis diperbarui saat tab kembali dibuka.
- **Konfirmasi** — ringkasan pesanan bergaya tiket pertandingan lengkap dengan perhitungan harga otomatis. Pembayaran dilakukan di lokasi.
- **Riwayat** — daftar seluruh booking milik pengguna beserta badge status (`menunggu`, `disetujui`, `ditolak`, `dibatalkan`) dan tombol **Batalkan booking** (dengan konfirmasi) sebelum jam bermain.
- **Profil** — informasi akun dan tombol **Keluar**.

### Admin (`admin`)
- **Persetujuan Booking** — filter **Menunggu** / **Semua**, lihat nama pemesan, lapangan, jadwal, harga, serta tombol **Setujui** dan **Tolak** (dengan konfirmasi). Database otomatis menolak persetujuan kedua jika jadwal bentrok.
- **Kelola Lapangan** — daftar lapangan dengan thumbnail foto/ikon, status **Aktif / Nonaktif**, dan modal **Tambah / Ubah Lapangan**.
- **Rekap Pendapatan** — ringkasan jumlah booking disetujui dan total pendapatan dengan filter rentang waktu (**Semua**, **Hari ini**, **7 hari**, **30 hari**) serta rincian per tanggal.
- **Profil Admin** — informasi akun admin dan tombol **Keluar**.

---

## Teknologi

| Bagian | Teknologi |
|---|---|
| Framework | React Native `0.88` + Expo SDK `58` |
| Navigasi | Expo Router (file-based routing) |
| Backend & DB | Supabase (`@supabase/supabase-js`) |
| Persistensi Sesi | `@react-native-async-storage/async-storage` |
| Ikon | `@expo/vector-icons` (`Ionicons`, `MaterialCommunityIcons`) |
| Tipografi | `@expo-google-fonts/barlow` & `@expo-google-fonts/barlow-condensed` |
| UI Helpers | `expo-linear-gradient`, `react-native-safe-area-context` |
| Bahasa | TypeScript |

---

## Struktur Folder

```text
app/
  (auth)/
    _layout.tsx        # Stack navigator autentikasi
    login.tsx          # Layar masuk
    daftar.tsx         # Layar daftar akun
  (tabs)/
    _layout.tsx        # Bottom tabs pengguna
    index.tsx          # Beranda
    jadwal.tsx         # Jadwal & pilih slot jam
    riwayat.tsx        # Riwayat & pembatalan booking
    profil.tsx         # Profil & logout
  admin/
    _layout.tsx        # Bottom tabs admin
    booking.tsx        # Persetujuan booking
    lapangan.tsx       # Kelola lapangan
    rekap.tsx          # Rekap pendapatan
    profil.tsx         # Profil & logout admin
  _layout.tsx          # Root layout (SafeAreaProvider, fonts, auth redirect)
  konfirmasi.tsx       # Konfirmasi booking (bergaya tiket)
components/
  AppButton.tsx        # Tombol animasi (primary, secondary, danger, approve)
  ArenaHeader.tsx      # Header biruArena dengan motif garis lapangan
  CourtCard.tsx        # Kartu lapangan dengan foto & gradasi gelap
  SlotButton.tsx       # Slot jam responsif dengan status teks & animasi
  StateViews.tsx       # SkeletonBlock, EmptyState, ErrorState
  StatusBadge.tsx      # Badge status booking (warna + ikon + teks)
  TicketCard.tsx       # Ringkasan booking bergaya tiket pertandingan
lib/
  auth.tsx             # AuthProvider & hook useAuth
  supabase.ts          # Inisialisasi client Supabase
  theme.ts             # Token warna, font, jarak, radius
  types.ts             # Tipe data & helper format Rupiah/tanggal/jam WIB
```

---

## Persiapan & Cara Menjalankan

### 1. Instal dependensi
```bash
npm install --legacy-peer-deps
```
*(Gunakan `--legacy-peer-deps` jika menemui konflik peer dependency antara `react` dan `react-dom` pada npm.)*

### 2. Konfigurasi environment (`.env`)
Buat/isi file `.env` di root project dengan kredensial dari **Supabase Dashboard → Project Settings → API**:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=your_anon_or_publishable_key
```

> **Penting:** Gunakan **anon / publishable key**, jangan gunakan `service_role` key.

### 3. Setup database Supabase
Jalankan SQL bagian 2 sampai 6 dari [DATABASE.md](./DATABASE.md) secara berurutan di **Supabase Dashboard → SQL Editor**. Pastikan **Row Level Security (RLS)** tetap aktif seperti pada query tersebut.

### 4. Membuat akun admin
1. Daftar akun melalui aplikasi (atau lewat **Supabase Dashboard → Authentication → Users**).
2. Jika konfirmasi email masih aktif dan ingin login langsung, matikan **Confirm email** di **Authentication → Providers → Email**.
3. Ubah peran akun menjadi `admin` melalui SQL Editor:
   ```sql
   update profiles
   set role = 'admin'
   where id = (
     select id from auth.users where email = 'admin@email.com'
   );
   ```

### 5. Jalankan aplikasi
```bash
npx expo start -c
```
Buka di perangkat Android melalui **Expo Go**, atau tekan `a` untuk membuka di emulator Android.

---

## Aturan Bisnis

1. Jam operasional **08.00 – 22.00 WIB**.
2. Booking dalam kelipatan **1 jam** (jam harus berurutan dalam satu booking).
3. Waktu yang sudah lewat tidak dapat dipesan.
4. Status booking: `menunggu`, `disetujui`, `ditolak`, `dibatalkan`.
5. Slot dianggap **terisi** ketika booking berstatus `disetujui`.
6. Total harga dihitung otomatis (`harga_per_jam × durasi`) baik di aplikasi maupun di trigger database.
7. Pembayaran dilakukan di lokasi.

---

## Perintah Berguna

```bash
npx expo start -c      # Jalankan dev server sambil membersihkan cache
npx tsc --noEmit       # Pemeriksaan tipe TypeScript
npx expo start --android
```

---

## Dokumentasi Terkait

- [SPEC.md](./SPEC.md) — Spesifikasi kebutuhan fungsional, aturan bisnis, dan skenario uji.
- [DESIGN.md](./DESIGN.md) — Panduan warna, tipografi, jarak, dan komponen UI.
- [DATABASE.md](./DATABASE.md) — Skema tabel, trigger, fungsi RPC, GRANT, RLS, dan Storage Supabase.
