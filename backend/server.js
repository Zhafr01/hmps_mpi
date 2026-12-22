import "./env.js";
import express from "express";
import cors from "cors";
import fs from "fs";
import multer from "multer";
import { dbConnectionInfo, pool, runDirectMigration } from "./db.js";
import {
  isAdminConfigured,
  requireAdmin,
  signAdminToken,
  verifyAdminPassword,
} from "./auth.js";

const app = express();
const port = Number(process.env.PORT) || 4000;

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);

app.use(express.json({ limit: "2mb" }));

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // Maks 5 MB
  fileFilter(_req, file, cb) {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(
      new Error("Format file tidak didukung. Gunakan JPG, PNG, WebP, atau GIF.")
    );
  },
});

const cleanText = (value) => {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
};

const parseIntOrNull = (value) => {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
  }
  const num = Number.parseInt(String(value), 10);
  return Number.isNaN(num) ? null : num;
};

const slugify = (text) =>
  String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `berita-${Date.now()}`;

function handlePgError(res, err, fallbackMessage) {
  console.error(fallbackMessage, err);
  if (err?.code === "23505") {
    return res.status(409).json({ error: "Data duplikat sudah terdaftar" });
  }
  if (err?.code === "23503") {
    return res
      .status(400)
      .json({ error: "Referensi relasi (mis. divisi_id) tidak ditemukan" });
  }
  return res.status(500).json({ error: fallbackMessage });
}

/* =========================================================
   HEALTH & AUTH
========================================================= */

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true });
  } catch (err) {
    console.error("Health check error:", err);
    res.status(500).json({ ok: false, error: "Database connection failed" });
  }
});

app.post("/api/auth/login", (req, res) => {
  if (!isAdminConfigured()) {
    return res.status(503).json({
      error: "ADMIN_PASSWORD belum dikonfigurasi di server backend",
    });
  }

  const { password } = req.body || {};
  if (!verifyAdminPassword(password)) {
    return res.status(401).json({ error: "Password admin salah" });
  }

  const session = signAdminToken();
  return res.json(session);
});

app.get("/api/auth/me", requireAdmin, (_req, res) => {
  res.json({ authenticated: true });
});

/* =========================================================
   MEDIA UPLOAD & SERVING (DISIMPAN DI POSTGRESQL)
========================================================= */

app.post("/api/upload", requireAdmin, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "File gambar belum dipilih" });
    }

    const safeName = (req.file.originalname || "upload")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 120);

    const { rows } = await pool.query(
      `INSERT INTO media (filename, mime_type, data, size_bytes)
       VALUES ($1, $2, $3, $4)
       RETURNING id, filename, mime_type, size_bytes, created_at`,
      [safeName, req.file.mimetype, req.file.buffer, req.file.size]
    );

    const saved = rows[0];
    return res.status(201).json({
      ...saved,
      url: `/api/media/${saved.id}`,
    });
  } catch (err) {
    return handlePgError(res, err, "Gagal mengupload gambar");
  }
});

app.get("/api/media/:id", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT mime_type, data FROM media WHERE id = $1",
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Gambar tidak ditemukan" });
    }

    res.setHeader("Content-Type", rows[0].mime_type);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.send(rows[0].data);
  } catch (err) {
    return handlePgError(res, err, "Gagal mengambil gambar");
  }
});

/* =========================================================
   DIVISI
========================================================= */

app.get("/api/divisi", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, nama, created_at FROM divisi ORDER BY nama ASC"
    );
    res.json(rows);
  } catch (err) {
    return handlePgError(res, err, "Gagal memuat data divisi");
  }
});

