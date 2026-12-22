"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import Navbar from "@/components/navbar";
import { fetchApi } from "@/lib/api";
import { assetPath, photoUrl } from "@/lib/assets";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal, SMOOTH_EASE } from "@/components/motion/MotionPrimitives";

/* =========================================================
   TYPES SESUAI STRUKTUR DATABASE
========================================================= */

export interface BeritaItem {
  id: string;
  judul: string;
  slug: string;
  tanggal: string;
  penulis: string;
  jabatan_penulis: string;
  waktu_baca: string;
  ringkasan: string;
  konten: string[];
  foto_url: string;
  highlight: boolean;
  created_at?: string;
}

interface BeritaRow {
  id?: string | number;
  judul?: string | null;
  slug?: string | null;
  tanggal?: string | null;
  penulis?: string | null;
  jabatan_penulis?: string | null;
  waktu_baca?: string | null;
  ringkasan?: string | null;
  konten?: string | string[] | null;
  foto_url?: string | null;
  highlight?: boolean | null;
  created_at?: string | null;
}

/* =========================================================
   HELPERS
========================================================= */

function formatTanggal(tanggal?: string | null, createdAt?: string | null): string {
  if (tanggal && tanggal.trim()) {
    const raw = tanggal.trim();
    // Konversi format tanggal YYYY-MM-DD ke Bahasa Indonesia jika perlu
    if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
      const d = new Date(raw);
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
      }
    }
    return raw;
  }

  if (createdAt) {
    const d = new Date(createdAt);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }
  }

  return "Terbaru";
}

function parseKonten(raw: string | string[] | null | undefined, fallback: string): string[] {
  if (!raw) return fallback ? [fallback] : [];

  if (Array.isArray(raw)) {
    const hasil = raw.map((item) => String(item).trim()).filter(Boolean);
    return hasil.length > 0 ? hasil : [fallback];
  }

  if (typeof raw === "string" && raw.trim().length > 0) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const hasil = parsed.map((item) => String(item).trim()).filter(Boolean);
        if (hasil.length > 0) return hasil;
      }
    } catch {
      // Bukan format JSON, lanjut parse baris baru
    }

    const paragraf = raw
      .split(/\r?\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    return paragraf.length > 0 ? paragraf : [raw.trim()];
  }

  return [fallback];
}

/* Komponen gambar dengan fallback aman untuk URL lokal atau eksternal */
function SafeImage({
  src,
  alt,
  fill,
  priority,
  sizes,
  className,
}: {
  src: string;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const fallbackSrc = assetPath("/assets/fotbar-hmps.jpg");
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <Image
      src={imgSrc}
      alt={alt || "Berita HMPS MPI"}
      fill={fill}
      priority={priority}
      sizes={sizes}
      unoptimized
      onError={() => setImgSrc(fallbackSrc)}
      className={className}
    />
  );
}

/* =========================================================
   PAGE UTAMA
========================================================= */

