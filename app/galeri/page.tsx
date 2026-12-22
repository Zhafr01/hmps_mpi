"use client";

import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/navbar";
import { useState, useEffect, useCallback } from "react";
import { fetchApi } from "@/lib/api";
import { assetPath, photoUrl } from "@/lib/assets";

interface GaleriItem {
  id: string;
  judul: string;
  kategori: string;
  foto_url: string;
  created_at?: string;
}

function getBentoSpan(index: number): string {
  const pos = index % 6;
  if (pos === 0) return "col-span-1 md:col-span-2 md:row-span-2 h-[320px] md:h-auto";
  if (pos === 3) return "col-span-1 md:col-span-2 h-[260px] md:h-auto";
  return "col-span-1 h-[260px] md:h-auto";
}

function GaleriImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const fallback = assetPath("/assets/fotbar-hmps.jpg");
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <Image
      src={imgSrc}
      alt={alt}
      fill
      unoptimized
      onError={() => setImgSrc(fallback)}
      className={className}
    />
  );
}

export default function GaleriPage() {
  const [daftarGaleri, setDaftarGaleri] = useState<GaleriItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<{
    src: string;
    judul: string;
  } | null>(null);

  const fetchGaleri = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<GaleriItem[]>("/api/galeri");
      setDaftarGaleri(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data galeri");
      setDaftarGaleri([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGaleri();
  }, [fetchGaleri]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-grid-maroon pt-28 pb-20 px-4 text-white">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <h2 className="text-xs sm:text-sm md:text-xl font-semibold tracking-widest text-[#D5B9B7] uppercase mb-1">
              MOMEN & DOKUMENTASI
            </h2>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-wide mb-3 drop-shadow-md">
              GALERI KABINET ASTRA KARSA
            </h1>
            <p className="text-gray-200 text-xs sm:text-sm md:text-base max-w-lg mx-auto">
              Sentuh salah satu foto untuk melihat tampilan penuh dari setiap
              momen kebersamaan dan kegiatan HMPS MPI.
            </p>
          </div>

          {error && (
            <div className="mb-8 rounded-2xl border border-red-400/40 bg-red-950/60 p-5 max-w-2xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-red-200">
                  Gagal memuat galeri
                </p>
                <p className="text-xs text-red-200/80 mt-1">{error}</p>
              </div>
              <button
                type="button"
                onClick={fetchGaleri}
                className="rounded-full bg-white/15 hover:bg-white/25 px-4 py-2 text-xs font-bold text-white transition"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 md:auto-rows-[240px] gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`rounded-3xl bg-black/40 border border-white/15 animate-pulse ${getBentoSpan(
                    i
                  )}`}
                />
              ))}
            </div>
          ) : daftarGaleri.length === 0 ? (
            <div className="rounded-3xl border border-white/20 bg-black/40 backdrop-blur-md p-12 max-w-xl mx-auto text-center">
              <h3 className="text-xl font-extrabold text-white">
                Belum Ada Foto di Galeri
              </h3>
              <p className="mt-2 text-sm text-gray-300">
                Upload dokumentasi kegiatan melalui Panel Admin untuk
                menampilkannya di sini.
              </p>
              <Link
                href="/admin"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#770000] shadow-lg transition hover:bg-[#f8e7e7]"
              >
                Upload di Panel Admin →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 md:auto-rows-[240px] gap-4">
              {daftarGaleri.map((item, idx) => {
                const resolvedSrc = photoUrl(
                  item.foto_url,
                  "/assets/fotbar-hmps.jpg"
                );
                return (
                  <div
                    key={item.id}
                    onClick={() =>
                      setSelectedImage({ src: resolvedSrc, judul: item.judul })
                    }
                    className={`relative rounded-3xl overflow-hidden border border-white/20 shadow-2xl group cursor-pointer ${getBentoSpan(
                      idx
                    )} bg-black/50 backdrop-blur-md`}
                  >
                    <GaleriImage
                      src={resolvedSrc}
                      alt={item.judul}
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-500 filter brightness-[0.9] group-hover:brightness-100"
                    />

                    {/* Informasi Teks di Atas Foto */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-5 flex flex-col justify-end">
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-full text-white border border-white/30 w-max mb-1.5">
                        {item.kategori}
                      </span>
                      <h3 className="text-sm sm:text-base md:text-lg font-bold text-white drop-shadow-md">
                        {item.judul}
                      </h3>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Modal Lightbox untuk HP/Laptop */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-4xl w-full h-[70vh] sm:h-[80vh] rounded-2xl overflow-hidden border border-white/30 shadow-2xl">
            <GaleriImage
              src={selectedImage.src}
              alt={selectedImage.judul}
              className="object-contain"
            />
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="absolute top-3 right-3 bg-white/20 hover:bg-white/40 text-white font-bold px-3 py-1.5 rounded-full backdrop-blur-md border border-white/30 text-xs sm:text-sm"
            >
              ✕ Tutup
            </button>
          </div>
        </div>
      )}
    </>
  );
}