app.post("/api/divisi", requireAdmin, async (req, res) => {
  const nama = cleanText(req.body?.nama);
  if (!nama) {
    return res.status(400).json({ error: "Nama divisi wajib diisi" });
  }

  try {
    const { rows } = await pool.query(
      "INSERT INTO divisi (nama) VALUES ($1) RETURNING id, nama, created_at",
      [nama.toUpperCase()]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal menambahkan divisi");
  }
});

app.put("/api/divisi/:id", requireAdmin, async (req, res) => {
  const nama = cleanText(req.body?.nama);
  if (!nama) {
    return res.status(400).json({ error: "Nama divisi wajib diisi" });
  }

  try {
    const { rows } = await pool.query(
      "UPDATE divisi SET nama = $1 WHERE id = $2 RETURNING id, nama, created_at",
      [nama.toUpperCase(), req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Divisi tidak ditemukan" });
    }
    res.json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal memperbarui divisi");
  }
});

app.delete("/api/divisi/:id", requireAdmin, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM divisi WHERE id = $1", [
      req.params.id,
    ]);
    if (rowCount === 0) {
      return res.status(404).json({ error: "Divisi tidak ditemukan" });
    }
    res.json({ deleted: true });
  } catch (err) {
    return handlePgError(res, err, "Gagal menghapus divisi");
  }
});

/* =========================================================
   STRUKTUR KEPENGURUSAN
========================================================= */

app.get("/api/struktur", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, nama, jabatan, level_order, divisi_id, foto_url, created_at FROM struktur ORDER BY level_order ASC NULLS LAST, created_at ASC"
    );
    res.json(rows);
  } catch (err) {
    return handlePgError(res, err, "Gagal memuat data struktur");
  }
});

app.post("/api/struktur", requireAdmin, async (req, res) => {
  const nama = cleanText(req.body?.nama);
  const jabatan = cleanText(req.body?.jabatan);
  if (!nama || !jabatan) {
    return res
      .status(400)
      .json({ error: "Nama dan jabatan wajib diisi untuk struktur" });
  }

  const levelOrder = parseIntOrNull(req.body?.level_order);
  const divisiId = cleanText(req.body?.divisi_id);
  const fotoUrl = cleanText(req.body?.foto_url);

  try {
    const { rows } = await pool.query(
      `INSERT INTO struktur (nama, jabatan, level_order, divisi_id, foto_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nama, jabatan, level_order, divisi_id, foto_url, created_at`,
      [nama, jabatan, levelOrder, divisiId, fotoUrl]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal menambahkan data struktur");
  }
});

app.put("/api/struktur/:id", requireAdmin, async (req, res) => {
  const nama = cleanText(req.body?.nama);
  const jabatan = cleanText(req.body?.jabatan);
  if (!nama || !jabatan) {
    return res
      .status(400)
      .json({ error: "Nama dan jabatan wajib diisi untuk struktur" });
  }

  const levelOrder = parseIntOrNull(req.body?.level_order);
  const divisiId = cleanText(req.body?.divisi_id);
  const fotoUrl = cleanText(req.body?.foto_url);

  try {
    const { rows } = await pool.query(
      `UPDATE struktur
       SET nama = $1, jabatan = $2, level_order = $3, divisi_id = $4, foto_url = $5
       WHERE id = $6
       RETURNING id, nama, jabatan, level_order, divisi_id, foto_url, created_at`,
      [nama, jabatan, levelOrder, divisiId, fotoUrl, req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Data struktur tidak ditemukan" });
    }
    res.json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal memperbarui data struktur");
  }
});

app.delete("/api/struktur/:id", requireAdmin, async (req, res) => {
  try {
    const { rowCount } = await pool.query(
      "DELETE FROM struktur WHERE id = $1",
      [req.params.id]
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: "Data struktur tidak ditemukan" });
    }
    res.json({ deleted: true });
  } catch (err) {
    return handlePgError(res, err, "Gagal menghapus data struktur");
  }
});

/* =========================================================
   ANGGOTA
========================================================= */

app.get("/api/anggota", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, nama, nim, jabatan, divisi_id, foto_url, created_at FROM anggota ORDER BY created_at ASC, nama ASC"
    );
    res.json(rows);
  } catch (err) {
    return handlePgError(res, err, "Gagal memuat data anggota");
  }
});

