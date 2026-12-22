export interface DivisiItem {
  id: string;
  nama: string;
  created_at?: string;
}

export interface StrukturItem {
  id: string;
  nama: string;
  jabatan: string;
  level_order?: number | null;
  divisi_id?: string | null;
  foto_url?: string | null;
  created_at?: string;
}

export interface AnggotaItem {
  id: string;
  nama: string;
  nim?: string | null;
  jabatan?: string | null;
  divisi_id?: string | null;
  foto_url?: string | null;
  created_at?: string;
}

export interface ProkerItem {
  id: string;
  nama: string;
  kategori: string;
  deskripsi?: string | null;
  status: string;
  foto_url?: string | null;
  created_at?: string;
}

export interface BeritaItem {
  id: string;
  judul: string;
  slug: string;
  tanggal?: string | null;
  penulis?: string | null;
  jabatan_penulis?: string | null;
  waktu_baca?: string | null;
  ringkasan?: string | null;
  konten?: string | null;
  foto_url?: string | null;
  highlight: boolean;
  created_at?: string;
}

export interface GaleriItem {
  id: string;
  judul: string;
  kategori: string;
  foto_url: string;
  created_at?: string;
}
