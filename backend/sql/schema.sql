CREATE TABLE IF NOT EXISTS divisi (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  nama TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS struktur (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  nama TEXT NOT NULL,
  jabatan TEXT NOT NULL,
  level_order INTEGER,
  divisi_id TEXT REFERENCES divisi(id) ON DELETE SET NULL,
  foto_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS anggota (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  nama TEXT NOT NULL,
  nim TEXT,
  jabatan TEXT,
  divisi_id TEXT REFERENCES divisi(id) ON DELETE SET NULL,
  foto_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS berita (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  judul TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  tanggal TEXT,
  penulis TEXT,
  jabatan_penulis TEXT,
  waktu_baca TEXT,
  ringkasan TEXT,
  konten TEXT,
  foto_url TEXT,
  highlight BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS proker (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL,
  deskripsi TEXT,
  status TEXT NOT NULL DEFAULT 'PERENCANAAN',
  foto_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS galeri (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  judul TEXT NOT NULL,
  kategori TEXT NOT NULL,
  foto_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  data BYTEA NOT NULL,
  size_bytes INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO divisi (nama) VALUES
  ('BPH'),
  ('DUTA'),
  ('PERS'),
  ('PENDIDIKAN'),
  ('MSDA'),
  ('SOSIAL'),
  ('AGAMA'),
  ('BAMIT')
ON CONFLICT (nama) DO NOTHING;