app.post("/api/anggota", requireAdmin, async (req, res) => {
  const nama = cleanText(req.body?.nama);
  if (!nama) {
    return res.status(400).json({ error: "Nama anggota wajib diisi" });
  }

  const nim = cleanText(req.body?.nim);
  const jabatan = cleanText(req.body?.jabatan);
  const divisiId = cleanText(req.body?.divisi_id);
  const fotoUrl = cleanText(req.body?.foto_url);

  try {
    const { rows } = await pool.query(
      `INSERT INTO anggota (nama, nim, jabatan, divisi_id, foto_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nama, nim, jabatan, divisi_id, foto_url, created_at`,
      [nama, nim, jabatan, divisiId, fotoUrl]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal menambahkan anggota");
  }
});

app.put("/api/anggota/:id", requireAdmin, async (req, res) => {
  const nama = cleanText(req.body?.nama);
  if (!nama) {
    return res.status(400).json({ error: "Nama anggota wajib diisi" });
  }

  const nim = cleanText(req.body?.nim);
  const jabatan = cleanText(req.body?.jabatan);
  const divisiId = cleanText(req.body?.divisi_id);
  const fotoUrl = cleanText(req.body?.foto_url);

  try {
    const { rows } = await pool.query(
      `UPDATE anggota
       SET nama = $1, nim = $2, jabatan = $3, divisi_id = $4, foto_url = $5
       WHERE id = $6
       RETURNING id, nama, nim, jabatan, divisi_id, foto_url, created_at`,
      [nama, nim, jabatan, divisiId, fotoUrl, req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Data anggota tidak ditemukan" });
    }
    res.json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal memperbarui anggota");
  }
});

app.delete("/api/anggota/:id", requireAdmin, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM anggota WHERE id = $1", [
      req.params.id,
    ]);
    if (rowCount === 0) {
      return res.status(404).json({ error: "Data anggota tidak ditemukan" });
    }
    res.json({ deleted: true });
  } catch (err) {
    return handlePgError(res, err, "Gagal menghapus anggota");
  }
});

/* =========================================================
   PROKER
========================================================= */

app.get("/api/proker", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, nama, kategori, deskripsi, status, foto_url, created_at FROM proker ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    return handlePgError(res, err, "Gagal memuat data proker");
  }
});

app.post("/api/proker", requireAdmin, async (req, res) => {
  const nama = cleanText(req.body?.nama);
  const kategori = cleanText(req.body?.kategori);
  if (!nama || !kategori) {
    return res
      .status(400)
      .json({ error: "Nama proker dan kategori wajib diisi" });
  }

  const deskripsi = cleanText(req.body?.deskripsi);
  const status = cleanText(req.body?.status) || "PERENCANAAN";
  const fotoUrl = cleanText(req.body?.foto_url);

  try {
    const { rows } = await pool.query(
      `INSERT INTO proker (nama, kategori, deskripsi, status, foto_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nama, kategori, deskripsi, status, foto_url, created_at`,
      [nama, kategori, deskripsi, status, fotoUrl]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal menambahkan proker");
  }
});

app.put("/api/proker/:id", requireAdmin, async (req, res) => {
  const nama = cleanText(req.body?.nama);
  const kategori = cleanText(req.body?.kategori);
  if (!nama || !kategori) {
    return res
      .status(400)
      .json({ error: "Nama proker dan kategori wajib diisi" });
  }

  const deskripsi = cleanText(req.body?.deskripsi);
  const status = cleanText(req.body?.status) || "PERENCANAAN";
  const fotoUrl = cleanText(req.body?.foto_url);

  try {
    const { rows } = await pool.query(
      `UPDATE proker
       SET nama = $1, kategori = $2, deskripsi = $3, status = $4, foto_url = $5
       WHERE id = $6
       RETURNING id, nama, kategori, deskripsi, status, foto_url, created_at`,
      [nama, kategori, deskripsi, status, fotoUrl, req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Data proker tidak ditemukan" });
    }
    res.json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal memperbarui proker");
  }
});

app.delete("/api/proker/:id", requireAdmin, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM proker WHERE id = $1", [
      req.params.id,
    ]);
    if (rowCount === 0) {
      return res.status(404).json({ error: "Data proker tidak ditemukan" });
    }
    res.json({ deleted: true });
  } catch (err) {
    return handlePgError(res, err, "Gagal menghapus proker");
  }
});

