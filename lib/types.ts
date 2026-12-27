import { colors } from './theme';

export type JenisLapangan = 'futsal' | 'badminton';
export type BookingStatus = 'menunggu' | 'disetujui' | 'ditolak' | 'dibatalkan';

export interface Court {
  id: number;
  nama: string;
  jenis: JenisLapangan;
  harga_per_jam: number;
  foto_url: string | null;
  aktif: boolean;
}

export interface Booking {
  id: number;
  court_id: number;
  user_id: string;
  mulai: string;
  selesai: string;
  total_harga: number;
  status: BookingStatus;
  courts?: Pick<Court, 'id' | 'nama' | 'jenis' | 'harga_per_jam'> | null;
  profiles?: { nama: string } | null;
}

export const JAM_BUKA = 8;
export const JAM_TUTUP = 22;

export function formatRupiah(nominal: number): string {
  return `Rp ${nominal.toLocaleString('id-ID')}`;
}

export function formatJamWIB(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  })
    .format(date)
    .replace(':', '.');
}

export function formatTanggalWIB(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

export function getDateKeyWIB(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

export function getUpcomingDates(count = 7): { key: string; dayLabel: string; dateLabel: string }[] {
  const now = new Date();
  const result: { key: string; dayLabel: string; dateLabel: string }[] = [];

  for (let i = 0; i < count; i++) {
    const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
    const key = getDateKeyWIB(d);
    const dayLabel = new Intl.DateTimeFormat('id-ID', {
      weekday: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(d);
    const dateLabel = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      timeZone: 'Asia/Jakarta',
    }).format(d);
    result.push({ key, dayLabel, dateLabel });
  }

  return result;
}

export function buildIsoWIB(dateKey: string, hour: number): string {
  const hh = String(hour).padStart(2, '0');
  return `${dateKey}T${hh}:00:00+07:00`;
}

export function getHourWIB(iso: string): number {
  const h = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(new Date(iso));
  return parseInt(h, 10) % 24;
}

export function getStatusMeta(status: BookingStatus): {
  label: string;
  bg: string;
  text: string;
} {
  switch (status) {
    case 'menunggu':
      return { label: 'Menunggu', bg: colors.kuningKok, text: colors.dongker };
    case 'disetujui':
      return { label: 'Disetujui', bg: colors.hijauLapangan, text: colors.putih };
    case 'ditolak':
      return { label: 'Ditolak', bg: colors.merah, text: colors.putih };
    case 'dibatalkan':
      return { label: 'Dibatalkan', bg: colors.perak, text: colors.dongker };
  }
}
