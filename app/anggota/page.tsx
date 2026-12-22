"use client";

import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { photoUrl } from "@/lib/assets";
import Navbar from "@/components/navbar";
import { AnimatePresence, motion } from "framer-motion";
import { SMOOTH_EASE } from "@/components/motion/MotionPrimitives";

export default function AnggotaPage() {
  const [anggotaList, setAnggotaList] = useState<any[]>([]);
  const [divisiList, setDivisiList] = useState<string[]>([
    "SEMUA",
    "BPH",
    "DUTA",
    "PERS",
    "PENDIDIKAN",
    "MSDA",
    "SOSIAL",
    "AGAMA",
    "BAMIT",
  ]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedDivisi, setSelectedDivisi] = useState("SEMUA");

  useEffect(() => {
    fetchAnggota();
  }, []);

  const fetchAnggota = async () => {
    setLoading(true);

    try {
      const [anggotaData, divisiData] = await Promise.all([
        fetchApi<any[]>("/api/anggota"),
        fetchApi<any[]>("/api/divisi"),
      ]);

      const mergedData = (anggotaData || []).map((mhs) => {
        const matchDivisi = (divisiData || []).find(
          (d) => d.id === mhs.divisi_id
        );

        return {
          ...mhs,
          divisi_nama: matchDivisi ? matchDivisi.nama : "UMUM",
        };
      });

      if (divisiData && divisiData.length > 0) {
        const dynamicNames = Array.from(
          new Set(
            divisiData
              .map((d) => String(d.nama || "").trim())
              .filter(Boolean)
          )
        );
        setDivisiList(["SEMUA", ...dynamicNames]);
      }

      setAnggotaList(mergedData);
    } catch (error) {
      console.error(
        "Gagal memuat anggota:",
        error instanceof Error ? error.message : error
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredAnggota = anggotaList.filter((item) => {
    const nama = String(item.nama || "").toLowerCase();
    const jabatan = String(item.jabatan || "").toLowerCase();
    const keyword = search.toLowerCase();

    const matchSearch =
      nama.includes(keyword) || jabatan.includes(keyword);

    const matchDivisi =
      selectedDivisi === "SEMUA" ||
      item.divisi_nama === selectedDivisi;

    return matchSearch && matchDivisi;
  });

  return (
    <>
      <Navbar />

      <main className="relative min-h-screen overflow-hidden bg-grid-maroon px-4 pb-20 pt-24 sm:px-6 sm:pt-32 text-white">

        {/* BACKGROUND GLOW */}

        <div className="pointer-events-none absolute inset-0 overflow-hidden">

          <div
            className="
              absolute
              -left-32
              top-20
              h-80
              w-80
              rounded-full
              bg-red-900/20
              blur-3xl
            "
          />

          <div
            className="
              absolute
              -right-32
              top-1/3
              h-96
              w-96
              rounded-full
              bg-red-600/10
              blur-3xl
            "
          />

          <div
            className="
              absolute
              left-1/2
              top-10
              h-64
              w-96
              -translate-x-1/2
              rounded-full
              bg-red-800/10
              blur-3xl
            "
          />

        </div>

        {/* CONTENT */}

        <div className="relative z-10 mx-auto max-w-7xl">

          {/* HEADER */}

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: SMOOTH_EASE }}
            className="mb-8 sm:mb-10 text-center"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#d5b9b7] sm:text-sm">
              KELUARGA BESAR
            </p>

            <h1
              className="
                text-3xl
                font-black
                uppercase
                tracking-tight
                text-white
                drop-shadow-[0_0_20px_rgba(255,23,68,0.35)]
                sm:text-5xl
                md:text-6xl
              "
            >
              DAFTAR ANGGOTA
            </h1>

            <div className="my-4 flex items-center justify-center gap-3">
              <div className="h-px w-12 bg-red-500/60" />

              <span className="text-red-400 drop-shadow-[0_0_10px_#ff1744]">
                ✦
              </span>

              <div className="h-px w-12 bg-red-500/60" />
            </div>

            <p className="mx-auto max-w-2xl text-xs sm:text-sm md:text-base leading-relaxed text-gray-200">
              Seluruh Anggota Aktif Himpunan Mahasiswa Program Studi
              Manajemen Pendidikan Islam Kabinet{" "}
              <span className="font-bold text-red-300">
                ASTRA KARSA 2026
              </span>
              .
            </p>
          </motion.div>

          {/* SEARCH */}

          <div className="mb-8 flex justify-center">

            <div className="relative w-full sm:w-[450px]">

              <div
                className="
                  absolute
                  -inset-1
                  rounded-2xl
                  bg-red-600/30
                  blur-lg
                  opacity-0
                  transition
                  duration-300
                  focus-within:opacity-100
                "
              />

              <div
                className="
                  relative
                  flex
                  items-center
                  rounded-2xl
                  border
                  border-white/20
                  bg-black/40
                  backdrop-blur-xl
                  transition
                  duration-300
                  focus-within:border-red-400/60
                  focus-within:shadow-[0_0_25px_rgba(255,23,68,0.25)]
                "
              >

                <div className="pl-5 text-gray-300">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="m21 21-4.35-4.35m1.35-5.65a7 7 0 1 1-14 0 7 7 0 0 1 14 0z"
                    />
                  </svg>
                </div>

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama atau jabatan..."
                  className="
                    w-full
                    bg-transparent
                    px-4
                    py-4
                    text-sm
                    text-white
                    outline-none
                    placeholder:text-gray-400
                  "
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="mr-4 text-gray-400 hover:text-red-400"
                  >
                    ✕
                  </button>
                )}

              </div>

            </div>

          </div>

          {/* FILTER DIVISI */}

          <div className="no-scrollbar mb-8 sm:mb-10 flex flex-nowrap overflow-x-auto sm:flex-wrap sm:justify-center gap-2 pb-1">
            {divisiList.map((div) => {
              const active = selectedDivisi === div;

              return (
                <motion.button
                  key={div}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelectedDivisi(div)}
                  className={`relative shrink-0 rounded-xl px-3.5 sm:px-4 py-2 sm:py-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer ${
                    active
                      ? "text-white"
                      : "border border-white/20 bg-black/30 text-[#d5b9b7] backdrop-blur-md hover:border-red-400/50 hover:bg-red-900/20 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="anggota-divisi-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      className="absolute inset-0 rounded-xl border border-red-400 bg-gradient-to-r from-red-900 to-red-600 shadow-[0_0_20px_rgba(255,23,68,0.45)]"
                    />
                  )}
                  <span className="relative z-10">{div}</span>
                </motion.button>
              );
            })}
          </div>

          {/* JUMLAH DATA */}

          {!loading && (
            <div className="mb-5 flex items-center justify-between">

              <p className="text-xs text-gray-300">
                Menampilkan{" "}
                <span className="font-bold text-red-400">
                  {filteredAnggota.length}
                </span>{" "}
                anggota
              </p>

              {selectedDivisi !== "SEMUA" && (
                <button
                  type="button"
                  onClick={() => setSelectedDivisi("SEMUA")}
                  className="text-xs text-gray-300 transition hover:text-red-400"
                >
                  Reset filter
                </button>
              )}

            </div>
          )}

          {/* LOADING */}

          {loading && (
            <div className="flex flex-col items-center justify-center py-24">

              <div
                className="
                  h-14
                  w-14
                  animate-spin
                  rounded-full
                  border-2
                  border-red-500/20
                  border-t-red-500
                  shadow-[0_0_25px_rgba(255,23,68,0.4)]
                "
              />

              <p className="mt-5 text-sm text-gray-300">
                Memuat data anggota...
              </p>

            </div>
          )}

          {/* DATA KOSONG */}

          {!loading && filteredAnggota.length === 0 && (
            <div
              className="
                rounded-3xl
                border
                border-white/20
                bg-black/30
                px-6
                py-20
                text-center
                backdrop-blur-xl
              "
            >

              <div className="mb-4 text-5xl text-red-400">
                ⌁
              </div>

              <p className="font-semibold text-white">
                Anggota tidak ditemukan
              </p>

              <p className="mt-2 text-sm text-gray-300">
                Coba gunakan kata kunci atau divisi lainnya.
              </p>

            </div>
          )}

          {/* GRID */}

          {!loading && filteredAnggota.length > 0 && (
            <motion.div
              layout
              className="
                grid
                grid-cols-1
                gap-4
                sm:grid-cols-2
                sm:gap-6
                md:grid-cols-3
                lg:grid-cols-4
              "
            >
              <AnimatePresence mode="popLayout">
                {filteredAnggota.map((mhs, idx) => (
                  <motion.div
                    key={mhs.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{
                      duration: 0.35,
                      delay: Math.min(idx * 0.035, 0.25),
                      ease: SMOOTH_EASE,
                    }}
                    whileHover={{ y: -6 }}
                    className="
                      group
                      relative
                      rounded-3xl
                    "
                  >

                  {/* GLOW DI BELAKANG CARD */}

                  <div
                    className="
                      absolute
                      -inset-1
                      rounded-3xl
                      bg-red-600/0
                      blur-xl
                      transition
                      duration-500
                      group-hover:bg-red-600/30
                    "
                  />

                  {/* CARD */}

                  <div
                    className="
                      relative
                      h-full
                      overflow-hidden
                      rounded-3xl
                      border
                      border-white/20
                      bg-black/40
                      shadow-[0_10px_35px_rgba(0,0,0,0.25)]
                      backdrop-blur-xl
                      transition-all
                      duration-500
                      group-hover:border-red-400/60
                      group-hover:shadow-[0_0_35px_rgba(255,23,68,0.3)]
                    "
                  >

                    {/* FOTO */}

                    <div className="relative h-64 sm:h-72 lg:h-80 w-full overflow-hidden bg-black/30">

                      <img
                        src={photoUrl(mhs.foto_url, "/assets/logo-hmps.png")}
                        alt={mhs.nama || "Anggota"}
                        className="
                          h-full
                          w-full
                          object-cover
                          object-top
                          transition-transform
                          duration-700
                          group-hover:scale-110
                        "
                      />

                      {/* GRADIENT BAWAH FOTO */}

                      <div
                        className="
                          absolute
                          inset-x-0
                          bottom-0
                          h-32
                          bg-gradient-to-t
                          from-black
                          to-transparent
                        "
                      />

                      {/* GLOW MERAH FOTO */}

                      <div
                        className="
                          absolute
                          inset-0
                          bg-red-500/0
                          transition
                          duration-500
                          group-hover:bg-red-500/10
                        "
                      />

                      {/* BADGE DIVISI */}

                      <div className="absolute left-4 top-4">

                        <span
                          className="
                            inline-flex
                            items-center
                            gap-2
                            rounded-full
                            border
                            border-red-400/40
                            bg-black/60
                            px-3
                            py-1.5
                            text-[9px]
                            font-bold
                            uppercase
                            tracking-widest
                            text-red-200
                            shadow-[0_0_15px_rgba(255,23,68,0.25)]
                            backdrop-blur-md
                          "
                        >

                          <span className="h-1.5 w-1.5 rounded-full bg-red-400 shadow-[0_0_8px_#ff1744]" />

                          {mhs.divisi_nama}

                        </span>

                      </div>

                      {/* SHINE */}

                      <div
                        className="
                          absolute
                          inset-y-0
                          left-[-100%]
                          w-1/2
                          skew-x-[-20deg]
                          bg-gradient-to-r
                          from-transparent
                          via-white/20
                          to-transparent
                          transition-all
                          duration-700
                          group-hover:left-[150%]
                        "
                      />

                    </div>

                    {/* INFORMASI */}

                    <div className="p-5 text-center">

                      <h3
                        className="
                          line-clamp-2
                          text-base
                          font-extrabold
                          text-white
                          transition
                          duration-300
                          group-hover:text-red-300
                          sm:text-lg
                        "
                      >
                        {mhs.nama}
                      </h3>

                      {/* PEMBATAS */}

                      <div className="my-4 flex items-center justify-center gap-2">

                        <div className="h-px w-8 bg-red-500/40" />

                        <span className="text-[8px] text-red-400">
                          ✦
                        </span>

                        <div className="h-px w-8 bg-red-500/40" />

                      </div>

                      <p
                        className="
                          line-clamp-1
                          text-xs
                          font-medium
                          text-gray-300
                          transition
                          duration-300
                          group-hover:text-white
                        "
                      >
                        {mhs.jabatan || "Anggota"}
                      </p>

                    </div>

                  </div>

                </motion.div>
              ))}
              </AnimatePresence>

            </motion.div>
          )}

        </div>
      </main>
    </>
  );
}