/* =========================================================
   BERITA
========================================================= */

app.get("/api/berita", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, judul, slug, tanggal, penulis, jabatan_penulis, waktu_baca,
              ringkasan, konten, foto_url, highlight, created_at
       FROM berita
       ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    return handlePgError(res, err, "Gagal memuat data berita");
  }
});

app.post("/api/berita", requireAdmin, async (req, res) => {
  const judul = cleanText(req.body?.judul);
  if (!judul) {
    return res.status(400).json({ error: "Judul berita wajib diisi" });
  }

  const baseSlug = slugify(cleanText(req.body?.slug) || judul);
  const tanggal = cleanText(req.body?.tanggal);
  const penulis = cleanText(req.body?.penulis) || "Redaksi HMPS MPI";
  const jabatanPenulis =
    cleanText(req.body?.jabatan_penulis) || "Biro Kominfo & Redaksi";
  const waktuBaca = cleanText(req.body?.waktu_baca) || "3 menit baca";
  const ringkasan = cleanText(req.body?.ringkasan);
  const konten = cleanText(req.body?.konten);
  const fotoUrl = cleanText(req.body?.foto_url);
  const highlight = Boolean(req.body?.highlight);

  try {
    const { rows: existing } = await pool.query(
      "SELECT id FROM berita WHERE slug = $1",
      [baseSlug]
    );
    const finalSlug =
      existing.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const { rows } = await pool.query(
      `INSERT INTO berita (
         judul, slug, tanggal, penulis, jabatan_penulis,
         waktu_baca, ringkasan, konten, foto_url, highlight
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, judul, slug, tanggal, penulis, jabatan_penulis,
                 waktu_baca, ringkasan, konten, foto_url, highlight, created_at`,
      [
        judul,
        finalSlug,
        tanggal,
        penulis,
        jabatanPenulis,
        waktuBaca,
        ringkasan,
        konten,
        fotoUrl,
        highlight,
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal menambahkan berita");
  }
});

app.put("/api/berita/:id", requireAdmin, async (req, res) => {
  const judul = cleanText(req.body?.judul);
  if (!judul) {
    return res.status(400).json({ error: "Judul berita wajib diisi" });
  }

  const slug = slugify(cleanText(req.body?.slug) || judul);
  const tanggal = cleanText(req.body?.tanggal);
  const penulis = cleanText(req.body?.penulis) || "Redaksi HMPS MPI";
  const jabatanPenulis =
    cleanText(req.body?.jabatan_penulis) || "Biro Kominfo & Redaksi";
  const waktuBaca = cleanText(req.body?.waktu_baca) || "3 menit baca";
  const ringkasan = cleanText(req.body?.ringkasan);
  const konten = cleanText(req.body?.konten);
  const fotoUrl = cleanText(req.body?.foto_url);
  const highlight = Boolean(req.body?.highlight);

  try {
    const { rows } = await pool.query(
      `UPDATE berita
       SET judul = $1, slug = $2, tanggal = $3, penulis = $4,
           jabatan_penulis = $5, waktu_baca = $6, ringkasan = $7,
           konten = $8, foto_url = $9, highlight = $10
       WHERE id = $11
       RETURNING id, judul, slug, tanggal, penulis, jabatan_penulis,
                 waktu_baca, ringkasan, konten, foto_url, highlight, created_at`,
      [
        judul,
        slug,
        tanggal,
        penulis,
        jabatanPenulis,
        waktuBaca,
        ringkasan,
        konten,
        fotoUrl,
        highlight,
        req.params.id,
      ]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Data berita tidak ditemukan" });
    }
    res.json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal memperbarui berita");
  }
});

app.delete("/api/berita/:id", requireAdmin, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM berita WHERE id = $1", [
      req.params.id,
    ]);
    if (rowCount === 0) {
      return res.status(404).json({ error: "Data berita tidak ditemukan" });
    }
    res.json({ deleted: true });
  } catch (err) {
    return handlePgError(res, err, "Gagal menghapus berita");
  }
});

