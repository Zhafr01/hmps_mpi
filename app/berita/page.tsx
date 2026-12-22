"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import Navbar from "@/components/navbar";
import { supabase } from "@/lib/supabase/client";

/* =========================================================
   TYPES SESUAI STRUKTUR SUPABASE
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

/* Komponen gambar dengan fallback aman untuk URL dari Supabase atau eksternal */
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
  const fallbackSrc = "/assets/fotbar-hmps.jpg";
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src]);

  const isExternalNonSupabase =
    imgSrc.startsWith("http") && !imgSrc.includes("supabase.co");

  return (
    <Image
      src={imgSrc}
      alt={alt || "Berita HMPS MPI"}
      fill={fill}
      priority={priority}
      sizes={sizes}
      unoptimized={isExternalNonSupabase}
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
     AMBIL DATA DARI SUPABASE
  ========================================================= */

  const fetchBerita = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);

    try {
      const { data, error } = await supabase
        .from("berita")
        .select(
          "id, judul, slug, tanggal, penulis, jabatan_penulis, waktu_baca, ringkasan, konten, foto_url, highlight, created_at"
        )
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Peringatan load berita dari Supabase:", error.message);
        setFetchError(error.message);
        setBeritaData([]);
        return;
      }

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
        const foto_url = row.foto_url?.trim() || "/assets/fotbar-hmps.jpg";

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
        err instanceof Error ? err.message : "Gagal terhubung ke database Supabase";
      console.error("Gagal terhubung ke Supabase:", err);
      setFetchError(msg);
      setBeritaData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* =========================================================
     LOAD PERTAMA & REALTIME SUBSCRIPTION
  ========================================================= */

  useEffect(() => {
    fetchBerita();

    // Berlangganan perubahan data realtime dari Supabase
    const channel = supabase
      .channel("berita-realtime-sync")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "berita",
        },
        () => {
          fetchBerita();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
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
    const url = `${window.location.origin}/berita#${slug}`;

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

      <main className="relative min-h-screen overflow-hidden bg-[#fff8f9] pb-24 pt-28 text-slate-900">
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

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          {/* ===================================================
              HERO SECTION
          =================================================== */}
          <section className="pb-12 pt-6 text-center sm:pb-14">
            <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-5 py-2 shadow-sm backdrop-blur-xl">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.7)]" />
                <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-rose-700 sm:text-xs">
                  Portal Warta • Astra Karsa 2026
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-bold uppercase tracking-wider backdrop-blur-xl ${
                  isLoading
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : fetchError
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isLoading
                      ? "animate-pulse bg-amber-500"
                      : fetchError
                      ? "bg-red-500"
                      : "animate-pulse bg-emerald-500"
                  }`}
                />
                {isLoading
                  ? "Menghubungkan Supabase..."
                  : fetchError
                  ? "Koneksi Gagal"
                  : "Supabase Live Terhubung"}
              </div>
            </div>

            <h1 className="mx-auto max-w-5xl text-4xl font-black leading-[0.98] tracking-[-0.04em] text-slate-950 sm:text-6xl md:text-7xl lg:text-8xl">
              KABAR & DINAMIKA
              <br />
              <span className="bg-gradient-to-r from-rose-600 via-red-500 to-pink-500 bg-clip-text text-transparent">
                HMPS MPI TERKINI.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              Menghadirkan kabar terbaru seputar kegiatan, prestasi, agenda
              akademik, pengabdian, dan berbagai dinamika mahasiswa Manajemen
              Pendidikan Islam UIN Sayyid Ali Rahmatullah Tulungagung.
            </p>

            <div className="mx-auto mt-8 flex max-w-xs items-center justify-center gap-3">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-rose-300" />
              <div className="h-2.5 w-2.5 rotate-45 bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]" />
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-rose-300" />
            </div>
          </section>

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
              ERROR ALERT (JIKA ADA MASALAH KONEKSI SUPABASE)
          =================================================== */}
          {fetchError && (
            <div className="mb-10 rounded-[24px] border border-red-200 bg-red-50 p-6 text-red-900 shadow-md">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-bold text-red-800">
                    Gagal Mengambil Data dari Supabase
                  </h3>
                  <p className="mt-1 text-xs text-red-600">
                    {fetchError}. Pastikan tabel &quot;berita&quot; telah dibuat
                    dan RLS (Row Level Security) mengizinkan akses SELECT publik.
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
            <section className="mb-16">
              <div className="group relative overflow-hidden rounded-[36px] border border-rose-100 bg-white p-2 shadow-2xl shadow-rose-200/40">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 via-transparent to-pink-500/10" />

                <div className="relative grid overflow-hidden rounded-[30px] bg-white lg:grid-cols-12">
                  {/* Foto Sorotan */}
                  <div className="relative min-h-[320px] overflow-hidden lg:col-span-6 lg:min-h-[500px]">
                    <SafeImage
                      src={beritaSorotan.foto_url}
                      alt={beritaSorotan.judul}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    <div className="absolute left-5 top-5">
                      <span className="rounded-full bg-white/95 px-4 py-2 text-[10px] font-black uppercase tracking-[0.15em] text-rose-600 shadow-lg backdrop-blur-md">
                        {beritaSorotan.highlight
                          ? "★ Sorotan Utama"
                          : "Berita Pilihan"}
                      </span>
                    </div>

                    <div className="absolute bottom-5 left-5 right-5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white/90">
                        <span>{beritaSorotan.tanggal}</span>
                        <span>•</span>
                        <span>{beritaSorotan.waktu_baca}</span>
                      </div>
                    </div>
                  </div>

                  {/* Teks Sorotan */}
                  <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-12">
                    <div>
                      <div className="mb-4 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-rose-500" />
                        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-rose-500">
                          Rekomendasi Redaksi
                        </span>
                      </div>

                      <h2 className="text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                        {beritaSorotan.judul}
                      </h2>

                      <p className="mt-5 line-clamp-4 text-sm leading-7 text-slate-600 sm:text-base">
                        {beritaSorotan.ringkasan}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedBerita(beritaSorotan)}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 to-red-500 px-6 py-3.5 text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-rose-300/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-300/60"
                      >
                        Baca Berita
                        <span className="text-base">→</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleSalinTautan(beritaSorotan.slug)
                        }
                        className="rounded-full border border-slate-200 bg-slate-50 px-5 py-3.5 text-xs font-bold text-slate-600 transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        {salinStatus ? "✓ Tautan Tersalin" : "Bagikan"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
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
                  artikel dari Supabase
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
                      : "Belum ada berita yang diinputkan ke Supabase. Tambahkan baris data pada tabel 'berita' di Supabase Dashboard untuk menampilkannya di sini."}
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
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {beritaTerfilter.map((berita) => (
                    <article
                      key={berita.id}
                      onClick={() => setSelectedBerita(berita)}
                      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[30px] border border-rose-100 bg-white p-4 shadow-lg shadow-rose-100/30 transition-all duration-500 hover:-translate-y-2 hover:border-rose-200 hover:shadow-2xl hover:shadow-rose-200/50"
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
                    </article>
                  ))}
                </div>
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
            MODAL DETAIL BACA BERITA
        ===================================================== */}
        {selectedBerita && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
            onClick={() => setSelectedBerita(null)}
          >
            <div
              className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[32px] border border-white/20 bg-white p-6 shadow-2xl sm:p-10"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Tombol Tutup */}
              <button
                type="button"
                onClick={() => setSelectedBerita(null)}
                className="absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-lg transition-all hover:bg-rose-500 hover:text-white"
                aria-label="Tutup"
              >
                ✕
              </button>

              {/* Meta Berita */}
              <div className="pr-12">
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

                <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
                  {selectedBerita.judul}
                </h2>

                {/* Profil Penulis */}
                <div className="mt-5 flex items-center gap-3 border-y border-slate-100 py-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-500 text-sm font-black text-white">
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
              <div className="relative mt-6 h-64 w-full overflow-hidden rounded-[24px] bg-slate-100 sm:h-[420px]">
                <SafeImage
                  src={selectedBerita.foto_url}
                  alt={selectedBerita.judul}
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className="object-cover"
                />
              </div>

              {/* Ringkasan & Isi Konten Lengkap */}
              <div className="mt-8 space-y-5 text-[15px] leading-8 text-slate-700 sm:text-base">
                {selectedBerita.konten.map((paragraf, index) => (
                  <p key={`${selectedBerita.id}-${index}`}>{paragraf}</p>
                ))}
              </div>

              {/* Baris Tombol Aksi & Bagikan */}
              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs font-semibold text-slate-400">
                    Bagikan:
                  </span>

                  <button
                    type="button"
                    onClick={() => handleSalinTautan(selectedBerita.slug)}
                    className="rounded-full bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-600 transition-all hover:bg-rose-50 hover:text-rose-600"
                  >
                    {salinStatus ? "✓ Tautan Disalin" : "🔗 Salin Tautan"}
                  </button>

                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                      `${selectedBerita.judul} - Baca selengkapnya di warta resmi HMPS MPI: ${
                        typeof window !== "undefined" ? window.location.origin : ""
                      }/berita#${selectedBerita.slug}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-600 transition-all hover:bg-emerald-500 hover:text-white"
                  >
                    WhatsApp
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBerita(null)}
                  className="rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-rose-600"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}