"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import Navbar from "@/components/navbar";
import { fetchApi } from "@/lib/api";
import { photoUrl } from "@/lib/assets";
import { AnimatePresence, motion } from "framer-motion";
import {
  Reveal,
  SMOOTH_EASE,
  StaggerItem,
  StaggerList,
} from "@/components/motion/MotionPrimitives";

interface DivisiRow {
  id: string;
  nama: string;
  created_at?: string;
}

interface StrukturRow {
  id: string;
  nama: string;
  jabatan: string;
  level_order?: number | null;
  divisi_id?: string | null;
  foto_url?: string | null;
  created_at?: string;
}

interface BPHPerson {
  jabatan: string;
  nama: string;
  foto_url?: string | null;
}

const NORMALIZE_TEXT = (val?: string | null) =>
  (val || "")
    .toLowerCase()
    .replace(/sekertaris/g, "sekretaris")
    .replace(/\s+/g, " ")
    .trim();

function PengurusAvatar({
  fotoUrl,
  nama,
  className = "w-14 h-14 rounded-2xl",
  initialSize = "text-sm",
}: {
  fotoUrl?: string | null;
  nama?: string;
  className?: string;
  initialSize?: string;
}) {
  const initialUrl = useMemo(() => photoUrl(fotoUrl), [fotoUrl]);

  const [imgSrc, setImgSrc] = useState<string>(initialUrl);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImgSrc(initialUrl);
    setHasError(false);
  }, [initialUrl]);

  const handleImageError = () => {
    if (imgSrc.endsWith(".jpg")) {
      setImgSrc(imgSrc.replace(/\.jpg$/, ".JPG"));
      return;
    }
    if (imgSrc.endsWith(".JPG")) {
      setImgSrc(imgSrc.replace(/\.JPG$/, ".jpg"));
      return;
    }
    setHasError(true);
  };

  const getInitials = (fullName?: string) => {
    if (!fullName) return "?";
    const parts = fullName.trim().split(" ");
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  if (!imgSrc || hasError) {
    return (
      <div
        className={`${className} shrink-0 flex items-center justify-center bg-[#8f2525]/10 text-[#8f2525] font-black border border-[#8f2525]/20 shadow-inner ${initialSize}`}
        title={nama}
      >
        {getInitials(nama)}
      </div>
    );
  }

  return (
    <div className={`${className} shrink-0 relative overflow-hidden bg-[#e9dfd4]`}>
      <Image
        src={imgSrc}
        alt={nama || "Foto Pengurus"}
        fill
        sizes="80px"
        unoptimized
        onError={handleImageError}
        className="object-cover object-top transition duration-300 group-hover:scale-105"
      />
    </div>
  );
}

