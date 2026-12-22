"use client";

import Image from "next/image";
import Navbar from "@/components/navbar";
import { assetPath } from "@/lib/assets";
import { motion } from "framer-motion";
import {
  Reveal,
  SMOOTH_EASE,
  StaggerItem,
  StaggerList,
} from "@/components/motion/MotionPrimitives";

export default function TentangPage() {
  return (
    <>
      <Navbar />

      <main className="relative min-h-screen overflow-hidden bg-[#120202] text-white">
        {/* BACKGROUND */}
        <div className="pointer-events-none absolute inset-0">
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)
              `,
              backgroundSize: "55px 55px",
            }}
          />
          <div className="absolute -left-40 top-20 h-[400px] w-[400px] sm:h-[500px] sm:w-[500px] rounded-full bg-red-800/20 blur-[130px]" />
          <div className="absolute -right-40 top-[35%] h-[420px] w-[420px] sm:h-[550px] sm:w-[550px] rounded-full bg-red-900/20 blur-[150px]" />
          <div className="absolute bottom-[-200px] left-1/2 h-[420px] w-[560px] sm:h-[500px] sm:w-[700px] -translate-x-1/2 rounded-full bg-red-950/40 blur-[140px]" />
        </div>

        {/* HERO */}
        <section className="relative px-4 sm:px-8 lg:px-12 pb-16 sm:pb-24 pt-24 sm:pt-32">
          <div className="mx-auto max-w-7xl">
            <div className="grid items-center gap-10 sm:gap-14 lg:grid-cols-[1.05fr_0.95fr]">
              {/* LEFT */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
              >
                <div className="mb-5 sm:mb-6 inline-flex items-center gap-3 rounded-full border border-red-400/20 bg-white/[0.04] px-4 sm:px-5 py-2 sm:py-2.5 backdrop-blur-xl">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.9)]" />
                  <span className="text-[10px] sm:text-xs font-bold tracking-[0.25em] sm:tracking-[0.3em] text-red-300">
                    PROFIL ORGANISASI
                  </span>
                </div>

                <h1 className="text-4xl font-black leading-[0.95] tracking-[-0.04em] sm:text-6xl md:text-7xl lg:text-8xl">
                  TENTANG
                  <br />
                  <span className="bg-gradient-to-r from-white via-red-200 to-red-500 bg-clip-text text-transparent">
                    HMPS MPI
                  </span>
                </h1>

                <div className="my-6 sm:my-8 h-px w-full max-w-xl bg-gradient-to-r from-red-500/70 via-red-300/20 to-transparent" />

                <p className="max-w-2xl text-sm sm:text-base lg:text-lg leading-7 sm:leading-8 text-white/65">
                  Himpunan Mahasiswa Program Studi Manajemen Pendidikan Islam
                  (HMPS MPI) adalah rumah bagi mahasiswa untuk bertumbuh,
                  berkarya, berkolaborasi, dan memberikan dampak positif bagi
                  lingkungan akademik maupun masyarakat.
                </p>

                <div className="mt-8 sm:mt-10 grid max-w-xl grid-cols-3 gap-2.5 sm:gap-5">
                  {[
                    { value: "MPI", label: "PROGRAM STUDI", highlight: false },
                    { value: "2026", label: "KABINET", highlight: true },
                    { value: "AK", label: "ASTRA KARSA", highlight: false },
                  ].map((stat, idx) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.2 + idx * 0.08,
                        duration: 0.5,
                        ease: SMOOTH_EASE,
                      }}
                      whileHover={{ y: -4 }}
                      className={`rounded-2xl border p-3 sm:p-5 backdrop-blur-xl ${
                        stat.highlight
                          ? "border-red-500/25 bg-red-950/25"
                          : "border-white/10 bg-white/[0.04]"
                      }`}
                    >
                      <div
                        className={`text-xl sm:text-3xl font-black ${
                          stat.highlight ? "text-red-300" : "text-white"
                        }`}
                      >
                        {stat.value}
                      </div>
                      <div className="mt-1 text-[9px] sm:text-xs font-semibold tracking-[0.12em] sm:tracking-[0.15em] text-white/45">
                        {stat.label}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* RIGHT — LOGO */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.75, delay: 0.15, ease: SMOOTH_EASE }}
                className="relative flex min-h-[340px] sm:min-h-[480px] lg:min-h-[520px] items-center justify-center"
              >
                <div className="absolute h-[235px] w-[235px] rounded-full border border-red-500/10 sm:h-[390px] sm:w-[390px]" />
                <div className="absolute h-[285px] w-[285px] animate-[spin_25s_linear_infinite] rounded-full border border-dashed border-red-400/20 sm:h-[480px] sm:w-[480px]" />
                <div className="absolute hidden sm:block h-[550px] w-[550px] animate-[spin_35s_linear_infinite_reverse] rounded-full border border-white/5" />

                <div className="absolute left-[12%] top-[18%] h-2 w-2 animate-pulse rounded-full bg-red-400 shadow-[0_0_20px_rgba(248,113,113,0.8)]" />
                <div className="absolute right-[15%] top-[27%] h-1.5 w-1.5 animate-pulse rounded-full bg-red-300" />
                <div className="absolute bottom-[20%] left-[20%] h-1.5 w-1.5 animate-pulse rounded-full bg-white/60" />

                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                  className="relative z-10 flex h-56 w-56 sm:h-80 sm:w-80 lg:h-96 lg:w-96 items-center justify-center rounded-full border border-red-400/20 bg-gradient-to-br from-red-950/90 via-[#250606] to-black p-8 sm:p-14 shadow-[0_0_90px_rgba(127,29,29,0.35)] backdrop-blur-2xl"
                >
                  <div className="absolute inset-4 sm:inset-5 rounded-full border border-white/5" />
                  <div className="relative h-full w-full">
                    <Image
                      src={assetPath("/assets/logo-2026.png")}
                      alt="Logo Astra Karsa HMPS MPI"
                      fill
                      className="object-contain drop-shadow-[0_0_35px_rgba(255,255,255,0.15)]"
                      priority
                    />
                  </div>
                </motion.div>

                <div className="absolute bottom-0 left-1/2 z-20 w-[88%] max-w-[330px] -translate-x-1/2 rounded-2xl border border-white/10 bg-black/60 px-4 sm:px-5 py-3 sm:py-4 text-center backdrop-blur-xl">
                  <div className="text-xs sm:text-sm font-black tracking-[0.28em] text-white">
                    ASTRA KARSA
                  </div>
                  <div className="mt-1 text-[9px] sm:text-[10px] font-semibold tracking-[0.2em] text-red-300/70">
                    KABINET ANGKATAN 2026
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CINEMATIC PHOTO */}
        <section className="relative px-4 sm:px-8 lg:px-12 py-6 sm:py-10">
          <Reveal scale={0.97} y={28} className="mx-auto max-w-7xl">
            <div className="group relative overflow-hidden rounded-[1.75rem] sm:rounded-[2.5rem] border border-white/10 bg-black shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
              <div className="relative h-[270px] sm:h-[460px] lg:h-[620px]">
                <Image
                  src={assetPath("/assets/fotbar1-hmps.jpg")}
                  alt="Foto bersama HMPS MPI"
                  fill
                  className="object-cover transition duration-1000 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 1200px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/10" />
                <div className="absolute inset-0 bg-gradient-to-r from-red-950/40 via-transparent to-black/30 mix-blend-multiply" />
                <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-red-400/60 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-12 lg:p-16">
                  <div className="mb-2 sm:mb-4 text-[10px] sm:text-xs font-bold tracking-[0.3em] sm:tracking-[0.35em] text-red-300">
                    SATU KELUARGA
                  </div>
                  <h2 className="max-w-3xl text-2xl sm:text-5xl lg:text-6xl font-black tracking-tight">
                    BERTUMBUH<span className="text-red-400">.</span> BERKARYA
                    <span className="text-red-400">.</span> BERDAMPAK
                    <span className="text-red-400">.</span>
                  </h2>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* VALUES */}
        <section className="relative px-4 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-7xl">
            <Reveal className="mb-10 sm:mb-16 max-w-3xl">
              <div className="mb-4 text-[11px] sm:text-xs font-bold tracking-[0.3em] sm:tracking-[0.35em] text-red-400">
                NILAI YANG KAMI BAWA
              </div>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight">
                KREATIF,
                <br />
                INOVATIF & PRODUKTIF
              </h2>
              <p className="mt-4 sm:mt-6 max-w-2xl text-sm sm:text-base lg:text-lg leading-7 sm:leading-8 text-white/55">
                HMPS MPI menjadi ruang untuk mengembangkan potensi mahasiswa
                melalui ide, gerakan, kolaborasi, dan karya yang memiliki
                manfaat nyata.
              </p>
            </Reveal>

            <StaggerList className="grid gap-4 sm:gap-5 md:grid-cols-3">
              {[
                {
                  num: "01",
                  icon: "✦",
                  title: "KREATIF",
                  desc: "Mendorong lahirnya gagasan baru dan karya kreatif yang relevan dengan kebutuhan mahasiswa serta perkembangan zaman.",
                },
                {
                  num: "02",
                  icon: "◈",
                  title: "INOVATIF",
                  desc: "Mengembangkan cara baru yang lebih efektif, adaptif, dan solutif dalam menjalankan kegiatan organisasi.",
                },
                {
                  num: "03",
                  icon: "↗",
                  title: "PRODUKTIF",
                  desc: "Mengubah ide menjadi kegiatan dan karya nyata yang dapat memberikan kontribusi bagi organisasi dan lingkungan.",
                },
              ].map((val) => (
                <StaggerItem key={val.num}>
                  <motion.div
                    whileHover={{ y: -8 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="group relative h-full overflow-hidden rounded-[1.75rem] sm:rounded-[2rem] border border-white/10 bg-white/[0.035] p-6 sm:p-8 backdrop-blur-xl transition-colors duration-300 hover:border-red-500/35 hover:bg-red-950/20"
                  >
                    <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-red-600/10 blur-3xl transition duration-500 group-hover:bg-red-500/20" />
                    <div className="relative">
                      <div className="mb-6 sm:mb-8 flex items-center justify-between">
                        <span className="text-5xl sm:text-6xl font-black text-white/10">
                          {val.num}
                        </span>
                        <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-red-400/20 bg-red-950/50 text-lg sm:text-xl text-red-300">
                          {val.icon}
                        </div>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black">
                        {val.title}
                      </h3>
                      <p className="mt-3 sm:mt-4 text-sm sm:text-base leading-7 text-white/55">
                        {val.desc}
                      </p>
                    </div>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </section>

        {/* IDENTITY SECTION */}
        <section className="relative border-y border-white/5 bg-black/20 px-4 sm:px-8 lg:px-12 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="grid items-center gap-10 lg:gap-12 lg:grid-cols-2">
              <Reveal>
                <div className="mb-4 text-[11px] sm:text-xs font-bold tracking-[0.35em] text-red-400">
                  ASTRA KARSA
                </div>
                <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
                  SATU LANGKAH
                  <br />
                  <span className="text-red-400">MENUJU DAMPAK.</span>
                </h2>
                <p className="mt-4 sm:mt-6 max-w-xl text-sm sm:text-base lg:text-lg leading-7 sm:leading-8 text-white/55">
                  Astra Karsa menjadi identitas semangat untuk terus bergerak,
                  berkembang, dan menghadirkan kontribusi positif melalui
                  kolaborasi seluruh keluarga besar HMPS MPI.
                </p>
              </Reveal>

              <StaggerList className="grid grid-cols-2 gap-3 sm:gap-4">
                {[
                  {
                    num: "01",
                    title: "KOLABORASI",
                    desc: "Bergerak bersama untuk mencapai tujuan.",
                    accent: false,
                  },
                  {
                    num: "02",
                    title: "INTEGRITAS",
                    desc: "Menjaga nilai dalam setiap langkah.",
                    accent: false,
                  },
                  {
                    num: "03",
                    title: "AKSI",
                    desc: "Mengubah gagasan menjadi karya nyata.",
                    accent: false,
                  },
                  {
                    num: "04",
                    title: "DAMPAK",
                    desc: "Memberikan manfaat yang dapat dirasakan.",
                    accent: true,
                  },
                ].map((item) => (
                  <StaggerItem key={item.num}>
                    <motion.div
                      whileHover={{ y: -5 }}
                      className={`h-full rounded-2xl sm:rounded-3xl border p-4 sm:p-7 transition-colors ${
                        item.accent
                          ? "border-red-500/25 bg-red-950/25"
                          : "border-white/10 bg-white/[0.035] hover:border-white/20"
                      }`}
                    >
                      <div
                        className={`text-3xl sm:text-4xl font-black ${
                          item.accent ? "text-red-300" : "text-red-400"
                        }`}
                      >
                        {item.num}
                      </div>
                      <div className="mt-3 sm:mt-4 text-xs sm:text-sm font-bold tracking-wide">
                        {item.title}
                      </div>
                      <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm leading-5 sm:leading-6 text-white/45">
                        {item.desc}
                      </p>
                    </motion.div>
                  </StaggerItem>
                ))}
              </StaggerList>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="relative px-4 sm:px-8 lg:px-12 py-20 sm:py-28 lg:py-32">
          <Reveal scale={0.96} className="mx-auto max-w-5xl text-center">
            <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-red-500/20 bg-gradient-to-br from-red-950/70 via-[#250606] to-black px-5 py-12 sm:px-12 sm:py-24 shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
              <div className="pointer-events-none absolute left-1/2 top-0 h-60 w-60 -translate-x-1/2 rounded-full bg-red-500/10 blur-[100px]" />

              <div className="relative">
                <div className="mb-4 sm:mb-5 text-[10px] sm:text-xs font-bold tracking-[0.3em] sm:tracking-[0.4em] text-red-300">
                  HMPS MPI • ASTRA KARSA • 2026
                </div>
                <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight">
                  BERSAMA MEMBANGUN
                  <br />
                  <span className="bg-gradient-to-r from-white to-red-400 bg-clip-text text-transparent">
                    GENERASI BERDAMPAK
                  </span>
                </h2>
                <div className="mx-auto mt-6 sm:mt-8 h-px w-24 sm:w-32 bg-gradient-to-r from-transparent via-red-400 to-transparent" />
                <p className="mx-auto mt-5 sm:mt-7 max-w-2xl text-sm sm:text-base leading-7 text-white/50">
                  Karena setiap langkah kecil yang dilakukan bersama dapat
                  menjadi bagian dari perubahan yang lebih besar.
                </p>
              </div>
            </div>
          </Reveal>
        </section>
      </main>
    </>
  );
}
