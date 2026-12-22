"use client";

import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/navbar";
import { useState, useEffect, useCallback } from "react";
import { fetchApi } from "@/lib/api";
import { assetPath, photoUrl } from "@/lib/assets";
import { AnimatePresence, motion } from "framer-motion";
import {
  SMOOTH_EASE,
  StaggerItem,
  StaggerList,
} from "@/components/motion/MotionPrimitives";

interface GaleriItem {
  id: string;
  judul: string;
  kategori: string;
  foto_url: string;
  created_at?: string;
}

function getBentoSpan(index: number): string {
  const pos = index % 6;
  if (pos === 0)
    return "col-span-1 md:col-span-2 md:row-span-2 h-[260px] sm:h-[320px] md:h-auto";
  if (pos === 3)
    return "col-span-1 md:col-span-2 h-[230px] sm:h-[260px] md:h-auto";
  return "col-span-1 h-[230px] sm:h-[260px] md:h-auto";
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
    kategori: string;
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

  useEffect(() => {
    if (!selectedImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedImage(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedImage]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-grid-maroon pt-24 sm:pt-28 pb-16 sm:pb-20 px-4 text-white">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: SMOOTH_EASE }}
            className="text-center mb-8 sm:mb-10"
          >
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
          </motion.div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 rounded-2xl border border-red-400/40 bg-red-950/60 p-5 max-w-2xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div>
                <p className="text-sm font-bold text-red-200">
                  Gagal memuat galeri
                </p>
                <p className="text-xs text-red-200/80 mt-1">{error}</p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={fetchGaleri}
                className="rounded-full bg-white/15 hover:bg-white/25 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                Coba Lagi
              </motion.button>
            </motion.div>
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
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: SMOOTH_EASE }}
              className="rounded-3xl border border-white/20 bg-black/40 backdrop-blur-md p-8 sm:p-12 max-w-xl mx-auto text-center"
            >
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                Belum Ada Foto di Galeri
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-gray-300">
                Upload dokumentasi kegiatan melalui Panel Admin untuk
                menampilkannya di sini.
              </p>
              <Link
                href="/admin"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#770000] shadow-lg transition hover:bg-[#f8e7e7] active:scale-95"
              >
                Upload di Panel Admin →
              </Link>
            </motion.div>
          ) : (
            <StaggerList className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 md:auto-rows-[240px] gap-3.5 sm:gap-4">
              {daftarGaleri.map((item, idx) => {
                const resolvedSrc = photoUrl(
                  item.foto_url,
                  "/assets/fotbar-hmps.jpg"
                );
                return (
                  <StaggerItem
                    key={item.id}
                    className={getBentoSpan(idx)}
                  >
                    <motion.div
                      whileHover={{ y: -4, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                      onClick={() =>
                        setSelectedImage({
                          src: resolvedSrc,
                          judul: item.judul,
                          kategori: item.kategori,
                        })
                      }
                      className="relative h-full w-full rounded-3xl overflow-hidden border border-white/20 shadow-2xl group cursor-pointer bg-black/50 backdrop-blur-md"
                    >
                      <GaleriImage
                        src={resolvedSrc}
                        alt={item.judul}
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500 filter brightness-[0.9] group-hover:brightness-100"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-4 sm:p-5 flex flex-col justify-end">
                        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-full text-white border border-white/30 w-max mb-1.5">
                          {item.kategori}
                        </span>
                        <h3 className="text-sm sm:text-base md:text-lg font-bold text-white drop-shadow-md">
                          {item.judul}
                        </h3>
                      </div>
                    </motion.div>
                  </StaggerItem>
                );
              })}
            </StaggerList>
          )}
        </div>
      </main>

      {/* Modal Lightbox dengan AnimatePresence */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            key="galeri-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 cursor-pointer"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full h-[74vh] sm:h-[82vh] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/25 bg-black shadow-2xl cursor-default"
            >
              <GaleriImage
                src={selectedImage.src}
                alt={selectedImage.judul}
                className="object-contain"
              />
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setSelectedImage(null)}
                className="absolute top-3 right-3 z-10 bg-black/60 hover:bg-white/30 text-white font-bold px-3.5 py-2 rounded-full backdrop-blur-md border border-white/30 text-xs sm:text-sm cursor-pointer"
              >
                ✕ Tutup
              </motion.button>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 sm:px-6 py-4 text-left">
                <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90">
                  {selectedImage.kategori}
                </span>
                <p className="mt-1 text-sm sm:text-base font-bold text-white">
                  {selectedImage.judul}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