export default function StrukturPage() {
  const [divisiList, setDivisiList] = useState<DivisiRow[]>([]);
  const [strukturList, setStrukturList] = useState<StrukturRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [aktif, setAktif] = useState(0);

  // Ambil data murni dari tabel `struktur` dan `divisi` melalui backend API
  const fetchData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setIsSyncing(true);

    try {
      const [divData, strData] = await Promise.all([
        fetchApi<DivisiRow[]>("/api/divisi"),
        fetchApi<StrukturRow[]>("/api/struktur"),
      ]);

      if (divData) setDivisiList(divData);
      if (strData) setStrukturList(strData);
    } catch (err) {
      console.error("Gagal terhubung ke backend API:", err);
    } finally {
      if (!isSilent) setLoading(false);
      setIsSyncing(false);
    }
  }, []);

  // Fetch awal data `struktur` dan `divisi`
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Daftar Divisi Kepengurusan (BPH dikecualikan karena tampil di bagan pohon BPH)
  const departmentalDivisi = useMemo(() => {
    return divisiList.filter((d) => NORMALIZE_TEXT(d.nama) !== "bph");
  }, [divisiList]);

  // Divisi aktif terpilih
  const activeDivisi = departmentalDivisi[aktif] || {
    id: "dummy",
    nama: "MEMUAT DIVISI...",
  };

  // Helper pencocokan posisi BPH dari tabel `struktur`
  const getBPHPerson = useCallback(
    (targetJabatan: string, fallbackNama: string): BPHPerson => {
      const targetNorm = NORMALIZE_TEXT(targetJabatan);

      // Cari dari tabel `struktur`
      const matches = strukturList.filter((s) => {
        const j = NORMALIZE_TEXT(s.jabatan);
        return j === targetNorm || j.includes(targetNorm);
      });

      // Prioritaskan yang namanya bukan berupa placeholder "Nama ..."
      const bestMatch =
        matches.find(
          (m) => m.nama && !m.nama.toLowerCase().startsWith("nama ")
        ) || matches[0];

      if (bestMatch && bestMatch.nama && !bestMatch.nama.toLowerCase().startsWith("nama ")) {
        return {
          jabatan: targetJabatan,
          nama: bestMatch.nama,
          foto_url: bestMatch.foto_url || null,
        };
      }

      return {
        jabatan: targetJabatan,
        nama: bestMatch?.nama || fallbackNama,
        foto_url: bestMatch?.foto_url || null,
      };
    },
    [strukturList]
  );

  // Posisi Pembina (prioritaskan nama riil dosen jika ada)
  const pembina = useMemo(() => {
    const pembinaMatches = strukturList.filter((s) => {
      const j = NORMALIZE_TEXT(s.jabatan);
      return j.includes("pembina") || j.includes("koorprodi") || j.includes("koordinator prodi");
    });

    const realNama = pembinaMatches.find(
      (p) => p.nama && !p.nama.toLowerCase().startsWith("nama ")
    );

    return {
      jabatan: "Pembina / Koorprodi",
      nama: realNama?.nama || "Dr. Siti Khoirun nisak M.Pd.",
      foto_url: realNama?.foto_url || null,
    };
  }, [strukturList]);

  // Posisi BPH dari data tabel `struktur`
  const ketuaUmum = getBPHPerson("Ketua Umum", "Muhammad Ghofur Triwijaya");
  const wakilKetua = getBPHPerson("Wakil Ketua Umum", "Nur nihayati");
  const sekretaris = getBPHPerson("Sekretaris", "Annisa Farikhatul");
  const wakilSekretaris = getBPHPerson("Wakil Sekretaris", "Khevin Anggara W. P.");
  const bendahara = getBPHPerson("Bendahara", "Fina Yusriana");
  const wakilBendahara = getBPHPerson("Wakil Bendahara", "Herlina Umi Fadila");

  // Helper memeriksa apakah suatu item di tabel `struktur` termasuk ke divisi tertentu
  // Mendukung pengecekan divisi_id MAUPUN kata kunci pada kolom jabatan
  const isItemInDivisi = useCallback((item: StrukturRow, div: DivisiRow) => {
    // 1. Jika divisi_id cocok langsung
    if (item.divisi_id && item.divisi_id === div.id) {
      return true;
    }

    // 2. Jika dicocokkan berdasarkan nama divisi di dalam jabatan
    const j = NORMALIZE_TEXT(item.jabatan);
    const d = NORMALIZE_TEXT(div.nama).replace(/^divisi\s+/, "");

    if (d.includes("duta") && j.includes("duta")) return true;
    if (d.includes("pers") && j.includes("pers")) return true;
    if (d.includes("pendidikan") && j.includes("pendidikan")) return true;
    if (d.includes("msda") && j.includes("msda")) return true;
    if (d.includes("sosial") && j.includes("sosial")) return true;
    if (
      (d.includes("agama") || d.includes("keagamaan")) &&
      (j.includes("agama") || j.includes("keagamaan"))
    ) {
      return true;
    }
    if (
      (d.includes("bamit") || d.includes("bakat")) &&
      (j.includes("bamit") || j.includes("bakat"))
    ) {
      return true;
    }

    return false;
  }, []);

  // Anggota divisi aktif dari tabel `struktur`
  const divisionStrukturItems = useMemo(() => {
    if (!activeDivisi.id || activeDivisi.id === "dummy") return [];
    return strukturList.filter((s) => isItemInDivisi(s, activeDivisi));
  }, [strukturList, activeDivisi, isItemInDivisi]);

  // Ketua / Koordinator Divisi dari tabel `struktur`
  const divisiKetua = useMemo(() => {
    return (
      divisionStrukturItems.find((s) => {
        const j = NORMALIZE_TEXT(s.jabatan);
        return j.includes("koordinator") || j.includes("ketua");
      }) || null
    );
  }, [divisionStrukturItems]);

  // Sekretaris Divisi dari tabel `struktur`
  const divisiSekretaris = useMemo(() => {
    return (
      divisionStrukturItems.find((s) => {
        const j = NORMALIZE_TEXT(s.jabatan);
        return j.includes("sekretaris") && s.id !== divisiKetua?.id;
      }) || null
    );
  }, [divisionStrukturItems, divisiKetua]);

  // Anggota Divisi lainnya dari tabel `struktur`
  const divisiAnggotaLain = useMemo(() => {
    return divisionStrukturItems.filter(
      (s) => s.id !== divisiKetua?.id && s.id !== divisiSekretaris?.id
    );
  }, [divisionStrukturItems, divisiKetua, divisiSekretaris]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen overflow-hidden bg-[#f8f4ed] text-[#351313]">
        {/* =====================================================
            BACKGROUND DECORATION
        ====================================================== */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -left-40 top-40 h-[420px] w-[420px] rounded-full bg-[#8f2525]/5 blur-3xl" />
          <div className="absolute right-[-150px] top-[25%] h-[450px] w-[450px] rounded-full bg-[#c59b55]/10 blur-3xl" />
          <div className="absolute bottom-[-180px] left-1/2 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-[#8f2525]/5 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage: `
                linear-gradient(#5b1d1d 1px, transparent 1px),
                linear-gradient(90deg, #5b1d1d 1px, transparent 1px)
              `,
              backgroundSize: "45px 45px",
            }}
          />
        </div>

        {/* HERO */}
        <section className="relative px-4 pt-24 sm:px-8 sm:pt-32 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 sm:gap-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: SMOOTH_EASE }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold tracking-[0.28em] text-[#8f2525]">
                    Peta Organisasi
                  </span>
                </div>

                <h1 className="mt-4 sm:mt-5 text-4xl font-black leading-[0.94] tracking-[-0.04em] text-[#351313] sm:text-6xl lg:text-[6.5rem]">
                  Struktur
                  <br />
                  <span className="text-[#8f2525]">Astra Karsa</span>
                </h1>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12, ease: SMOOTH_EASE }}
                className="border-l-2 border-[#d9cbbd] pl-5 sm:pl-7"
              >
                <p className="text-sm sm:text-base leading-7 sm:leading-8 text-[#6b5555]">
                  Susunan kepengurusan Himpunan Mahasiswa Program Studi
                  Manajemen Pendidikan Islam, dalam satu kesatuan organisasi
                  Kabinet Astra Karsa periode 2026.
                </p>

                <div className="mt-4 flex items-center gap-4">
                  <motion.button
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => fetchData()}
                    disabled={isSyncing}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#8f2525] transition hover:text-[#5d1717] disabled:opacity-50 cursor-pointer"
                  >
                    <svg
                      className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                    Sinkronkan Data Struktur
                  </motion.button>
                </div>
              </motion.div>
            </div>

            <Reveal
              delay={0.18}
              className="mt-10 sm:mt-16 grid grid-cols-3 divide-x divide-[#d9cfc2] border-y border-[#d9cfc2]"
            >
              <div className="py-4 sm:py-6 pr-2 sm:pr-6">
                <div className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#8f2525]">
                  2026
                </div>
                <div className="mt-1 text-[10px] sm:text-xs text-[#927d7d]">
                  Periode kepengurusan
                </div>
              </div>
              <div className="py-4 sm:py-6 px-3 sm:px-6">
                <div className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#8f2525]">
                  {loading ? "--" : String(departmentalDivisi.length).padStart(2, "0")}
                </div>
                <div className="mt-1 text-[10px] sm:text-xs text-[#927d7d]">
                  Divisi aktif
                </div>
              </div>
              <div className="py-4 sm:py-6 pl-3 sm:pl-6">
                <div className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#8f2525]">
                  {loading ? "--" : `${strukturList.length}`}
                </div>
                <div className="mt-1 text-[10px] sm:text-xs text-[#927d7d]">
                  Pengurus di struktur
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* BPH — BPH dari tabel struktur */}
        <section className="relative px-4 py-16 sm:px-8 sm:py-24 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <Reveal className="mb-10 sm:mb-14 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold tracking-[0.25em] text-[#8f2525]">
                  Kepemimpinan
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-black text-[#351313]">
                  Badan Pengurus Harian
                </h2>
              </div>
              <p className="max-w-md text-xs leading-6 text-[#8a7676]">
                Susunan pimpinan inti yang mengoordinasikan seluruh program kerja dan divisi.
              </p>
            </Reveal>

            <div className="mx-auto max-w-4xl">
              <Reveal y={22} className="flex justify-center">
                <motion.div
                  whileHover={{ y: -4 }}
                  className="group flex w-full max-w-md items-center gap-4 rounded-3xl sm:rounded-[2rem] border border-[#d9cbbd] bg-white p-4 sm:p-6 shadow-[0_20px_60px_rgba(73,36,20,0.08)] transition-colors duration-300 hover:border-[#c59b55]"
                >
                  <PengurusAvatar
                    fotoUrl={pembina.foto_url}
                    nama={pembina.nama}
                    className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl"
                  />
                  <div className="text-left min-w-0">
                    <div className="text-[10px] font-bold tracking-[0.22em] text-[#a07a3b]">
                      {pembina.jabatan}
                    </div>
                    <h3 className="mt-1 text-base sm:text-lg font-black text-[#351313] break-words">
                      {pembina.nama}
                    </h3>
                  </div>
                </motion.div>
              </Reveal>

              <div className="mx-auto h-7 sm:h-10 w-px bg-[#bba99a]" />

              <div className="relative mx-auto hidden h-10 md:block">
                <div className="absolute left-1/4 right-1/4 top-0 h-px bg-[#bba99a]" />
                <div className="absolute left-1/4 top-0 h-10 w-px bg-[#bba99a]" />
                <div className="absolute right-1/4 top-0 h-10 w-px -translate-x-px bg-[#bba99a]" />
              </div>
              <div className="mx-auto h-4 w-px bg-[#bba99a] md:hidden" />

              <StaggerList className="grid gap-4 md:grid-cols-2 md:gap-8">
                <StaggerItem>
                  <motion.div
                    whileHover={{ y: -5, scale: 1.01 }}
                    className="group flex items-center gap-4 sm:gap-5 rounded-3xl sm:rounded-[2rem] bg-[#8f2525] p-5 sm:p-6 text-white shadow-[0_20px_60px_rgba(143,37,37,0.18)]"
                  >
                    <PengurusAvatar
                      fotoUrl={ketuaUmum.foto_url}
                      nama={ketuaUmum.nama}
                      className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl ring-2 ring-white/30"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold tracking-[0.25em] text-[#f2c9a7]">
                        Ketua Umum
                      </div>
                      <h3 className="mt-1 text-lg sm:text-2xl font-black break-words">
                        {ketuaUmum.nama}
                      </h3>
                    </div>
                  </motion.div>
                </StaggerItem>

                <StaggerItem>
                  <motion.div
                    whileHover={{ y: -5, scale: 1.01 }}
                    className="group flex items-center gap-4 sm:gap-5 rounded-3xl sm:rounded-[2rem] border border-[#d9cbbd] bg-white p-5 sm:p-6 shadow-[0_20px_60px_rgba(73,36,20,0.07)] transition-colors hover:border-[#8f2525]"
                  >
                    <PengurusAvatar
                      fotoUrl={wakilKetua.foto_url}
                      nama={wakilKetua.nama}
                      className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl ring-2 ring-[#8f2525]/20"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold tracking-[0.25em] text-[#8f2525]">
                        Wakil Ketua Umum
                      </div>
                      <h3 className="mt-1 text-lg sm:text-2xl font-black text-[#351313] break-words">
                        {wakilKetua.nama}
                      </h3>
                    </div>
                  </motion.div>
                </StaggerItem>
              </StaggerList>

              <div className="mx-auto h-7 sm:h-10 w-px bg-[#bba99a]" />

              <div className="relative mx-auto hidden h-10 lg:block">
                <div className="absolute left-[12.5%] right-[12.5%] top-0 h-px bg-[#bba99a]" />
                <div className="absolute left-[12.5%] top-0 h-10 w-px bg-[#bba99a]" />
                <div className="absolute left-[37.5%] top-0 h-10 w-px bg-[#bba99a]" />
                <div className="absolute left-[62.5%] top-0 h-10 w-px bg-[#bba99a]" />
                <div className="absolute left-[87.5%] top-0 h-10 w-px -translate-x-px bg-[#bba99a]" />
              </div>
              <div className="mx-auto h-4 w-px bg-[#bba99a] lg:hidden" />

              <StaggerList className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {[
                  sekretaris,
                  wakilSekretaris,
                  bendahara,
                  wakilBendahara,
                ].map((orang) => (
                  <StaggerItem key={orang.jabatan}>
                    <motion.div
                      whileHover={{ y: -5 }}
                      className="group flex h-full flex-col items-center rounded-2xl sm:rounded-3xl border border-[#ddd2c7] bg-white p-4 sm:p-5 text-center shadow-sm transition-colors duration-300 hover:border-[#8f2525] hover:shadow-md"
                    >
                      <PengurusAvatar
                        fotoUrl={orang.foto_url}
                        nama={orang.nama}
                        className="mb-3 h-12 w-12 sm:h-14 sm:w-14 rounded-full"
                      />
                      <div className="text-[9px] sm:text-[10px] font-bold tracking-[0.18em] text-[#8f2525]">
                        {orang.jabatan}
                      </div>
                      <h3 className="mt-1 text-xs sm:text-base font-black text-[#351313]">
                        {orang.nama}
                      </h3>
                    </motion.div>
                  </StaggerItem>
                ))}
              </StaggerList>
            </div>
          </div>
        </section>

        {/* DIVISI — data dari tabel `struktur` */}
        <section className="relative bg-[#eee7de] px-4 py-16 sm:px-8 sm:py-24 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <Reveal className="mb-8 sm:mb-12 max-w-2xl">
              <span className="text-xs font-bold tracking-[0.25em] text-[#8f2525]">
                Direktori Struktur
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#351313]">
                Divisi Kepengurusan
              </h2>
              <p className="mt-3 sm:mt-4 text-sm leading-7 text-[#735f5f]">
                Pilih salah satu divisi untuk melihat susunan koordinator, sekretaris, dan anggotanya.
              </p>
            </Reveal>

            {loading ? (
              /* Loading Skeleton */
              <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <div
                      key={i}
                      className="h-14 animate-pulse rounded-2xl bg-white/70"
                    />
                  ))}
                </div>
                <div className="h-96 animate-pulse rounded-[2rem] bg-white/70 p-10" />
              </div>
            ) : departmentalDivisi.length === 0 ? (
              <div className="rounded-[2rem] border border-[#d9cbbd] bg-white p-12 text-center">
                <p className="font-bold text-[#8f2525]">
                  Belum ada data divisi di database.
                </p>
                <p className="mt-2 text-xs text-[#735f5f]">
                  Silakan tambahkan divisi di tabel <code>divisi</code> pada PostgreSQL.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:gap-6 lg:grid-cols-[300px_1fr]">
                {/* Daftar Tab Divisi */}
                <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                  {departmentalDivisi.map((div, index) => {
                    const isAktif = index === aktif;
                    const membersCount = strukturList.filter((s) =>
                      isItemInDivisi(s, div)
                    ).length;

                    return (
                      <motion.button
                        key={div.id}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setAktif(index)}
                        className={`relative flex shrink-0 items-center justify-between gap-3 sm:gap-4 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 text-left transition-colors duration-200 lg:shrink cursor-pointer ${
                          isAktif
                            ? "text-white"
                            : "bg-white text-[#4b3636] hover:bg-[#f5ede4]"
                        }`}
                      >
                        {isAktif && (
                          <motion.span
                            layoutId="struktur-active-divisi"
                            transition={{ type: "spring", stiffness: 360, damping: 28 }}
                            className="absolute inset-0 rounded-2xl bg-[#8f2525] shadow-[0_15px_40px_rgba(143,37,37,0.18)]"
                          />
                        )}
                        <div className="relative z-10 flex items-center gap-3 sm:gap-4">
                          <span
                            className={`text-xs font-black ${
                              isAktif ? "text-white/60" : "text-[#c9b8a4]"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="whitespace-nowrap text-xs sm:text-sm font-bold lg:whitespace-normal">
                            {div.nama.replace(/^DIVISI\s+/i, "")}
                          </span>
                        </div>

                        <span
                          className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isAktif
                              ? "bg-white/20 text-white"
                              : "bg-[#eee7de] text-[#8a7676]"
                          }`}
                        >
                          {membersCount}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Detail divisi aktif dengan transisi AnimatePresence */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeDivisi.id}
                    initial={{ opacity: 0, y: 14, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.99 }}
                    transition={{ duration: 0.3, ease: SMOOTH_EASE }}
                    className="rounded-3xl sm:rounded-[2rem] border border-[#d8cbbd] bg-[#fffdf9] p-5 shadow-[0_12px_35px_rgba(68,44,28,0.06)] sm:p-10"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-5 border-b border-[#eee4da] pb-5 sm:pb-6">
                      <div>
                        <div className="text-xs font-bold tracking-[0.25em] text-[#a07a3b]">
                          Divisi {String(aktif + 1).padStart(2, "0")}
                        </div>
                        <h3 className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-black text-[#351313]">
                          {activeDivisi.nama.replace(/^DIVISI\s+/i, "")}
                        </h3>
                      </div>
                      <span className="self-start rounded-full bg-[#f3e9df] px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-bold text-[#8f2525]">
                        {divisionStrukturItems.length} pengurus di struktur
                      </span>
                    </div>

                    <div className="mt-5 sm:mt-6 grid gap-3.5 sm:gap-4 sm:grid-cols-2">
                      <motion.div
                        whileHover={{ y: -3 }}
                        className="flex items-center gap-4 rounded-2xl bg-[#8f2525] p-4 sm:p-5 text-white shadow-sm"
                      >
                        <PengurusAvatar
                          fotoUrl={divisiKetua?.foto_url}
                          nama={divisiKetua?.nama || "Belum Ditentukan"}
                          className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl ring-2 ring-white/20"
                        />
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold tracking-[0.2em] text-[#f0c7b3]">
                            {divisiKetua?.jabatan || "Ketua Divisi"}
                          </div>
                          <div className="mt-1 text-sm sm:text-base font-bold break-words">
                            {divisiKetua?.nama || "(Belum diinput di tabel struktur)"}
                          </div>
                        </div>
                      </motion.div>

                      <motion.div
                        whileHover={{ y: -3 }}
                        className="flex items-center gap-4 rounded-2xl border border-[#e7ddd3] bg-[#faf7f2] p-4 sm:p-5 shadow-sm"
                      >
                        <PengurusAvatar
                          fotoUrl={divisiSekretaris?.foto_url}
                          nama={divisiSekretaris?.nama || "Belum Ditentukan"}
                          className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl ring-2 ring-[#8f2525]/10"
                        />
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold tracking-[0.2em] text-[#9d8888]">
                            {divisiSekretaris?.jabatan || "Sekretaris Divisi"}
                          </div>
                          <div className="mt-1 text-sm sm:text-base font-bold text-[#4b3636] break-words">
                            {divisiSekretaris?.nama || "(Belum diinput di tabel struktur)"}
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    <div className="mt-7 sm:mt-8">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="text-[10px] font-bold tracking-[0.2em] text-[#9b8787]">
                          Anggota Divisi ({divisiAnggotaLain.length})
                        </div>
                      </div>

                      {divisiAnggotaLain.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#d8cbbd] p-5 sm:p-6 text-center">
                          <p className="text-xs text-[#a39090]">
                            Belum ada anggota tambahan di tabel <code>struktur</code> untuk divisi ini.
                          </p>
                        </div>
                      ) : (
                        <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                          {divisiAnggotaLain.map((agt, idx) => (
                            <motion.div
                              key={agt.id}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.04, duration: 0.3, ease: SMOOTH_EASE }}
                              whileHover={{ y: -3 }}
                              className="group flex items-center gap-3 rounded-2xl border border-[#e7ddd3] bg-[#faf7f2] p-3 transition-colors duration-200 hover:border-[#8f2525] hover:bg-white hover:shadow-sm"
                            >
                              <PengurusAvatar
                                fotoUrl={agt.foto_url}
                                nama={agt.nama}
                                className="h-10 w-10 rounded-xl"
                                initialSize="text-xs"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-bold text-[#4b3636] group-hover:text-[#8f2525]">
                                  {agt.nama}
                                </p>
                                <p className="truncate text-[10px] text-[#9b8787]">
                                  {agt.jabatan || "Anggota"}
                                </p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>

        {/* CLOSING */}
        <section className="relative px-4 py-16 sm:px-8 sm:py-28 lg:px-12">
          <Reveal scale={0.96} className="mx-auto max-w-5xl">
            <div className="relative overflow-hidden rounded-3xl sm:rounded-[2.5rem] bg-[#8f2525] px-6 py-12 text-center text-white shadow-[0_30px_80px_rgba(143,37,37,0.18)] sm:px-12 sm:py-20">
              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
              <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-white/10" />

              <div className="relative">
                <div className="mb-4 sm:mb-5 text-[9px] font-bold tracking-[0.35em] text-[#f1c8b4]">
                  ASTRA KARSA • 2026
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
                  Satu Struktur.
                  <br />
                  Satu Gerakan.
                </h2>

                <div className="mx-auto mt-6 sm:mt-7 h-1 w-16 rounded-full bg-[#d9ad65]" />

                <p className="mx-auto mt-6 sm:mt-7 max-w-2xl text-sm leading-7 text-white/70">
                  Setiap posisi memiliki peran, setiap divisi memiliki
                  tanggung jawab, dan seluruh elemen bergerak bersama untuk
                  mewujudkan Astra Karsa.
                </p>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
    </>
  );
}
