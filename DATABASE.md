# DATABASE.md: Platinum Sports

Database dan backend memakai Supabase (Postgres, Auth, Storage). Jalankan SQL bagian 2 sampai 6 secara berurutan di SQL Editor, pada project baru.

## 1. Struktur data

```
auth.users 1 ── 1 profiles 1 ── * bookings * ── 1 courts
```

| Tabel | Isi |
|---|---|
| `profiles` | Nama dan peran (`pengguna`, `admin`) |
| `courts` | Lapangan futsal dan badminton, harga per jam |
| `bookings` | Jadwal, total harga, dan status |

Status booking: `menunggu`, `disetujui`, `ditolak`, `dibatalkan`.

## 2. Tabel

```sql
create extension if not exists btree_gist;

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  nama text not null,
  role text not null default 'pengguna' check (role in ('pengguna','admin'))
);

create table courts (
  id bigint generated always as identity primary key,
  nama text not null,
  jenis text not null check (jenis in ('futsal','badminton')),
  harga_per_jam integer not null check (harga_per_jam > 0),
  foto_url text,
  aktif boolean not null default true
);

create table bookings (
  id bigint generated always as identity primary key,
  court_id bigint not null references courts,
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  mulai timestamptz not null,
  selesai timestamptz not null,
  total_harga integer not null default 0,
  status text not null default 'menunggu'
    check (status in ('menunggu','disetujui','ditolak','dibatalkan')),
  check (selesai > mulai),
  constraint tidak_bentrok exclude using gist (
    court_id with =,
    tstzrange(mulai, selesai) with &&
  ) where (status = 'disetujui')
);
```

## 3. Fungsi dan trigger

```sql
-- Profil otomatis saat daftar
create function buat_profil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, nama)
  values (new.id, coalesce(new.raw_user_meta_data->>'nama', 'Pengguna'));
  return new;
end $$;

create trigger saat_daftar after insert on auth.users
for each row execute function buat_profil();

-- Validasi jadwal dan hitung harga
create function siapkan_booking() returns trigger
language plpgsql set search_path = public as $$
declare
  awal timestamp := new.mulai at time zone 'Asia/Jakarta';
  akhir timestamp := new.selesai at time zone 'Asia/Jakarta';
  harga integer;
begin
  if new.mulai <= now() then
    raise exception 'Waktu sudah lewat';
  end if;
  if awal::date <> akhir::date or awal::time < '08:00' or akhir::time > '22:00'
     or awal <> date_trunc('hour', awal) or akhir <> date_trunc('hour', akhir) then
    raise exception 'Jadwal di luar aturan';
  end if;
  select harga_per_jam into harga from courts where id = new.court_id and aktif;
  if harga is null then
    raise exception 'Lapangan tidak tersedia';
  end if;
  new.total_harga := harga * (extract(epoch from akhir - awal) / 3600)::int;
  return new;
end $$;

create trigger sebelum_booking before insert on bookings
for each row execute function siapkan_booking();

create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

-- Jam terisi tanpa membuka data pemesan
create function jadwal_terisi(p_court bigint, p_tanggal date)
returns table (mulai timestamptz, selesai timestamptz)
language sql stable security definer set search_path = public as $$
  select mulai, selesai from bookings
  where court_id = p_court and status = 'disetujui'
    and (mulai at time zone 'Asia/Jakarta')::date = p_tanggal
$$;

create function batalkan_booking(p_id bigint) returns void
language sql security definer set search_path = public as $$
  update bookings set status = 'dibatalkan'
  where id = p_id and user_id = auth.uid()
    and status in ('menunggu','disetujui') and mulai > now()
$$;
```

## 4. Hak akses (GRANT)

Tanpa bagian ini, aplikasi bisa mendapat error `permission denied`.

```sql
revoke all on profiles, courts, bookings from anon, authenticated;
grant select on profiles to authenticated;
grant select, insert, update, delete on courts to authenticated;
grant select, insert, update on bookings to authenticated;

revoke execute on function jadwal_terisi, batalkan_booking from public, anon;
grant execute on function is_admin, jadwal_terisi, batalkan_booking to authenticated;
```

## 5. Row Level Security

```sql
alter table profiles enable row level security;
alter table courts enable row level security;
alter table bookings enable row level security;

create policy "lihat profil" on profiles for select to authenticated
  using (id = auth.uid() or is_admin());

create policy "lihat lapangan" on courts for select to authenticated
  using (aktif or is_admin());
create policy "admin kelola lapangan" on courts for all to authenticated
  using (is_admin()) with check (is_admin());

create policy "lihat booking" on bookings for select to authenticated
  using (user_id = auth.uid() or is_admin());
create policy "buat booking" on bookings for insert to authenticated
  with check (user_id = auth.uid() and status = 'menunggu');
create policy "admin ubah booking" on bookings for update to authenticated
  using (is_admin()) with check (is_admin());
```

## 6. Storage

```sql
insert into storage.buckets (id, name, public)
values ('foto-lapangan', 'foto-lapangan', true);

create policy "admin kelola foto" on storage.objects for all to authenticated
  using (bucket_id = 'foto-lapangan' and public.is_admin())
  with check (bucket_id = 'foto-lapangan' and public.is_admin());
```

## 7. Membuat admin

Daftar lewat aplikasi, salin ID pengguna dari menu Authentication, lalu jalankan:

```sql
update profiles set role = 'admin' where id = 'ID-PENGGUNA';
```

## 8. Contoh pemakaian di aplikasi

```ts
// Daftar akun
await supabase.auth.signUp({ email, password, options: { data: { nama } } });

// Daftar lapangan futsal
await supabase.from('courts').select('*').eq('jenis', 'futsal').eq('aktif', true);

// Jam terisi
await supabase.rpc('jadwal_terisi', { p_court: 1, p_tanggal: '2027-01-10' });

// Buat booking
await supabase.from('bookings').insert({
  court_id: 1,
  mulai: '2027-01-10T19:00:00+07:00',
  selesai: '2027-01-10T20:00:00+07:00',
});

// Batalkan
await supabase.rpc('batalkan_booking', { p_id: 1 });
```

Setiap pemanggilan mengembalikan `{ data, error }`, jadi selalu periksa `error`. Di aplikasi hanya pakai publishable/anon key, jangan service role key.