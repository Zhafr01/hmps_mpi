"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { assetPath, photoUrl } from "@/lib/assets";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/navbar";
import { motion } from "framer-motion";
import { Reveal, SMOOTH_EASE } from "@/components/motion/MotionPrimitives";

type Struktur = {
  id?: string;
  jabatan?: string;
  nama?: string;
  foto_url?: string | null;
  level_order?: number;
};

type Anggota = {
  id?: string;
  nama?: string;
  nim?: string;
  jabatan?: string;
  divisi_id?: string | null;
  foto_url?: string | null;
  divisi_nama?: string;
};

type Divisi = {
  id?: string;
  nama?: string;
};

export default function Home() {
  const [anggotaList, setAnggotaList] = useState<Anggota[]>([]);
  const [strukturList, setStrukturList] = useState<Struktur[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);

      const [strukturData, anggotaData, divisiData] = await Promise.all([
        fetchApi<Struktur[]>("/api/struktur"),
        fetchApi<Anggota[]>("/api/anggota"),
        fetchApi<Divisi[]>("/api/divisi"),
      ]);

      const mergedAnggota: Anggota[] = (anggotaData || []).map(
        (mhs: any) => {
          const matchDivisi = (divisiData || []).find(
            (d: Divisi) => d.id === mhs.divisi_id
          );

          return {
            ...mhs,
            divisi_nama: matchDivisi?.nama || "UMUM",
          };
        }
      );

      setStrukturList((strukturData || []) as Struktur[]);
      setAnggotaList(mergedAnggota);
    } catch (error) {
      console.error("Terjadi kesalahan:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const getStruktur = (jabatan: string): Struktur | undefined => {
    const normalize = (val: string) =>
      val
        .toLowerCase()
        .replace(/sekertaris/g, "sekretaris")
        .replace(/\s+/g, " ")
        .trim();

    const targetJabatan = normalize(jabatan);

    // 1. Ambil dari data tabel struktur database
    const fromStruktur = strukturList.find(
      (item) => normalize(item.jabatan || "") === targetJabatan
    );

    // 2. Ambil dari data tabel anggota (lengkap dengan data BPH)
    const fromAnggota = anggotaList.find(
      (mhs) => normalize(mhs.jabatan || "") === targetJabatan
    );

    if (fromStruktur) {
      // Jika nama di struktur kosong atau masih berupa dummy (misal: "Nama Sekretaris")
      const isPlaceholder =
        !fromStruktur.nama ||
        fromStruktur.nama.trim().toLowerCase().startsWith("nama ");

      return {
        ...fromStruktur,
        nama:
          isPlaceholder && fromAnggota?.nama
            ? fromAnggota.nama
            : fromStruktur.nama,
        foto_url: fromStruktur.foto_url || fromAnggota?.foto_url || null,
      };
    }

    if (fromAnggota) {
      return {
        id: fromAnggota.id,
        jabatan: jabatan,
        nama: fromAnggota.nama,
        foto_url: fromAnggota.foto_url,
      };
    }

    return undefined;
  };

  const divisiMap = anggotaList.reduce<Record<string, Anggota[]>>(
    (acc, anggota) => {
      const key = anggota.divisi_nama || "UMUM";

      if (!acc[key]) {
        acc[key] = [];
      }

      acc[key].push(anggota);

      return acc;
    },
    {}
  );

  const bphRoles = [
    {
      id: 1,
      jabatan: "Ketua Umum",
      fallbackNama: "Muhammad Ghofur Triwijaya",
      fallbackFoto: "tes.JPG",
      level: "01",
      tagline: "Direction & Leadership",
    },
    {
      id: 2,
      jabatan: "Wakil Ketua Umum",
      fallbackNama: "Nur nihayati",
      fallbackFoto: "niha.JPG",
      level: "01",
      tagline: "Direction & Leadership",
    },
    {
      id: 3,
      jabatan: "Sekretaris",
      fallbackNama: "Annisa Farikhatul",
      fallbackFoto: "annisa.jpg",
      level: "02",
      tagline: "Administration & Coordination",
    },
    {
      id: 4,
      jabatan: "Wakil Sekretaris",
      fallbackNama: "Khevin Anggara W. P.",
      fallbackFoto: "kevin.JPG",
      level: "02",
      tagline: "Administration & Coordination",
    },
    {
      id: 5,
      jabatan: "Bendahara",
      fallbackNama: "Fina Yusriana",
      fallbackFoto: "fina.jpg",
      level: "03",
      tagline: "Financial Management",
    },
    {
      id: 6,
      jabatan: "Wakil Bendahara",
      fallbackNama: "Herlina Umi Fadila",
      fallbackFoto: "dila.jpg",
      level: "03",
      tagline: "Financial Management",
    },
  ];

  const bphCards = bphRoles.map((role) => {
    const item = getStruktur(role.jabatan);
    const isPlaceholder =
      !item?.nama || item.nama.trim().toLowerCase().startsWith("nama ");
    return {
      ...role,
      nama: (!isPlaceholder && item?.nama) ? item.nama : role.fallbackNama,
      foto_url: item?.foto_url || role.fallbackFoto,
    };
  });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f4f0e9] flex items-center justify-center text-[#171717]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="mx-auto mb-5 h-10 w-10 rounded-full border-2 border-[#ddd5ca] border-t-[#8e1515] animate-spin" />
          <p className="text-xs font-bold tracking-[0.25em]">HMPS MPI</p>
          <p className="mt-2 text-[10px] tracking-widest text-black/40">
            MEMUAT...
          </p>
        </motion.div>
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <main className="bg-[#f4f0e9] text-[#171717] overflow-hidden">
        <style>{`
          @keyframes scrollLeft {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(-50%);
            }
          }

          .animate-scroll-left {
            display: flex;
            width: max-content;
            animation: scrollLeft 20s linear infinite;
          }

          @keyframes float {
            0%, 100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-12px);
            }
          }

          .animate-float {
            animation: float 5s ease-in-out infinite;
          }

          @keyframes pulseGlow {
            0%, 100% {
              opacity: .35;
              transform: scale(1);
            }
            50% {
              opacity: .7;
              transform: scale(1.08);
            }
          }

          .animate-glow {
            animation: pulseGlow 5s ease-in-out infinite;
          }

          @keyframes drift {
            0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
            50% { transform: translate3d(22px, -18px, 0) rotate(4deg); }
          }

          @keyframes driftReverse {
            0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
            50% { transform: translate3d(-18px, 20px, 0) rotate(-5deg); }
          }

          @keyframes spinSlow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @keyframes shimmer {
            0% { transform: translateX(-120%); }
            100% { transform: translateX(120%); }
          }

          @keyframes particleFloat {
            0%, 100% { transform: translateY(0) scale(1); opacity: .25; }
            50% { transform: translateY(-22px) scale(1.15); opacity: .75; }
          }

          .animate-drift {
            animation: drift 9s ease-in-out infinite;
          }

          .animate-drift-reverse {
            animation: driftReverse 11s ease-in-out infinite;
          }

          .animate-spin-slow {
            animation: spinSlow 28s linear infinite;
          }

          .animate-shimmer {
            animation: shimmer 5s ease-in-out infinite;
          }

          .animate-particle {
            animation: particleFloat 4s ease-in-out infinite;
          }

          .glass-highlight {
            position: relative;
            overflow: hidden;
          }

          .glass-highlight::after {
            content: "";
            position: absolute;
            inset: 0;
            width: 45%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,.12), transparent);
            transform: translateX(-120%);
            animation: shimmer 7s ease-in-out infinite;
            pointer-events: none;
          }

          @keyframes orbit {
            from { transform: rotate(0deg) translateX(118px) rotate(0deg); }
            to { transform: rotate(360deg) translateX(118px) rotate(-360deg); }
          }

          @keyframes orbitReverse {
            from { transform: rotate(360deg) translateX(88px) rotate(-360deg); }
            to { transform: rotate(0deg) translateX(88px) rotate(0deg); }
          }

          @keyframes scanLine {
            0%, 100% { transform: translateY(-120%); opacity: 0; }
            20%, 75% { opacity: .5; }
            50% { transform: translateY(120%); opacity: .15; }
          }

          @keyframes ringPulse {
            0%, 100% { transform: scale(.96); opacity: .18; }
            50% { transform: scale(1.04); opacity: .42; }
          }

          @keyframes dashMove {
            to { stroke-dashoffset: -120; }
          }

          @keyframes blinkDot {
            0%, 100% { opacity: .25; transform: scale(.7); }
            50% { opacity: 1; transform: scale(1.35); }
          }

          @keyframes tiltFloat {
            0%, 100% { transform: translateY(0) rotate(-2deg); }
            50% { transform: translateY(-12px) rotate(2deg); }
          }

          .animate-orbit { animation: orbit 13s linear infinite; }
          .animate-orbit-reverse { animation: orbitReverse 10s linear infinite; }
          .animate-scan { animation: scanLine 6s ease-in-out infinite; }
          .animate-ring-pulse { animation: ringPulse 4s ease-in-out infinite; }
          .animate-dash { animation: dashMove 7s linear infinite; }
          .animate-blink-dot { animation: blinkDot 2.2s ease-in-out infinite; }
          .animate-tilt-float { animation: tiltFloat 6s ease-in-out infinite; }

          @keyframes float3d {
            0%, 100% { transform: translate3d(0,0,0) rotateX(0deg) rotateY(0deg); }
            25% { transform: translate3d(18px,-14px,0) rotateX(8deg) rotateY(-8deg); }
            50% { transform: translate3d(-10px,-28px,0) rotateX(-5deg) rotateY(10deg); }
            75% { transform: translate3d(-22px,-8px,0) rotateX(6deg) rotateY(5deg); }
          }

          @keyframes wavePulse {
            0%, 100% { transform: scale(1); opacity: .16; }
            50% { transform: scale(1.18); opacity: .38; }
          }

          @keyframes comet {
            0% { transform: translate3d(-180px, 80px, 0) rotate(-25deg); opacity: 0; }
            12% { opacity: .9; }
            45% { opacity: .75; }
            70% { opacity: 0; }
            100% { transform: translate3d(760px, -240px, 0) rotate(-25deg); opacity: 0; }
          }

          @keyframes socialFloat {
            0%,100% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-10px) rotate(.8deg); }
          }

          @keyframes borderRun {
            0% { background-position: 0% 50%; }
            100% { background-position: 200% 50%; }
          }

          @keyframes ripple {
            0% { transform: scale(.72); opacity: .55; }
            100% { transform: scale(1.7); opacity: 0; }
          }

          .animate-float3d { animation: float3d 9s ease-in-out infinite; }
          .animate-wave-pulse { animation: wavePulse 5s ease-in-out infinite; }
          .animate-comet { animation: comet 9s ease-in-out infinite; }
          .animate-social-float { animation: socialFloat 5s ease-in-out infinite; }
          .animate-border-run { background-size: 220% 220%; animation: borderRun 5s linear infinite; }
          .animate-ripple { animation: ripple 2.8s ease-out infinite; }

          .hero-mesh {
            background:
              radial-gradient(circle at 18% 28%, rgba(157,21,21,.14), transparent 24%),
              radial-gradient(circle at 82% 22%, rgba(157,21,21,.10), transparent 23%),
              radial-gradient(circle at 72% 78%, rgba(185,138,103,.13), transparent 26%),
              linear-gradient(135deg, rgba(255,255,255,.25), transparent 42%);
          }

          .hero-grid {
            background-image:
              linear-gradient(rgba(111, 17, 17, 0.08) 1px, transparent 1px),
              linear-gradient(90deg, rgba(122, 14, 14, 0.08) 1px, transparent 1px);
            background-size: 40px 40px;
          }

          .red-glass {
            background: linear-gradient(135deg, rgba(157,21,21,.92), rgba(101,11,11,.78));
            box-shadow: 0 24px 70px rgba(101,11,11,.24), inset 0 1px 0 rgba(255,255,255,.22);
          }

          @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
              scroll-behavior: auto !important;
            }
          }
        `}</style>

        {/* =====================================================
            GLOBAL AMBIENT BACKGROUND
        ===================================================== */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -left-40 top-24 h-[420px] w-[420px] rounded-full bg-[#9d1515]/10 blur-[110px] animate-drift" />
          <div className="absolute -right-48 top-[45%] h-[520px] w-[520px] rounded-full bg-[#b98a67]/10 blur-[130px] animate-drift-reverse" />
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(23,23,23,.7) 1px, transparent 1px),
                linear-gradient(90deg, rgba(23,23,23,.7) 1px, transparent 1px)
              `,
              backgroundSize: "56px 56px",
            }}
          />
        </div>

        {/* =====================================================
            HERO
        ===================================================== */}

        <section
          id="home"
          className="min-h-screen relative flex items-center justify-center px-4 sm:px-6 md:px-10 lg:px-16 pt-24 sm:pt-28 md:pt-32 pb-14 sm:pb-16 overflow-hidden"
        >
          {/* HERO DECORATION — VISUAL SYSTEM */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="absolute inset-0 hero-mesh" />
            <div className="absolute inset-0 hero-grid opacity-80" />

            {/* giant background typography */}
            <div className="absolute -left-10 top-[10%] text-[clamp(10rem,25vw,25rem)] font-black tracking-[-0.12em] leading-none text-[#8f1515]/[0.055] select-none">
              MPI
            </div>
            <div className="absolute -right-12 bottom-[8%] text-[clamp(9rem,22vw,22rem)] font-black tracking-[-0.12em] leading-none text-black/[0.055] select-none">
              26
            </div>

            {/* signature red geometric field */}
            <div className="absolute -left-24 top-[24%] w-[520px] h-[430px] bg-gradient-to-br from-[#9d1515]/[0.10] via-[#9d1515]/[0.035] to-transparent rotate-[-12deg] [clip-path:polygon(12%_0,100%_18%,82%_100%,0_78%)]" />
            <div className="absolute right-[-110px] top-[14%] w-[430px] h-[620px] border border-[#9d1515]/10 rotate-[18deg] rounded-[55px]" />
            <div className="absolute right-[-55px] top-[19%] w-[320px] h-[510px] bg-[#9d1515]/[0.035] rotate-[18deg] rounded-[45px]" />

            {/* glowing blobs */}
            <div className="absolute -left-48 top-10 w-[620px] h-[620px] rounded-full bg-[#9d1515]/[0.10] blur-[120px] animate-glow" />
            <div className="absolute -right-44 bottom-0 w-[560px] h-[560px] rounded-full bg-[#b98a67]/[0.13] blur-[110px] animate-glow" style={{ animationDelay: "1.5s" }} />

            {/* orbit system */}
            <div className="absolute left-[18%] top-[45%] w-[330px] h-[330px] rounded-full border border-[#9d1515]/10 animate-ring-pulse" />
            <div className="absolute left-[18%] top-[45%] w-[430px] h-[430px] rounded-full border border-dashed border-[#9d1515]/10 animate-spin-slow" />
            <div className="absolute left-[18%] top-[45%] w-[270px] h-[270px] rounded-full border border-[#9d1515]/10" />
            <div className="absolute left-[18%] top-[45%] w-3 h-3 rounded-full bg-[#9d1515] shadow-[0_0_24px_rgba(157,21,21,.8)] animate-orbit" />
            <div className="absolute left-[18%] top-[45%] w-2 h-2 rounded-full bg-[#b98a67] shadow-[0_0_18px_rgba(185,138,103,.8)] animate-orbit-reverse" />

            {/* technical corner marks */}
            <div className="absolute top-28 left-8 md:left-14 w-20 h-20 border-l border-t border-[#9d1515]/25" />
            <div className="absolute top-28 left-8 md:left-14 w-7 h-7 border-l-2 border-t-2 border-[#9d1515]" />
            <div className="absolute bottom-20 right-8 md:right-14 w-24 h-24 border-r border-b border-black/10" />
            <div className="absolute bottom-20 right-8 md:right-14 w-8 h-8 border-r-2 border-b-2 border-[#9d1515]/50" />

            {/* animated scanning beam */}
            <div className="absolute left-[8%] right-[8%] top-[10%] h-28 overflow-hidden opacity-60">
              <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#9d1515]/35 to-transparent animate-scan" />
            </div>

            {/* particles */}
            {Array.from({ length: 10 }).map((_, i) => (
              <span
                key={i}
                className="absolute w-1 h-1 rounded-full bg-[#9d1515]/45 animate-blink-dot"
                style={{
                  left: `${8 + ((i * 17) % 84)}%`,
                  top: `${10 + ((i * 23) % 78)}%`,
                  animationDelay: `${(i % 7) * 1.35}s`,
                }}
              />
            ))}

            {/* HUD label / data marker */}

          </div>

          <div className="relative z-10 max-w-[1200px] w-full mx-auto flex flex-col md:flex-row items-center justify-center gap-8 sm:gap-12 lg:gap-24">
            <motion.div
              initial={{ opacity: 0, x: -30, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: SMOOTH_EASE }}
              className="relative w-full max-w-[205px] sm:max-w-[270px] md:max-w-[340px] lg:max-w-[420px] flex-shrink-0"
            >
              <div className="absolute -top-2 -right-2 md:-top-4 md:-right-6 lg:-top-6 lg:-right-8 z-20">
                <motion.div
                  whileHover={{ scale: 1.08, rotate: 6 }}
                  transition={{ type: "spring", stiffness: 300, damping: 18 }}
                  className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full bg-[#8f1515] text-white flex items-center justify-center text-center p-2 shadow-xl shadow-black/10"
                >
                  <p className="text-[8px] sm:text-[9px] md:text-[10px] lg:text-xs font-bold leading-tight tracking-[0.1em]">
                    KREATIF
                    <br />
                    INOVATIF
                    <br />
                    PRODUKTIF
                  </p>
                </motion.div>
              </div>

              <div className="absolute inset-[7%] rounded-full border border-[#9d1515]/10 animate-ring-pulse" />
              <div className="absolute inset-[15%] rounded-full bg-[#9d1515]/10 blur-3xl animate-glow" />
              <div className="absolute -left-7 top-[35%] z-30 hidden md:flex flex-col gap-2 red-glass text-white rounded-2xl px-4 py-3 animate-tilt-float">
                <span className="text-[8px] font-bold tracking-[0.25em] text-white/60">IDENTITY</span>
                <span className="text-sm font-black tracking-tight">HMPS MPI</span>
              </div>
              <div className="absolute -right-8 bottom-[13%] z-30 hidden md:flex flex-col items-center rounded-2xl border border-white/60 bg-white/80 backdrop-blur-xl px-4 py-3 shadow-2xl animate-float">
                <span className="text-[8px] font-black tracking-[0.25em] text-[#9d1515]">PERIODE</span>
                <span className="text-2xl font-black text-[#171717]">2026</span>
              </div>
              <div className="relative z-10 drop-shadow-[0_35px_35px_rgba(23,23,23,.18)]">
                <Image
                  src={assetPath("/assets/logo-hmps.png")}
                  alt="HMPS MPI"
                  width={800}
                  height={800}
                  priority
                  className="w-full h-auto object-contain mix-blend-multiply"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="flex flex-col items-center md:items-start text-center md:text-left"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-[2px] bg-[#9d1515]" />

                <span className="text-[11px] md:text-xs font-bold tracking-[0.25em] text-[#9d1515] uppercase">
                  Kabinet Astra Karsa · 2026
                </span>

                <div className="w-12 h-[2px] bg-[#9d1515] md:hidden" />
              </div>

              <div className="relative">
                <div className="hidden sm:block absolute -left-5 top-2 bottom-2 w-1 rounded-full bg-[#9d1515] shadow-[0_0_24px_rgba(157,21,21,.45)]" />
                <h1 className="text-[clamp(2.85rem,12vw,7.2rem)] leading-[0.84] font-black tracking-[-0.06em] text-[#171717]">
                  HMPS
                  <br />
                  <span className="relative text-[#9d1515]">MPI<span className="text-[#171717]">.</span></span>
                </h1>
                <div className="absolute -right-5 top-0 hidden lg:block text-[9px] font-black tracking-[0.4em] [writing-mode:vertical-rl] text-[#9d1515]/60">MANAGEMENT EDUCATION</div>
              </div>

              <p className="mt-5 sm:mt-6 lg:mt-8 max-w-lg text-sm sm:text-base md:text-lg leading-relaxed text-black/60 font-medium">
                Himpunan Mahasiswa Program Studi Manajemen Pendidikan Islam.
                Ruang untuk bertumbuh, bergerak, dan menciptakan sesuatu yang
                berarti.
              </p>

              <div className="mt-7 sm:mt-8 lg:mt-10 flex flex-col sm:flex-row w-full sm:w-auto justify-center md:justify-start gap-3 sm:gap-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  onClick={() => scrollToSection("tentang")}
                  className="group glass-highlight inline-flex w-full sm:w-auto items-center justify-center gap-4 bg-[#8f1515] text-white px-7 sm:px-8 py-3.5 sm:py-4 text-sm font-bold hover:bg-[#741010] shadow-lg shadow-[#8f1515]/20 hover:shadow-[#8f1515]/40 transition-colors rounded-xl sm:rounded-sm cursor-pointer"
                >
                  Tentang Kami
                  <span className="text-lg group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  onClick={() => scrollToSection("struktur")}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-3 border-2 border-black/15 px-7 sm:px-8 py-3.5 sm:py-4 text-sm font-bold hover:border-black/35 hover:bg-black/5 transition-colors rounded-xl sm:rounded-sm cursor-pointer"
                >
                  Struktur Organisasi
                </motion.button>
              </div>

              <div className="mt-8 sm:mt-12 lg:mt-16 grid grid-cols-3 gap-2 sm:gap-4 w-full max-w-xl bg-white/70 backdrop-blur-md p-2.5 sm:p-4 rounded-2xl border border-[#9d1515]/20">
                {[
                  { value: `${anggotaList.length}+`, label: "ANGGOTA" },
                  { value: `${Object.keys(divisiMap).length}`, label: "DIVISI" },
                  { value: "2026", label: "PERIODE" },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 + i * 0.1, ease: SMOOTH_EASE }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="group relative overflow-hidden rounded-xl sm:rounded-2xl border border-[#9d1515]/25 sm:border-2 sm:border-[#9d1515]/30 bg-white/85 backdrop-blur-lg px-2.5 py-3.5 sm:px-5 sm:py-5 md:px-6 md:py-6 shadow-[0_10px_30px_rgba(23,23,23,.06)] hover:border-[#9d1515]/45 transition-colors text-center sm:text-left"
                  >
                    <div className="absolute -right-5 -top-5 w-16 h-16 rounded-full bg-[#9d1515]/[0.07] blur-xl group-hover:scale-150 transition-transform" />
                    <p className="relative text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-[#171717]">{stat.value}</p>
                    <p className="relative mt-1 text-[8px] sm:text-[9px] uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#171717]/45 font-bold">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* =====================================================
            MARQUEE
        ===================================================== */}

        <div className="relative border-y border-white/10 overflow-hidden bg-gradient-to-r from-[#650b0b] via-[#9d1515] to-[#650b0b] text-white shadow-[0_15px_45px_rgba(101,11,11,.18)]">
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
          <div className="relative animate-scroll-left py-5">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-8 text-xs md:text-sm font-bold tracking-[0.2em] px-4 whitespace-nowrap shrink-0"
              >
                <span>MANAGEMENT EDUCATION HMPS MPI</span>
                <span className="text-white/40">✦</span>
                <span>ASTRA KARSA </span>
                <span className="text-white/40">✦</span>
              </div>
            ))}
          </div>
        </div>

        {/* =====================================================
            TENTANG
        ===================================================== */}

        <section id="tentang" className="relative overflow-hidden px-4 sm:px-6 md:px-10 lg:px-16 py-20 sm:py-28 lg:py-32">
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute -right-32 -top-32 w-96 h-96 rounded-full border border-[#9d1515]/10 animate-spin-slow" />
            <div className="absolute right-[7%] top-24 w-24 h-24 rounded-full bg-[#9d1515]/[0.05] blur-2xl animate-glow" />
            <div className="absolute left-[4%] bottom-10 w-44 h-44 rounded-full border border-black/[0.04] animate-drift-reverse" />
            <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-black/[0.05] to-transparent" />
          </div>

          <div className="relative z-10 max-w-[1400px] mx-auto">
            <div className="absolute right-0 top-0 hidden xl:flex items-center gap-2 rounded-full border border-black/10 bg-white/60 backdrop-blur-md px-4 py-2 animate-tilt-float">
              <span className="w-2 h-2 rounded-full bg-[#9d1515] animate-pulse" />
              <span className="text-[8px] font-black tracking-[.3em] text-black/35">GROW • MOVE • IMPACT</span>
            </div>
            <div className="grid lg:grid-cols-[.75fr_1.25fr] gap-10 lg:gap-16">
              <Reveal y={28}>
                <p className="text-xs font-bold tracking-[0.25em] text-[#9d1515]">
                  TENTANG KAMI
                </p>

                <h2 className="mt-4 sm:mt-5 text-4xl sm:text-5xl md:text-7xl font-black tracking-[-0.06em] leading-[0.9]">
                  Bukan hanya
                  <br />
                  <span className="text-[#9d1515]">organisasi.</span>
                </h2>
              </Reveal>

              <div className="max-w-3xl">
                <Reveal delay={0.1} y={24}>
                  <p className="text-xl sm:text-2xl md:text-3xl font-medium leading-[1.4]">
                    HMPS MPI menjadi tempat mahasiswa Manajemen Pendidikan Islam
                    untuk belajar memimpin, bekerja bersama, dan memberikan
                    kontribusi nyata.
                  </p>
                </Reveal>

                <div className="mt-8 sm:mt-12 grid sm:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 border-t border-black/10 pt-8">
                  <AboutPoint
                    number="01"
                    title="INOVATIF"
                    text="Mengembangkan potensi dan pengalaman mahasiswa."
                  />

                  <AboutPoint
                    number="02"
                    title="KREATIF"
                    text="Mengubah ide menjadi kegiatan yang nyata."
                  />

                  <AboutPoint
                    number="03"
                    title="PRODUKTIF"
                    text="Memberikan manfaat bagi mahasiswa dan lingkungan."
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            STRUKTUR ORGANISASI - PREMIUM
        ===================================================== */}

        <section
          id="struktur"
          className="relative overflow-hidden bg-[#650b0b] text-white px-4 sm:px-6 md:px-8 lg:px-16 py-20 sm:py-28 md:py-36"
        >
          {/* BACKGROUND GRID */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.1]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)
              `,
              backgroundSize: "42px 42px",
            }}
          />

          {/* LARGE GLOW */}
          <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-red-400/20 blur-[130px] animate-glow pointer-events-none" />

          <div className="absolute -bottom-60 -right-40 w-[600px] h-[600px] rounded-full bg-orange-400/20 blur-[150px] animate-glow pointer-events-none" />

          {/* DECORATIVE CIRCLES */}
          <div className="absolute top-24 right-[8%] w-24 h-24 border border-white/10 rounded-full animate-float hidden lg:block" />

          <div className="absolute top-36 right-[10%] w-10 h-10 border border-white/10 rounded-full hidden lg:block" />

          <div className="absolute bottom-28 left-[7%] w-20 h-20 border border-white/10 rounded-full animate-float hidden lg:block" />

          {/* MOVING ENERGY ELEMENTS */}
          <div className="absolute top-[18%] left-[12%] w-2 h-2 rounded-full bg-red-300 shadow-[0_0_22px_rgba(252,165,165,.9)] animate-orbit hidden lg:block" />
          <div className="absolute top-[20%] right-[14%] w-3 h-3 rounded-full bg-orange-200 shadow-[0_0_25px_rgba(253,186,116,.8)] animate-orbit-reverse hidden lg:block" />
          <div className="absolute left-1/2 top-24 w-[1px] h-32 bg-gradient-to-b from-transparent via-white/30 to-transparent animate-scan" />
          <div className="absolute -left-20 bottom-20 w-[520px] h-[2px] rotate-[16deg] bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
          <div className="absolute right-[-80px] top-[55%] w-[480px] h-[2px] rotate-[-18deg] bg-gradient-to-r from-transparent via-red-200/10 to-transparent animate-shimmer" style={{ animationDelay: "-2s" }} />

          <div className="relative z-10 max-w-[1450px] mx-auto">
            {/* HEADER */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="text-center mb-20 md:mb-28"
            >
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-white/15 bg-white/5 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-red-300 animate-pulse" />

                <span className="text-[9px] md:text-[10px] font-bold tracking-[0.28em] text-white/70">
                  ORGANIZATIONAL STRUCTURE
                </span>
              </div>

              <h2 className="mt-7 text-5xl md:text-7xl lg:text-8xl font-black tracking-[-0.07em] leading-[0.85]">
                ASTRA
                <span className="text-white/40"> KARSA.</span>
              </h2>

              <p className="mt-7 max-w-2xl mx-auto text-sm md:text-base text-white/55 leading-7">
                Susunan Badan Pengurus Harian HMPS MPI periode 2026 sebagai
                fondasi dalam menjalankan roda organisasi.
              </p>

              <div className="mt-8 flex justify-center items-center gap-4">
                <div className="h-px w-12 bg-white/20" />

                <span className="text-[9px] tracking-[0.35em] text-white/35 font-bold">
                  LEADERSHIP • COLLABORATION • ACTION
                </span>

                <div className="h-px w-12 bg-white/20" />
              </div>
            </motion.div>

            {/* =================================================
                3D CARD CAROUSEL
            ================================================= */}
            <StructureCardCarousel cards={bphCards} />

            {/* BOTTOM STATEMENT */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-16 md:mt-24"
            >
              <div className="relative max-w-5xl mx-auto rounded-[28px] border border-white/10 bg-white/[0.06] backdrop-blur-xl px-6 py-8 md:px-10 md:py-10 overflow-hidden">
                <div className="absolute top-0 left-0 w-32 h-32 bg-red-300/10 blur-3xl rounded-full" />

                <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="text-center md:text-left">
                    <p className="text-[9px] font-bold tracking-[0.3em] text-white/35">
                      ASTRA KARSA · 2026
                    </p>

                    <h3 className="mt-2 text-xl md:text-2xl font-black">
                      Satu struktur, satu arah, satu gerakan.
                    </h3>
                    <p className="mt-1 text-xs text-white/50">
                      Jelajahi seluruh departemen dan divisi kepengurusan HMPS MPI.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      href="/struktur"
                      className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold tracking-widest uppercase transition-all backdrop-blur-md hover:scale-105"
                    >
                      Bagan Struktur Lengkap →
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* =====================================================
            QUOTE
        ===================================================== */}

        <section className="relative overflow-hidden px-4 sm:px-6 md:px-10 lg:px-16 py-20 sm:py-28 lg:py-36">
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[520px] h-[320px] sm:h-[520px] rounded-full border border-[#9d1515]/[0.06] animate-spin-slow" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] sm:w-[340px] h-[240px] sm:h-[340px] rounded-full bg-[#9d1515]/[0.035] blur-3xl animate-glow" />
            <div className="hidden sm:block absolute top-20 left-[12%] text-9xl font-serif text-[#9d1515]/[0.06]">“</div>
            <div className="hidden sm:block absolute bottom-0 right-[12%] text-9xl font-serif text-[#9d1515]/[0.06]">”</div>
          </div>

          <Reveal scale={0.96} y={26} className="relative z-10 max-w-5xl mx-auto text-center">
            <p className="text-[10px] font-bold tracking-[0.3em] text-[#9d1515]">
              ASTRA KARSA 2026
            </p>

            <h2 className="mt-6 sm:mt-8 text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-[-0.04em] sm:tracking-[-0.05em] leading-[1.08] sm:leading-[1]">
              “Kreatif dalam gagasan,
              <br />
              <span className="text-[#9d1515]">
                nyata dalam tindakan.”
              </span>
            </h2>
          </Reveal>
        </section>

        {/* =====================================================
            MEDIA SOSIAL — STANDALONE
        ===================================================== */}
        <section id="medsos" className="relative overflow-hidden px-4 sm:px-6 md:px-10 lg:px-16 py-16 sm:py-24 md:py-32 bg-[#eee9e1]">
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute -left-32 top-10 w-80 h-80 rounded-full bg-[#9d1515]/10 blur-[90px] animate-glow" />
            <div className="absolute -right-24 bottom-0 w-96 h-96 rounded-full bg-[#b98a67]/10 blur-[100px] animate-glow" style={{ animationDelay: "1.4s" }} />
            <div className="absolute inset-0 opacity-[0.045] hero-grid" />
            <div className="absolute top-16 right-[8%] w-32 h-32 border border-[#9d1515]/10 rounded-full animate-spin-slow" />
          </div>

          <div className="relative z-10 max-w-[1200px] mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: .7 }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="w-10 h-[2px] bg-[#9d1515]" />
                  <span className="text-[10px] font-black tracking-[.32em] text-[#9d1515]">CONNECT WITH US</span>
                </div>
                <h2 className="mt-4 sm:mt-5 text-4xl sm:text-5xl md:text-7xl font-black tracking-[-.055em] sm:tracking-[-.065em] leading-[.92] sm:leading-[.88]">
                  Ikuti <span className="text-[#9d1515]">pergerakan</span> kami.
                </h2>
              </div>
              <p className="max-w-md text-sm md:text-base leading-7 text-black/50">
                Jangan lewatkan informasi, kegiatan, karya, dan cerita terbaru HMPS MPI di media sosial resmi kami.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-5">
              {[
                { name: "Instagram", handle: "@hmpsmpi", href: "https://instagram.com/hmpsmpi", icon: "◎", tag: "VISUAL • UPDATE" },
                { name: "TikTok", handle: "@hmpsmpi", href: "https://tiktok.com/@hmpsmpi", icon: "♪", tag: "CREATE • MOVE" },
                { name: "YouTube", handle: "HMPS MPI", href: "https://youtube.com/@hmpsmpi", icon: "▶", tag: "STORY • DOCUMENTATION" },
              ].map((social, i) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: .2 }}
                  transition={{ duration: .65, delay: i * .12 }}
                  whileHover={{ y: -10, rotateX: 3, rotateY: i === 1 ? 0 : i === 0 ? -2 : 2 }}
                  className="group relative rounded-[28px] p-[1px] overflow-hidden animate-social-float"
                  style={{ animationDelay: `${i * -1.2}s` }}
                >
                  <div className="absolute inset-[-100%] bg-[conic-gradient(from_0deg,transparent_0deg,#9d1515_70deg,transparent_135deg,#b98a67_220deg,transparent_300deg)] animate-spin-slow opacity-60 group-hover:opacity-100" />
                  <div className="relative h-full min-h-[230px] rounded-[27px] bg-[#f8f5ef]/95 backdrop-blur-xl border border-white/70 p-7 shadow-[0_25px_70px_rgba(23,23,23,.08)] overflow-hidden">
                    <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-[#9d1515]/[.07] blur-2xl group-hover:scale-150 transition-transform duration-700" />
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#9d1515]/60 to-transparent opacity-40 group-hover:opacity-100" />
                    <div className="flex items-start justify-between">
                      <div className="w-14 h-14 rounded-2xl bg-[#9d1515] text-white flex items-center justify-center text-2xl font-black shadow-[0_15px_35px_rgba(157,21,21,.25)] group-hover:scale-110 group-hover:rotate-6 transition-transform">
                        {social.icon}
                      </div>
                      <span className="text-[8px] font-black tracking-[.22em] text-black/30">0{i + 1}</span>
                    </div>
                    <p className="mt-8 text-[9px] font-black tracking-[.28em] text-[#9d1515]/65">{social.tag}</p>
                    <h3 className="mt-2 text-2xl font-black tracking-tight">{social.name}</h3>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="text-sm font-medium text-black/45">{social.handle}</p>
                      <span className="text-xl group-hover:translate-x-1 transition-transform">↗</span>
                    </div>
                  </div>
                </motion.a>
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <footer className="relative overflow-hidden bg-[#8f1515] text-white px-6 md:px-10 lg:px-16 py-16">
          <div className="absolute inset-0 pointer-events-none opacity-[0.06]" aria-hidden="true">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)
                `,
                backgroundSize: "44px 44px",
              }}
            />
          </div>
          <div className="absolute -right-32 -top-32 w-96 h-96 rounded-full border border-white/10 animate-spin-slow pointer-events-none" />
          <div className="relative z-10 max-w-[1400px] mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-end">
              <div>
                <div className="flex items-center gap-5">
                  <Image
                    src={assetPath("/assets/logo-hmps.png")}
                    alt="Logo HMPS MPI"
                    width={80}
                    height={80}
                    className="w-16 h-16 object-contain"
                  />

                  <div>
                    <h3 className="text-2xl font-black">HMPS MPI</h3>

                    <p className="mt-1 text-xs text-white/60">
                      UIN Sayyid Ali Rahmatullah Tulungagung
                    </p>
                  </div>
                </div>

                <p className="mt-8 max-w-md text-white/60 leading-7 text-sm">
                  Kreatif, inovatif, dan produktif. Bersama membangun
                  organisasi mahasiswa yang aktif dan berdampak.
                </p>
              </div>

              <div className="md:text-right">
                <p className="text-sm font-bold">ASTRA KARSA</p>

                <p className="mt-2 text-xs text-white/40">
                  Kabinet HMPS MPI 2026
                </p>

                <div className="mt-6 flex md:justify-end items-center gap-3 text-[9px] font-black tracking-[.24em] text-white/40">
                  <span className="w-2 h-2 rounded-full bg-white/60 animate-pulse" />
                  <span>STAY CONNECTED • ASTRA KARSA 2026</span>
                </div>

                <div className="mt-8 flex md:justify-end gap-4">
                  <motion.button
                    type="button"
                    onClick={scrollToTop}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 360, damping: 20 }}
                    className="inline-flex items-center gap-2 border border-white/25 rounded-full px-6 py-3 text-xs font-bold hover:bg-white hover:text-[#8f1515] transition-colors cursor-pointer"
                  >
                    <span>Kembali ke atas</span>
                    <motion.span
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                    >
                      ↑
                    </motion.span>
                  </motion.button>
                </div>
              </div>
            </div>

            <div className="mt-16 pt-7 border-t border-white/15 flex flex-col md:flex-row justify-between gap-3">
              <p className="text-[10px] text-white/40">
                © 2026 HMPS MPI. All rights reserved.
              </p>

              <p className="text-[10px] text-white/40">
                Manajemen Pendidikan Islam
              </p>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}

/* ============================================================
   ABOUT POINT
============================================================ */

function AboutPoint({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.55 }}
      whileHover={{ y: -6 }}
      className="group relative rounded-2xl border border-black/[0.07] bg-white/40 p-6 backdrop-blur-sm transition-shadow duration-300 hover:shadow-[0_20px_60px_rgba(23,23,23,.08)]"
    >
      <div className="absolute right-4 top-4 h-2 w-2 rounded-full bg-[#9d1515]/30 group-hover:bg-[#9d1515] transition-colors" />
      <p className="text-xs font-black text-[#9d1515]">{number}</p>

      <h3 className="mt-4 text-lg font-black">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-black/45">{text}</p>

      <div className="mt-5 h-px w-10 bg-[#9d1515]/30 transition-all duration-500 group-hover:w-20" />
    </motion.div>
  );
}

/* ============================================================
   STRUCTURE CARD CAROUSEL (3D COVERFLOW)
============================================================ */

type BPHCardData = {
  id: number;
  jabatan: string;
  nama: string;
  fallbackNama: string;
  fallbackFoto: string;
  level: string;
  tagline: string;
  foto_url?: string | null;
};

function StructureCardCarousel({ cards }: { cards: BPHCardData[] }) {
  const [active, setActive] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const getPosition = (index: number) => {
    let position = index - active;
    const total = cards.length;

    // Circular wrapping so navigation loops infinitely
    while (position > total / 2) position -= total;
    while (position < -total / 2) position += total;

    if (position === -2) {
      return "-translate-x-[54px] sm:-translate-x-[120px] -rotate-[10deg] sm:-rotate-[15deg] scale-75 opacity-45 z-10 cursor-pointer";
    }

    if (position === -1) {
      return "-translate-x-[30px] sm:-translate-x-[60px] -rotate-[5deg] sm:-rotate-[8deg] scale-90 opacity-75 z-20 cursor-pointer";
    }

    if (position === 0) {
      return "translate-x-0 rotate-0 scale-100 opacity-100 z-50 shadow-2xl";
    }

    if (position === 1) {
      return "translate-x-[30px] sm:translate-x-[60px] rotate-[5deg] sm:rotate-[8deg] scale-90 opacity-75 z-20 cursor-pointer";
    }

    if (position === 2) {
      return "translate-x-[54px] sm:translate-x-[120px] rotate-[10deg] sm:rotate-[15deg] scale-75 opacity-45 z-10 cursor-pointer";
    }

    return "opacity-0 pointer-events-none scale-50";
  };

  const nextCard = useCallback(() => {
    setActive((prev) => (prev + 1) % cards.length);
  }, [cards.length]);

  const prevCard = useCallback(() => {
    setActive((prev) => (prev - 1 + cards.length) % cards.length);
  }, [cards.length]);

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        prevCard();
      } else if (e.key === "ArrowRight") {
        nextCard();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevCard, nextCard]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (diff > 45) {
      nextCard();
    } else if (diff < -45) {
      prevCard();
    }
    setTouchStartX(null);
  };

  return (
    <div
      className="flex flex-col items-center justify-center py-6 select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 3D CAROUSEL STACK */}
      <div className="relative w-[235px] sm:w-[320px] h-[365px] sm:h-[450px] [perspective:1000px]">
        {cards.map((card, index) => {
          const isActive = index === active;
          return (
            <CarouselCard
              key={card.id}
              card={card}
              isActive={isActive}
              positionClass={getPosition(index)}
              onClick={() => setActive(index)}
            />
          );
        })}
      </div>

      {/* BUTTON CONTROLS */}
      <div className="flex items-center gap-3 sm:gap-4 mt-8 sm:mt-10">
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          onClick={prevCard}
          aria-label="Previous card"
          className="
            px-4 sm:px-5 py-2.5 sm:py-3
            rounded-xl
            bg-black
            text-white
            hover:bg-gray-800
            transition
            border border-white/10
            shadow-xl
            font-bold text-xs sm:text-sm cursor-pointer
          "
        >
          ← Prev
        </motion.button>

        {/* Counter indicator */}
        <div className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-black/40 border border-white/10 backdrop-blur-md text-xs font-bold tracking-widest text-white/70">
          <span className="text-red-300 font-black">{active + 1}</span>
          <span className="mx-1 text-white/30">/</span>
          <span>{cards.length}</span>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          onClick={nextCard}
          aria-label="Next card"
          className="
            px-4 sm:px-5 py-2.5 sm:py-3
            rounded-xl
            bg-black
            text-white
            hover:bg-gray-800
            transition
            border border-white/10
            shadow-xl
            font-bold text-xs sm:text-sm cursor-pointer
          "
        >
          Next →
        </motion.button>
      </div>

      {/* QUICK DOTS */}
      <div className="flex items-center gap-2 mt-5">
        {cards.map((card, idx) => (
          <button
            key={card.id}
            onClick={() => setActive(idx)}
            className={`h-2 rounded-full transition-all duration-300 ${active === idx
                ? "w-8 bg-red-400 shadow-[0_0_12px_rgba(248,113,113,.7)]"
                : "w-2 bg-white/20 hover:bg-white/40"
              }`}
            aria-label={`Pilih ${card.jabatan}`}
          />
        ))}
      </div>

      {/* HELPER HINT */}
      <p className="mt-4 text-[10px] uppercase tracking-[0.25em] text-white/35 font-bold text-center">
        Klik kartu atau gunakan panah untuk berpindah pengurus
      </p>
    </div>
  );
}

/* ============================================================
   CAROUSEL CARD COMPONENT
============================================================ */

function CarouselCard({
  card,
  isActive,
  positionClass,
  onClick,
}: {
  card: BPHCardData;
  isActive: boolean;
  positionClass: string;
  onClick: () => void;
}) {
  const resolvePhotoUrl = (raw?: string | null): string => photoUrl(raw);

  const [imgSrc, setImgSrc] = useState<string>(() =>
    resolvePhotoUrl(card.foto_url)
  );
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImgSrc(resolvePhotoUrl(card.foto_url));
    setHasError(false);
  }, [card.foto_url]);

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

  const showPhoto = Boolean(imgSrc) && !hasError;

  return (
    <div
      onClick={onClick}
      className={`
        absolute inset-0
        flex flex-col justify-between
        rounded-[20px]
        bg-[#0b0f19]
        text-white
        cursor-pointer
        shadow-2xl
        border border-white/10
        overflow-hidden
        p-4 sm:p-5
        transition-all duration-500 ease-in-out
        ${positionClass}
        ${isActive ? "ring-2 ring-red-400/50 shadow-[0_25px_70px_rgba(0,0,0,.7)]" : "hover:border-white/20"}
      `}
    >
      {/* GLOW ACCENT ON ACTIVE CARD */}
      {isActive && (
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-red-500/20 blur-2xl rounded-full pointer-events-none" />
      )}

      {/* TOP HEADER */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="px-2.5 py-1 rounded-full border border-white/15 bg-white/5 backdrop-blur-md">
          <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.2em] text-white/70">
            LEVEL {card.level}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
          <span className="text-[8px] font-black tracking-[0.2em] text-white/50 uppercase">
            BPH HMPS MPI
          </span>
        </div>
      </div>

      {/* PHOTO CONTAINER */}
      <div className="relative w-full flex-1 my-3 rounded-[16px] overflow-hidden bg-[#160303] border border-white/10 shadow-inner group">
        {showPhoto ? (
          <Image
            src={imgSrc}
            alt={card.nama}
            fill
            sizes="320px"
            unoptimized
            onError={handleImageError}
            className="object-cover object-top transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#240606] to-[#0b0f19]">
            <div className="w-20 h-20 rounded-full border border-white/10 flex items-center justify-center bg-white/5">
              <span className="text-3xl font-black text-white/40">
                {card.nama ? card.nama[0].toUpperCase() : "?"}
              </span>
            </div>
            <span className="mt-2 text-[9px] font-bold tracking-widest text-white/30 uppercase">
              HMPS MPI
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-transparent to-transparent opacity-80 pointer-events-none" />
      </div>

      {/* BOTTOM INFO */}
      <div className="relative z-10 text-center">
        <div className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/10 mb-1.5">
          <p className="text-[10px] sm:text-xs font-black tracking-wide text-red-200">
            {card.jabatan}
          </p>
        </div>
        <h3
          className="text-base sm:text-lg font-black text-white tracking-tight leading-snug truncate"
          title={card.nama}
        >
          {card.nama}
        </h3>
        <p className="text-[8px] sm:text-[9px] tracking-[0.18em] uppercase text-white/40 mt-1 font-semibold">
          {card.tagline}
        </p>
      </div>
    </div>
  );
}