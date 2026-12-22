"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import Navbar from "@/components/navbar";
import { supabase } from "@/lib/supabase/client";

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
  const initialUrl = useMemo(() => {
    if (!fotoUrl || !fotoUrl.trim()) return "";
    const clean = fotoUrl.trim();
    if (
      clean.startsWith("http://") ||
      clean.startsWith("https://") ||
      clean.startsWith("/")
    ) {
      return clean;
    }
    return `/img_pengurus/${clean}`;
  }, [fotoUrl]);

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

  // Ambil data murni dari tabel `struktur` dan `divisi` di Supabase
  const fetchData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    setIsSyncing(true);

    try {
      const [
        { data: divData, error: divError },
        { data: strData, error: strError },
      ] = await Promise.all([
        supabase.from("divisi").select("*").order("nama", { ascending: true }),
        supabase.from("struktur").select("*").order("level_order", { ascending: true }),
      ]);

      if (divError) console.warn("Peringatan load divisi:", divError.message);
      if (strError) console.warn("Peringatan load struktur:", strError.message);

      if (divData) setDivisiList(divData);
      if (strData) setStrukturList(strData);
    } catch (err) {
      console.error("Gagal terhubung ke Supabase:", err);
    } finally {
      if (!isSilent) setLoading(false);
      setIsSyncing(false);
    }
  }, []);

  // Fetch awal dan subscribe Realtime ke tabel `struktur` dan `divisi`
  useEffect(() => {
    fetchData();

    const channel = supabase
      .channel("struktur-page-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "struktur" },
        () => {
          fetchData(true);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "divisi" },
        () => {
          fetchData(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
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

        {/* =====================================================
            HERO
        ====================================================== */}
        <section className="relative px-5 pt-32 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              {/* Headline */}
              <div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold tracking-[0.3em] text-[#8f2525]">
                    Peta Organisasi
                  </span>

                  {/* Supabase Live indicator badge */}
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 shadow-sm"
                    title="Data tersambung langsung ke tabel public.struktur di Supabase"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full bg-emerald-500 ${
                        isSyncing ? "animate-ping" : "animate-pulse"
                      }`}
                    />
                    {isSyncing ? "Menyinkronkan..." : "public.struktur (Live)"}
                  </span>
                </div>

                <h1 className="mt-5 text-6xl font-black leading-[0.92] tracking-[-0.04em] text-[#351313] sm:text-7xl lg:text-[6.5rem]">
                  Struktur
                  <br />
                  <span className="text-[#8f2525]">Astra Karsa</span>
                </h1>
              </div>

              {/* Description block with sync button */}
              <div className="border-l border-[#d9cbbd] pl-7">
                <p className="text-base leading-8 text-[#6b5555]">
                  Susunan kepengurusan Himpunan Mahasiswa Program Studi
                  Manajemen Pendidikan Islam, dalam satu kesatuan organisasi
                  Kabinet Astra Karsa periode 2026.
                </p>

                <div className="mt-4 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => fetchData()}
                    disabled={isSyncing}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#8f2525] transition hover:text-[#5d1717] disabled:opacity-50"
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
                  </button>
                </div>
              </div>
            </div>

            {/* Stat ticker — data tabel struktur */}
            <div className="mt-16 grid grid-cols-3 divide-x divide-[#d9cfc2] border-y border-[#d9cfc2]">
              <div className="py-6 pr-6">
                <div className="text-4xl font-black text-[#8f2525] sm:text-5xl">
                  2026
                </div>
                <div className="mt-1 text-xs text-[#927d7d]">
                  Periode kepengurusan
                </div>
              </div>
              <div className="py-6 px-6">
                <div className="text-4xl font-black text-[#8f2525] sm:text-5xl">
                  {loading ? "--" : String(departmentalDivisi.length).padStart(2, "0")}
                </div>
                <div className="mt-1 text-xs text-[#927d7d]">
                  Divisi aktif
                </div>
              </div>
              <div className="py-6 pl-6">
                <div className="text-4xl font-black text-[#8f2525] sm:text-5xl">
                  {loading ? "--" : `${strukturList.length}`}
                </div>
                <div className="mt-1 text-xs text-[#927d7d]">
                  Pengurus di struktur
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            BPH — BPH dari tabel struktur
        ====================================================== */}
        <section className="relative px-5 py-24 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="mb-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold tracking-[0.25em] text-[#8f2525]">
                  Kepemimpinan
                </span>
                <h2 className="mt-2 text-3xl font-black text-[#351313] sm:text-4xl">
                  Badan Pengurus Harian
                </h2>
              </div>
              <p className="max-w-md text-xs leading-6 text-[#8a7676]">
                Data BPH tersinkronisasi langsung dari tabel <code>public.struktur</code> di Supabase.
              </p>
            </div>

            <div className="mx-auto max-w-4xl">
              {/* PEMBINA */}
              <div className="flex justify-center">
                <div className="group flex w-full max-w-md items-center gap-4 rounded-[2rem] border border-[#d9cbbd] bg-white p-6 shadow-[0_20px_60px_rgba(73,36,20,0.08)] transition duration-300 hover:border-[#c59b55]">
                  <PengurusAvatar
                    fotoUrl={pembina.foto_url}
                    nama={pembina.nama}
                    className="h-16 w-16 rounded-2xl"
                  />
                  <div className="text-left">
                    <div className="text-[10px] font-bold tracking-[0.25em] text-[#a07a3b]">
                      {pembina.jabatan}
                    </div>
                    <h3 className="mt-1 text-lg font-black text-[#351313]">
                      {pembina.nama}
                    </h3>
                  </div>
                </div>
              </div>

              {/* connector: single line down */}
              <div className="mx-auto h-10 w-px bg-[#bba99a]" />

              {/* connector: branch into two */}
              <div className="relative mx-auto hidden h-10 md:block">
                <div className="absolute left-1/4 right-1/4 top-0 h-px bg-[#bba99a]" />
                <div className="absolute left-1/4 top-0 h-10 w-px bg-[#bba99a]" />
                <div className="absolute right-1/4 top-0 h-10 w-px -translate-x-px bg-[#bba99a]" />
              </div>
              <div className="mx-auto h-10 w-px bg-[#bba99a] md:hidden" />

              {/* KETUA / WAKIL */}
              <div className="grid gap-5 md:grid-cols-2 md:gap-8">
                {/* Ketua Umum */}
                <div className="group flex items-center gap-5 rounded-[2rem] bg-[#8f2525] p-6 text-white shadow-[0_20px_60px_rgba(143,37,37,0.18)] transition duration-300 hover:scale-[1.02]">
                  <PengurusAvatar
                    fotoUrl={ketuaUmum.foto_url}
                    nama={ketuaUmum.nama}
                    className="h-20 w-20 rounded-2xl ring-2 ring-white/30"
                  />
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.25em] text-[#f2c9a7]">
                      Ketua Umum
                    </div>
                    <h3 className="mt-1 text-xl font-black sm:text-2xl">
                      {ketuaUmum.nama}
                    </h3>
                  </div>
                </div>

                {/* Wakil Ketua Umum */}
                <div className="group flex items-center gap-5 rounded-[2rem] border border-[#d9cbbd] bg-white p-6 shadow-[0_20px_60px_rgba(73,36,20,0.07)] transition duration-300 hover:border-[#8f2525] hover:scale-[1.02]">
                  <PengurusAvatar
                    fotoUrl={wakilKetua.foto_url}
                    nama={wakilKetua.nama}
                    className="h-20 w-20 rounded-2xl ring-2 ring-[#8f2525]/20"
                  />
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.25em] text-[#8f2525]">
                      Wakil Ketua Umum
                    </div>
                    <h3 className="mt-1 text-xl font-black text-[#351313] sm:text-2xl">
                      {wakilKetua.nama}
                    </h3>
                  </div>
                </div>
              </div>

              {/* connector down */}
              <div className="mx-auto h-10 w-px bg-[#bba99a]" />

              {/* connector: branch into four */}
              <div className="relative mx-auto hidden h-10 lg:block">
                <div className="absolute left-[12.5%] right-[12.5%] top-0 h-px bg-[#bba99a]" />
                <div className="absolute left-[12.5%] top-0 h-10 w-px bg-[#bba99a]" />
                <div className="absolute left-[37.5%] top-0 h-10 w-px bg-[#bba99a]" />
                <div className="absolute left-[62.5%] top-0 h-10 w-px bg-[#bba99a]" />
                <div className="absolute left-[87.5%] top-0 h-10 w-px -translate-x-px bg-[#bba99a]" />
              </div>
              <div className="mx-auto h-10 w-px bg-[#bba99a] lg:hidden" />

              {/* SEKRETARIS / BENDAHARA */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  sekretaris,
                  wakilSekretaris,
                  bendahara,
                  wakilBendahara,
                ].map((orang) => (
                  <div
                    key={orang.jabatan}
                    className="group flex flex-col items-center rounded-3xl border border-[#ddd2c7] bg-white p-5 text-center shadow-sm transition duration-300 hover:border-[#8f2525] hover:shadow-md"
                  >
                    <PengurusAvatar
                      fotoUrl={orang.foto_url}
                      nama={orang.nama}
                      className="mb-3 h-14 w-14 rounded-full"
                    />
                    <div className="text-[10px] font-bold tracking-[0.2em] text-[#8f2525]">
                      {orang.jabatan}
                    </div>
                    <h3 className="mt-1 font-black text-[#351313]">
                      {orang.nama}
                    </h3>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            DIVISI — data dari tabel `struktur`
        ====================================================== */}
        <section className="relative bg-[#eee7de] px-5 py-24 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 max-w-2xl">
              <span className="text-xs font-bold tracking-[0.25em] text-[#8f2525]">
                Direktori Struktur
              </span>
              <h2 className="mt-2 text-4xl font-black tracking-tight text-[#351313] sm:text-5xl">
                Divisi Kepengurusan
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#735f5f]">
                Daftar pengurus divisi yang terdata di tabel <code>public.struktur</code> Supabase.
                Pilih salah satu divisi untuk melihat susunan koordinator, sekretaris, dan anggotanya.
              </p>
            </div>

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
                  Belum ada data divisi di Supabase.
                </p>
                <p className="mt-2 text-xs text-[#735f5f]">
                  Silakan tambahkan divisi di tabel <code>divisi</code> pada Supabase.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
                {/* Daftar Tab Divisi */}
                <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                  {departmentalDivisi.map((div, index) => {
                    const isAktif = index === aktif;
                    const membersCount = strukturList.filter((s) =>
                      isItemInDivisi(s, div)
                    ).length;

                    return (
                      <button
                        key={div.id}
                        onClick={() => setAktif(index)}
                        className={`flex shrink-0 items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left transition duration-300 lg:shrink ${
                          isAktif
                            ? "bg-[#8f2525] text-white shadow-[0_15px_40px_rgba(143,37,37,0.18)]"
                            : "bg-white text-[#4b3636] hover:bg-[#f5ede4]"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span
                            className={`text-xs font-black ${
                              isAktif ? "text-white/50" : "text-[#c9b8a4]"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="whitespace-nowrap text-sm font-bold lg:whitespace-normal">
                            {div.nama.replace(/^DIVISI\s+/i, "")}
                          </span>
                        </div>

                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            isAktif
                              ? "bg-white/20 text-white"
                              : "bg-[#eee7de] text-[#8a7676]"
                          }`}
                        >
                          {membersCount}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Detail divisi aktif */}
                <div className="rounded-[2rem] border border-[#d8cbbd] bg-[#fffdf9] p-7 shadow-[0_12px_35px_rgba(68,44,28,0.06)] sm:p-10">
                  {/* Header Divisi */}
                  <div className="flex items-start justify-between gap-5 border-b border-[#eee4da] pb-6">
                    <div>
                      <div className="text-xs font-bold tracking-[0.25em] text-[#a07a3b]">
                        Divisi {String(aktif + 1).padStart(2, "0")}
                      </div>
                      <h3 className="mt-2 text-3xl font-black text-[#351313]">
                        {activeDivisi.nama.replace(/^DIVISI\s+/i, "")}
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#f3e9df] px-4 py-2 text-xs font-bold text-[#8f2525]">
                      {divisionStrukturItems.length} pengurus di struktur
                    </span>
                  </div>

                  {/* Ketua & Sekretaris Divisi */}
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {/* Ketua Divisi */}
                    <div className="flex items-center gap-4 rounded-2xl bg-[#8f2525] p-5 text-white shadow-sm">
                      <PengurusAvatar
                        fotoUrl={divisiKetua?.foto_url}
                        nama={divisiKetua?.nama || "Belum Ditentukan"}
                        className="h-14 w-14 rounded-xl ring-2 ring-white/20"
                      />
                      <div>
                        <div className="text-[10px] font-bold tracking-[0.2em] text-[#f0c7b3]">
                          {divisiKetua?.jabatan || "Ketua Divisi"}
                        </div>
                        <div className="mt-1 text-base font-bold">
                          {divisiKetua?.nama || "(Belum diinput di tabel struktur)"}
                        </div>
                      </div>
                    </div>

                    {/* Sekretaris Divisi */}
                    <div className="flex items-center gap-4 rounded-2xl border border-[#e7ddd3] bg-[#faf7f2] p-5 shadow-sm">
                      <PengurusAvatar
                        fotoUrl={divisiSekretaris?.foto_url}
                        nama={divisiSekretaris?.nama || "Belum Ditentukan"}
                        className="h-14 w-14 rounded-xl ring-2 ring-[#8f2525]/10"
                      />
                      <div>
                        <div className="text-[10px] font-bold tracking-[0.2em] text-[#9d8888]">
                          {divisiSekretaris?.jabatan || "Sekretaris Divisi"}
                        </div>
                        <div className="mt-1 text-base font-bold text-[#4b3636]">
                          {divisiSekretaris?.nama || "(Belum diinput di tabel struktur)"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Anggota Divisi lainnya */}
                  <div className="mt-8">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="text-[10px] font-bold tracking-[0.2em] text-[#9b8787]">
                        Anggota Divisi ({divisiAnggotaLain.length})
                      </div>
                    </div>

                    {divisiAnggotaLain.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#d8cbbd] p-6 text-center">
                        <p className="text-xs text-[#a39090]">
                          Belum ada anggota tambahan di tabel <code>struktur</code> untuk divisi ini.
                        </p>
                        <p className="mt-1 text-[11px] text-[#7d6868]">
                          Untuk menambahkan: input baris baru di tabel <code>struktur</code> Supabase dengan memilih <code>divisi_id</code> divisi ini atau menuliskan nama divisi pada jabatan (misal: &quot;Anggota {activeDivisi.nama.replace(/^DIVISI\s+/i, "")}&quot;).
                        </p>
                      </div>
                    ) : (
                      <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                        {divisiAnggotaLain.map((agt) => (
                          <div
                            key={agt.id}
                            className="group flex items-center gap-3 rounded-2xl border border-[#e7ddd3] bg-[#faf7f2] p-3 transition duration-200 hover:border-[#8f2525] hover:bg-white hover:shadow-sm"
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
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* =====================================================
            CLOSING
        ====================================================== */}
        <section className="relative px-5 py-28 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-5xl">
            <div className="relative overflow-hidden rounded-[2.5rem] bg-[#8f2525] px-7 py-14 text-center text-white shadow-[0_30px_80px_rgba(143,37,37,0.18)] sm:px-12 sm:py-20">
              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
              <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-white/10" />

              <div className="relative">
                <div className="mb-5 text-[9px] font-bold tracking-[0.35em] text-[#f1c8b4]">
                  ASTRA KARSA • 2026
                </div>

                <h2 className="text-4xl font-black tracking-tight sm:text-5xl">
                  Satu Struktur.
                  <br />
                  Satu Gerakan.
                </h2>

                <div className="mx-auto mt-7 h-1 w-16 rounded-full bg-[#d9ad65]" />

                <p className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-white/65">
                  Setiap posisi memiliki peran, setiap divisi memiliki
                  tanggung jawab, dan seluruh elemen bergerak bersama untuk
                  mewujudkan Astra Karsa.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