export default function BeritaPage() {
  const [beritaData, setBeritaData] = useState<BeritaItem[]>([]);
  const [pencarian, setPencarian] = useState("");
  const [selectedBerita, setSelectedBerita] = useState<BeritaItem | null>(null);
  const [salinStatus, setSalinStatus] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  /* =========================================================
     AMBIL DATA DARI BACKEND API
  ========================================================= */

  const fetchBerita = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);

    try {
      const data = await fetchApi<BeritaRow[]>("/api/berita");

      if (!data || data.length === 0) {
        setBeritaData([]);
        return;
      }

      const mapped: BeritaItem[] = data.map((row: BeritaRow, idx: number) => {
        const judul = row.judul?.trim() || `Warta HMPS MPI #${idx + 1}`;
        const slug =
          row.slug?.trim() ||
          judul
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
        const ringkasan =
          row.ringkasan?.trim() ||
          "Informasi dan kabar terbaru seputar HMPS MPI UIN Sayyid Ali Rahmatullah Tulungagung.";
        const foto_url = photoUrl(row.foto_url, "/assets/fotbar-hmps.jpg");

        return {
          id: String(row.id ?? idx + 1),
          judul,
          slug,
          tanggal: formatTanggal(row.tanggal, row.created_at),
          penulis: row.penulis?.trim() || "Redaksi HMPS MPI",
          jabatan_penulis:
            row.jabatan_penulis?.trim() || "Biro Kominfo & Redaksi",
          waktu_baca: row.waktu_baca?.trim() || "3 menit baca",
          ringkasan,
          konten: parseKonten(row.konten, ringkasan),
          foto_url,
          highlight: Boolean(row.highlight),
          created_at: row.created_at ?? undefined,
        };
      });

      setBeritaData(mapped);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal terhubung ke backend API";
      console.error("Gagal terhubung ke backend API:", err);
      setFetchError(msg);
      setBeritaData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* =========================================================
     LOAD PERTAMA
  ========================================================= */

  useEffect(() => {
    fetchBerita();
  }, [fetchBerita]);

  // Cek jika ada hash di URL untuk langsung membuka berita (contoh: /berita#slug-berita)
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.location.hash &&
      beritaData.length > 0
    ) {
      const hashSlug = window.location.hash.replace("#", "");
      const target = beritaData.find((item) => item.slug === hashSlug);
      if (target) {
        setSelectedBerita(target);
      }
    }
  }, [beritaData]);

  // Handle ESC key & scroll lock ketika modal terbuka
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedBerita(null);
      }
    };

    if (selectedBerita) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedBerita]);

  /* =========================================================
     FILTER & HIGHLIGHT
  ========================================================= */

  const beritaTerfilter = useMemo(() => {
    const query = pencarian.toLowerCase().trim();
    if (!query) return beritaData;

    return beritaData.filter(
      (item) =>
        item.judul.toLowerCase().includes(query) ||
        item.ringkasan.toLowerCase().includes(query) ||
        item.penulis.toLowerCase().includes(query) ||
        item.jabatan_penulis.toLowerCase().includes(query)
    );
  }, [beritaData, pencarian]);

  // Berita Sorotan: utamakan yang memiliki highlight = true, jika tidak ada ambil yang pertama
  const beritaSorotan = useMemo(() => {
    if (beritaData.length === 0) return null;
    return beritaData.find((item) => item.highlight) || beritaData[0];
  }, [beritaData]);

  /* =========================================================
     SALIN TAUTAN
  ========================================================= */

  const handleSalinTautan = async (slug: string) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}${assetPath(`/berita#${slug}`)}`;

    try {
      await navigator.clipboard.writeText(url);
      setSalinStatus(true);
      setTimeout(() => setSalinStatus(false), 2000);
    } catch (err) {
      console.error("Gagal menyalin tautan:", err);
    }
  };

  /* =========================================================
     TAMPILAN UTAMA
  ========================================================= */

  return (
    <>
      <Navbar />

      <main className="relative min-h-screen overflow-hidden bg-[#fff8f9] pb-20 sm:pb-24 pt-24 sm:pt-28 text-slate-900">
        {/* Dekorasi Latar Belakang */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-rose-300/30 blur-[120px]" />
          <div className="absolute right-[-150px] top-[25%] h-[500px] w-[500px] rounded-full bg-pink-300/25 blur-[120px]" />
          <div className="absolute bottom-[-180px] left-[30%] h-[500px] w-[700px] rounded-full bg-red-200/30 blur-[130px]" />
          <div
            className="absolute inset-0 opacity-[0.25]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(159,18,57,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(159,18,57,0.08) 1px, transparent 1px)",
              backgroundSize: "42px 42px",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
          {/* ===================================================
              HERO SECTION
          =================================================== */}
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: SMOOTH_EASE }}
            className="pb-8 sm:pb-14 pt-4 sm:pt-6 text-center"
          >
            <div className="mb-5 sm:mb-6 flex flex-wrap items-center justify-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-4 sm:px-5 py-2 shadow-sm backdrop-blur-xl">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.7)]" />
                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-rose-700 sm:text-xs">
                  Portal Warta • Astra Karsa 2026
                </span>
              </div>
            </div>

            <h1 className="mx-auto max-w-5xl text-3xl font-black leading-[1.02] tracking-[-0.04em] text-slate-950 sm:text-5xl md:text-7xl lg:text-8xl">
              KABAR & DINAMIKA
              <br />
              <span className="bg-gradient-to-r from-rose-600 via-red-500 to-pink-500 bg-clip-text text-transparent">
                HMPS MPI TERKINI.
              </span>
            </h1>

            <p className="mx-auto mt-4 sm:mt-6 max-w-2xl text-xs sm:text-sm md:text-base leading-6 sm:leading-7 text-slate-600">
              Menghadirkan kabar terbaru seputar kegiatan, prestasi, agenda
              akademik, pengabdian, dan berbagai dinamika mahasiswa Manajemen
              Pendidikan Islam UIN Sayyid Ali Rahmatullah Tulungagung.
            </p>

            <div className="mx-auto mt-6 sm:mt-8 flex max-w-xs items-center justify-center gap-3">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-rose-300" />
              <div className="h-2.5 w-2.5 rotate-45 bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]" />
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-rose-300" />
            </div>
          </motion.section>

          {/* ===================================================
              PENCARIAN
          =================================================== */}
          <section className="mb-10">
            <div className="rounded-[28px] border border-rose-100 bg-white/80 p-4 shadow-xl shadow-rose-100/40 backdrop-blur-xl sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">
                    Jelajahi Warta
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Temukan artikel dan rilis berita terbaru.
                  </p>
                </div>

                <div className="relative w-full sm:max-w-md">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="m21 21-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
                      />
                    </svg>
                  </div>

                  <input
                    type="text"
                    value={pencarian}
                    onChange={(e) => setPencarian(e.target.value)}
                    placeholder="Cari judul, topik, atau nama penulis..."
                    className="w-full rounded-full border border-slate-200 bg-slate-50 py-3 pl-11 pr-11 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-100"
                  />

                  {pencarian && (
                    <button
                      type="button"
                      onClick={() => setPencarian("")}
                      className="absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 transition-colors hover:text-rose-500"
                      aria-label="Hapus pencarian"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ===================================================
              ERROR ALERT (JIKA ADA MASALAH KONEKSI BACKEND API)
          =================================================== */}
          {fetchError && (
            <div className="mb-10 rounded-[24px] border border-red-200 bg-red-50 p-6 text-red-900 shadow-md">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-bold text-red-800">
                    Gagal Mengambil Data dari Backend API
                  </h3>
                  <p className="mt-1 text-xs text-red-600">
                    {fetchError}. Pastikan backend Express sedang berjalan dan
                    tabel &quot;berita&quot; telah dibuat di PostgreSQL.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fetchBerita()}
                  className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-red-700"
                >
                  Coba Lagi
                </button>
              </div>
            </div>
          )}

          {/* ===================================================
              LOADING SKELETON
          =================================================== */}
          {isLoading && (
            <div className="space-y-8 pb-16">
              {/* Skeleton Featured */}
              <div className="h-96 w-full animate-pulse rounded-[36px] bg-slate-200/70" />
              {/* Skeleton Grid */}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-80 w-full animate-pulse rounded-[30px] bg-slate-200/70"
                  />
                ))}
              </div>
            </div>
          )}

          {/* ===================================================
              BERITA SOROTAN / FEATURED (JIKA ADA & TIDAK LAGI MENCARI)
          =================================================== */}
          {!isLoading && !pencarian && beritaSorotan && (
            <Reveal className="mb-12 sm:mb-16">
              <div className="group relative overflow-hidden rounded-[28px] sm:rounded-[36px] border border-rose-100 bg-white p-1.5 sm:p-2 shadow-2xl shadow-rose-200/40">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 via-transparent to-pink-500/10" />

                <div className="relative grid overflow-hidden rounded-[24px] sm:rounded-[30px] bg-white lg:grid-cols-12">
                  {/* Foto Sorotan */}
                  <div className="relative min-h-[240px] sm:min-h-[340px] overflow-hidden lg:col-span-6 lg:min-h-[500px]">
                    <SafeImage
                      src={beritaSorotan.foto_url}
                      alt={beritaSorotan.judul}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    <div className="absolute left-4 top-4 sm:left-5 sm:top-5">
                      <span className="rounded-full bg-white/95 px-3.5 sm:px-4 py-1.5 sm:py-2 text-[10px] font-black uppercase tracking-[0.15em] text-rose-600 shadow-lg backdrop-blur-md">
                        {beritaSorotan.highlight
                          ? "★ Sorotan Utama"
                          : "Berita Pilihan"}
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white/90">
                        <span>{beritaSorotan.tanggal}</span>
                        <span>•</span>
                        <span>{beritaSorotan.waktu_baca}</span>
                      </div>
                    </div>
                  </div>

                  {/* Teks Sorotan */}
                  <div className="flex flex-col justify-between p-5 sm:p-10 lg:col-span-6 lg:p-12">
                    <div>
                      <div className="mb-3 sm:mb-4 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-rose-500" />
                        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-rose-500">
                          Rekomendasi Redaksi
                        </span>
                      </div>

                      <h2 className="text-2xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                        {beritaSorotan.judul}
                      </h2>

                      <p className="mt-4 sm:mt-5 line-clamp-4 text-sm leading-6 sm:leading-7 text-slate-600 sm:text-base">
                        {beritaSorotan.ringkasan}
                      </p>
                    </div>

                    <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03, y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSelectedBerita(beritaSorotan)}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 to-red-500 px-6 py-3 sm:py-3.5 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-rose-300/50 cursor-pointer"
                      >
                        Baca Berita
                        <span className="text-base">→</span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() =>
                          handleSalinTautan(beritaSorotan.slug)
                        }
                        className="rounded-full border border-slate-200 bg-slate-50 px-5 py-3 sm:py-3.5 text-xs font-bold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        {salinStatus ? "✓ Tautan Tersalin" : "Bagikan"}
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          )}

          {/* ===================================================
              DAFTAR BERITA
          =================================================== */}
          {!isLoading && (
            <section className="mb-20">
              <div className="mb-8 flex flex-col gap-3 border-b border-rose-100 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-rose-500">
                    Latest Stories
                  </p>
                  <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                    Semua Berita
                  </h2>
                </div>

                <p className="text-xs text-slate-500">
                  Menampilkan{" "}
                  <span className="font-bold text-rose-600">
                    {beritaTerfilter.length}
                  </span>{" "}
                  artikel dari database
                </p>
              </div>

              {/* JIKA TIDAK ADA HASIL PENCARIAN / DATABASE KOSONG */}
              {beritaTerfilter.length === 0 ? (
                <div className="rounded-[30px] border border-rose-100 bg-white p-12 text-center shadow-xl shadow-rose-100/30">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-rose-50 text-3xl">
                    {pencarian ? "🔍" : "📰"}
                  </div>

                  <h3 className="mt-5 text-xl font-black text-slate-900">
                    {pencarian
                      ? "Berita Tidak Ditemukan"
                      : "Belum Ada Berita di Database"}
                  </h3>

                  <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
                    {pencarian
                      ? `Tidak ada artikel yang cocok dengan kata kunci "${pencarian}".`
                      : "Belum ada berita di database. Tambahkan baris data pada tabel 'berita' di PostgreSQL (misalnya lewat Adminer) untuk menampilkannya di sini."}
                  </p>

                  {pencarian ? (
                    <button
                      type="button"
                      onClick={() => setPencarian("")}
                      className="mt-6 rounded-full bg-rose-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-rose-200 transition-all hover:bg-rose-700"
                    >
                      Lihat Semua Berita
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fetchBerita()}
                      className="mt-6 rounded-full bg-rose-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-rose-200 transition-all hover:bg-rose-700"
                    >
                      Segarkan Halaman
                    </button>
                  )}
                </div>
              ) : (
                /* GRID BERITA */
                <motion.div
                  layout
                  className="grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
                >
                  <AnimatePresence mode="popLayout">
                    {beritaTerfilter.map((berita, idx) => (
                      <motion.article
                        key={berita.id}
                        layout
                        initial={{ opacity: 0, y: 20, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{
                          duration: 0.35,
                          delay: Math.min(idx * 0.04, 0.24),
                          ease: SMOOTH_EASE,
                        }}
                        whileHover={{ y: -7 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => setSelectedBerita(berita)}
                        className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[26px] sm:rounded-[30px] border border-rose-100 bg-white p-3.5 sm:p-4 shadow-lg shadow-rose-100/30 transition-colors duration-300 hover:border-rose-200 hover:shadow-2xl hover:shadow-rose-200/50"
                      >
                      {/* Thumbnail Gambar */}
                      <div className="relative h-52 w-full overflow-hidden rounded-[22px] bg-slate-100">
                        <SafeImage
                          src={berita.foto_url}
                          alt={berita.judul}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-70" />

                        {berita.highlight && (
                          <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[9px] font-black uppercase tracking-wider text-rose-600 shadow-md">
                            ★ Highlight
                          </div>
                        )}
                      </div>

                      {/* Konten Card */}
                      <div className="px-2 pb-2 pt-5">
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                          <span>{berita.tanggal}</span>
                          <span className="text-rose-300">•</span>
                          <span>{berita.waktu_baca}</span>
                        </div>

                        <h3 className="mt-3 line-clamp-2 text-xl font-black leading-snug tracking-tight text-slate-950 transition-colors duration-300 group-hover:text-rose-600">
                          {berita.judul}
                        </h3>

                        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                          {berita.ringkasan}
                        </p>

                        {/* Penulis & Tombol Baca */}
                        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                          <div className="flex min-w-0 items-center gap-2">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-500 text-[10px] font-black text-white">
                              {berita.penulis.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[11px] font-bold text-slate-700">
                                {berita.penulis}
                              </p>
                              <p className="truncate text-[10px] text-slate-400">
                                {berita.jabatan_penulis}
                              </p>
                            </div>
                          </div>

                          <span className="ml-3 shrink-0 text-xs font-black text-rose-500 transition-transform group-hover:translate-x-1">
                            Baca →
                          </span>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                  </AnimatePresence>
                </motion.div>
              )}
            </section>
          )}

          {/* ===================================================
              BANNER KONTRIBUSI TULISAN
          =================================================== */}
          <section className="relative overflow-hidden rounded-[35px] bg-gradient-to-br from-rose-600 via-red-500 to-pink-500 p-8 text-white shadow-2xl shadow-rose-200/60 sm:p-12">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-black/10 blur-3xl" />

            <div className="relative z-10 flex flex-col items-center justify-between gap-8 text-center lg:flex-row lg:text-left">
              <div className="max-w-2xl">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/70">
                  Rubrik Mahasiswa & Redaksi
                </span>
                <h3 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                  Punya Gagasan atau Liputan?
                </h3>
                <p className="mt-3 text-sm leading-7 text-white/80">
                  Salurkan karya tulis, opini, atau liputan kegiatanmu kepada
                  Redaksi HMPS MPI untuk diterbitkan di laman resmi warta.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <a
                  href="mailto:hmpsmpi@uinsatu.ac.id?subject=Kirim%20Artikel%20HMPS%20MPI"
                  className="rounded-full bg-white px-6 py-3.5 text-xs font-black uppercase tracking-wider text-rose-600 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  Kirim Tulisan
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-xs font-black uppercase tracking-wider text-white backdrop-blur-sm transition-all hover:bg-white/20"
                >
                  Hubungi Redaksi
                </a>
              </div>
            </div>
          </section>

          {/* ===================================================
              FOOTER KREDIT
          =================================================== */}
          <div className="mt-12 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">
              HMPS MPI UIN SAYYID ALI RAHMATULLAH TULUNGAGUNG • KABINET ASTRA
              KARSA 2026
            </p>
          </div>
        </div>

        {/* =====================================================
            MODAL DETAIL BACA BERITA (ANIMATEPRESENCE)
        ===================================================== */}
        <AnimatePresence>
          {selectedBerita && (
            <motion.div
              key="berita-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2.5 sm:p-4 backdrop-blur-md"
              onClick={() => setSelectedBerita(null)}
            >
              <motion.div
                key="berita-modal-panel"
                initial={{ opacity: 0, scale: 0.93, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 18 }}
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
                className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl sm:rounded-[32px] border border-white/20 bg-white p-5 shadow-2xl sm:p-10"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Tombol Tutup */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedBerita(null)}
                  className="absolute right-4 top-4 sm:right-5 sm:top-5 z-20 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-lg transition-colors hover:bg-rose-500 hover:text-white cursor-pointer"
                  aria-label="Tutup"
                >
                  ✕
                </motion.button>

                {/* Meta Berita */}
                <div className="pr-11 sm:pr-12">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-400">
                    <span>{selectedBerita.tanggal}</span>
                    <span className="text-rose-400">•</span>
                    <span>{selectedBerita.waktu_baca}</span>
                    {selectedBerita.highlight && (
                      <>
                        <span className="text-rose-400">•</span>
                        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-600">
                          ★ Highlight
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-3 sm:mt-4 text-2xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
                    {selectedBerita.judul}
                  </h2>

                  {/* Profil Penulis */}
                  <div className="mt-4 sm:mt-5 flex items-center gap-3 border-y border-slate-100 py-3.5 sm:py-4">
                    <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-500 text-sm font-black text-white">
                      {selectedBerita.penulis.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {selectedBerita.penulis}
                      </p>
                      <p className="text-xs text-slate-400">
                        {selectedBerita.jabatan_penulis}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Foto Utama Berita */}
                <div className="relative mt-5 sm:mt-6 h-52 w-full overflow-hidden rounded-2xl sm:rounded-[24px] bg-slate-100 sm:h-[420px]">
                  <SafeImage
                    src={selectedBerita.foto_url}
                    alt={selectedBerita.judul}
                    fill
                    sizes="(max-width: 1024px) 100vw, 896px"
                    className="object-cover"
                  />
                </div>

                {/* Ringkasan & Isi Konten Lengkap */}
                <div className="mt-6 sm:mt-8 space-y-4 sm:space-y-5 text-sm sm:text-base leading-7 sm:leading-8 text-slate-700">
                  {selectedBerita.konten.map((paragraf, index) => (
                    <p key={`${selectedBerita.id}-${index}`}>{paragraf}</p>
                  ))}
                </div>

                {/* Baris Tombol Aksi & Bagikan */}
                <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-t border-slate-100 pt-5 sm:pt-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mr-1 text-xs font-semibold text-slate-400">
                      Bagikan:
                    </span>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleSalinTautan(selectedBerita.slug)}
                      className="rounded-full bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      {salinStatus ? "✓ Tautan Disalin" : "🔗 Salin Tautan"}
                    </motion.button>

                    <a
                      href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                        `${selectedBerita.judul} - Baca selengkapnya di warta resmi HMPS MPI: ${
                          typeof window !== "undefined" ? window.location.origin : ""
                        }${assetPath(`/berita#${selectedBerita.slug}`)}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-600 transition-colors hover:bg-emerald-500 hover:text-white"
                    >
                      WhatsApp
                    </a>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedBerita(null)}
                    className="w-full sm:w-auto rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-rose-600 cursor-pointer"
                  >
                    Tutup
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}