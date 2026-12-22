"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/navbar";
import { fetchApi } from "@/lib/api";
import { assetPath, photoUrl } from "@/lib/assets";
import { motion } from "framer-motion";
import {
  SMOOTH_EASE,
  StaggerItem,
  StaggerList,
} from "@/components/motion/MotionPrimitives";

interface ProkerItem {
  id: string;
  nama: string;
  kategori: string;
  deskripsi?: string | null;
  status: string;
  foto_url?: string | null;
  created_at?: string;
}

const STATUS_BADGE_STYLES: Record<string, string> = {
  TERLAKSANA: "bg-green-500/80 text-white border-green-400",
  BERJALAN: "bg-sky-500/80 text-white border-sky-400",
  PERENCANAAN: "bg-amber-500/80 text-white border-amber-400",
  "SEGERA HADIR": "bg-rose-500/80 text-white border-rose-400",
};

function ProkerImage({ src, alt }: { src: string; alt: string }) {
  const fallback = assetPath("/assets/proker-1.jpg");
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
      className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
    />
  );
}

export default function ProkerPage() {
  const [daftarProker, setDaftarProker] = useState<ProkerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProker = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchApi<ProkerItem[]>("/api/proker");
      setDaftarProker(data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat data program kerja"
      );
      setDaftarProker([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProker();
  }, [fetchProker]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-grid-maroon pt-24 sm:pt-32 pb-16 sm:pb-20 px-4 text-white">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: SMOOTH_EASE }}
          >
            <h2 className="text-xs sm:text-sm md:text-xl font-semibold tracking-widest text-[#D5B9B7] uppercase mb-1">
              AGENDA UTAMA KABINET
            </h2>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-wide mb-3 drop-shadow-md">
              PROGRAM KERJA ASTRA KARSA
            </h1>
            <p className="text-gray-200 text-xs sm:text-sm md:text-base max-w-xl mx-auto mb-8 sm:mb-12">
              Rangkaian program kerja dan agenda kegiatan Himpunan Mahasiswa
              Program Studi Manajemen Pendidikan Islam 2026.
            </p>
          </motion.div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 rounded-2xl border border-red-400/40 bg-red-950/60 p-5 text-left max-w-2xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div>
                <p className="text-sm font-bold text-red-200">
                  Gagal memuat program kerja
                </p>
                <p className="text-xs text-red-200/80 mt-1">{error}</p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={fetchProker}
                className="rounded-full bg-white/15 hover:bg-white/25 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
              >
                Coba Lagi
              </motion.button>
            </motion.div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-80 rounded-3xl bg-black/40 border border-white/15 animate-pulse"
                />
              ))}
            </div>
          ) : daftarProker.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: SMOOTH_EASE }}
              className="rounded-3xl border border-white/20 bg-black/40 backdrop-blur-md p-8 sm:p-12 max-w-xl mx-auto"
            >
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                Belum Ada Program Kerja
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-gray-300">
                Data program kerja belum ditambahkan ke database.
              </p>
              <Link
                href="/admin"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#770000] shadow-lg transition hover:bg-[#f8e7e7] active:scale-95"
              >
                Kelola di Panel Admin →
              </Link>
            </motion.div>
          ) : (
            <StaggerList className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 text-left">
              {daftarProker.map((proker) => {
                const statusKey = (proker.status || "PERENCANAAN").toUpperCase();
                const badgeStyle =
                  STATUS_BADGE_STYLES[statusKey] ||
                  "bg-white/20 text-white border-white/30";

                return (
                  <StaggerItem key={proker.id}>
                    <motion.div
                      whileHover={{ y: -7 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{ type: "spring", stiffness: 300, damping: 22 }}
                      className="h-full bg-black/40 backdrop-blur-md rounded-3xl border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.08)] hover:border-white/60 hover:shadow-[0_0_30px_rgba(255,255,255,0.22)] transition-colors duration-300 flex flex-col justify-between overflow-hidden group"
                    >
                      <div>
                        <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-black/60">
                          <ProkerImage
                            src={photoUrl(proker.foto_url, "/assets/proker-1.jpg")}
                            alt={proker.nama}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 p-3.5 sm:p-4 flex flex-col justify-between">
                            <div className="flex flex-wrap justify-between items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[#D5B9B7] border border-white/20 shadow-md">
                                {proker.kategori}
                              </span>
                              <span
                                className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-md border ${badgeStyle}`}
                              >
                                {statusKey}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="p-5 sm:p-6">
                          <h3 className="text-base sm:text-xl font-extrabold text-white group-hover:text-[#ff9999] transition-colors mb-2">
                            {proker.nama}
                          </h3>
                          <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">
                            {proker.deskripsi ||
                              "Agenda kegiatan HMPS MPI Kabinet Astra Karsa 2026."}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 border-t border-white/10 flex items-center justify-between">
                        <span className="text-xs text-gray-400 font-medium">
                          Kabinet ASTRA KARSA 2026
                        </span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#ff4d4d] shadow-[0_0_8px_#ff4d4d] animate-pulse"></span>
                      </div>
                    </motion.div>
                  </StaggerItem>
                );
              })}
            </StaggerList>
          )}
        </div>
      </main>
    </>
  );
}