/* =========================================================
   GALERI
========================================================= */

app.get("/api/galeri", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, judul, kategori, foto_url, created_at FROM galeri ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    return handlePgError(res, err, "Gagal memuat data galeri");
  }
});

app.post("/api/galeri", requireAdmin, async (req, res) => {
  const judul = cleanText(req.body?.judul);
  const kategori = cleanText(req.body?.kategori);
  const fotoUrl = cleanText(req.body?.foto_url);
  if (!judul || !kategori || !fotoUrl) {
    return res
      .status(400)
      .json({ error: "Judul, kategori, dan foto galeri wajib diisi" });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO galeri (judul, kategori, foto_url)
       VALUES ($1, $2, $3)
       RETURNING id, judul, kategori, foto_url, created_at`,
      [judul, kategori, fotoUrl]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal menambahkan galeri");
  }
});

app.put("/api/galeri/:id", requireAdmin, async (req, res) => {
  const judul = cleanText(req.body?.judul);
  const kategori = cleanText(req.body?.kategori);
  const fotoUrl = cleanText(req.body?.foto_url);
  if (!judul || !kategori || !fotoUrl) {
    return res
      .status(400)
      .json({ error: "Judul, kategori, dan foto galeri wajib diisi" });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE galeri
       SET judul = $1, kategori = $2, foto_url = $3
       WHERE id = $4
       RETURNING id, judul, kategori, foto_url, created_at`,
      [judul, kategori, fotoUrl, req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Data galeri tidak ditemukan" });
    }
    res.json(rows[0]);
  } catch (err) {
    return handlePgError(res, err, "Gagal memperbarui galeri");
  }
});

app.delete("/api/galeri/:id", requireAdmin, async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM galeri WHERE id = $1", [
      req.params.id,
    ]);
    if (rowCount === 0) {
      return res.status(404).json({ error: "Data galeri tidak ditemukan" });
    }
    res.json({ deleted: true });
  } catch (err) {
    return handlePgError(res, err, "Gagal menghapus galeri");
  }
});

/* =========================================================
   ERROR HANDLER (MULTER & UMUM)
========================================================= */

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(400)
        .json({ error: "Ukuran file terlalu besar (maksimal 5 MB)" });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    return res.status(400).json({ error: err.message || "Permintaan tidak valid" });
  }
  return res.status(500).json({ error: "Terjadi kesalahan server" });
});

const schemaSql = fs.readFileSync(
  new URL("./sql/schema.sql", import.meta.url),
  "utf8"
);

async function startServer() {
  try {
    await runDirectMigration(schemaSql);
    const mode = dbConnectionInfo.usesDedicatedDirectUrl
      ? "direct (DATABASE_URL_UNPOOLED)"
      : "default (DATABASE_URL)";
    const branchLabel = dbConnectionInfo.neonBranch
      ? ` [Neon branch: ${dbConnectionInfo.neonBranch}]`
      : "";
    console.log(`Database schema ready via ${mode}${branchLabel}`);
  } catch (err) {
    console.error("Failed to initialize database schema:", err);
    process.exit(1);
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Backend listening on http://localhost:${port}`);
  });
}

startServer();
