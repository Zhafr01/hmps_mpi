import Image from "next/image";
import Navbar from "@/components/navbar";
import { assetPath } from "@/lib/assets";

export default function TentangPage() {
  return (
    <>
      <Navbar />

      <main className="relative min-h-screen overflow-hidden bg-[#120202] text-white">
        {/* =====================================================
            BACKGROUND
        ====================================================== */}

        <div className="pointer-events-none absolute inset-0">
          {/* Grid */}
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

          {/* Glow kiri atas */}
          <div className="absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-red-800/20 blur-[130px]" />

          {/* Glow kanan */}
          <div className="absolute -right-40 top-[35%] h-[550px] w-[550px] rounded-full bg-red-900/20 blur-[150px]" />

          {/* Glow bawah */}
          <div className="absolute bottom-[-200px] left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-red-950/40 blur-[140px]" />
        </div>

        {/* =====================================================
            HERO
        ====================================================== */}

        <section className="relative px-5 pb-24 pt-32 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
              {/* LEFT */}
              <div>
                {/* Small label */}
                <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-red-400/20 bg-white/[0.04] px-5 py-2.5 backdrop-blur-xl">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.9)]" />

                  <span className="text-xs font-bold tracking-[0.3em] text-red-300">
                    PROFIL ORGANISASI
                  </span>
                </div>

                {/* Heading */}
                <h1 className="text-5xl font-black leading-[0.95] tracking-[-0.05em] sm:text-6xl md:text-7xl lg:text-8xl">
                  TENTANG
                  <br />

                  <span className="bg-gradient-to-r from-white via-red-200 to-red-500 bg-clip-text text-transparent">
                    HMPS MPI
                  </span>
                </h1>

                {/* Line */}
                <div className="my-8 h-px w-full max-w-xl bg-gradient-to-r from-red-500/70 via-red-300/20 to-transparent" />

                {/* Description */}
                <p className="max-w-2xl text-base leading-8 text-white/65 sm:text-lg">
                  Himpunan Mahasiswa Program Studi Manajemen Pendidikan Islam
                  (HMPS MPI) adalah rumah bagi mahasiswa untuk bertumbuh,
                  berkarya, berkolaborasi, dan memberikan dampak positif bagi
                  lingkungan akademik maupun masyarakat.
                </p>

                {/* Stats */}
                <div className="mt-10 grid max-w-xl grid-cols-3 gap-3 sm:gap-5">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-5">
                    <div className="text-2xl font-black text-white sm:text-3xl">
                      MPI
                    </div>

                    <div className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-white/40 sm:text-xs">
                      PROGRAM STUDI
                    </div>
                  </div>

                  <div className="rounded-2xl border border-red-500/20 bg-red-950/20 p-4 backdrop-blur-xl sm:p-5">
                    <div className="text-2xl font-black text-red-300 sm:text-3xl">
                      2026
                    </div>

                    <div className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-white/40 sm:text-xs">
                      KABINET
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-5">
                    <div className="text-2xl font-black text-white sm:text-3xl">
                      AK
                    </div>

                    <div className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-white/40 sm:text-xs">
                      ASTRA KARSA
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT — LOGO */}
              <div className="relative flex min-h-[430px] items-center justify-center sm:min-h-[520px]">
                {/* Outer ring */}
                <div className="absolute h-[300px] w-[300px] rounded-full border border-red-500/10 sm:h-[390px] sm:w-[390px]" />

                <div className="absolute h-[360px] w-[360px] animate-[spin_25s_linear_infinite] rounded-full border border-dashed border-red-400/20 sm:h-[480px] sm:w-[480px]" />

                <div className="absolute h-[420px] w-[420px] animate-[spin_35s_linear_infinite_reverse] rounded-full border border-white/5 sm:h-[550px] sm:w-[550px]" />

                {/* Decorative dots */}
                <div className="absolute left-[12%] top-[18%] h-2 w-2 animate-pulse rounded-full bg-red-400 shadow-[0_0_20px_rgba(248,113,113,0.8)]" />

                <div className="absolute right-[15%] top-[27%] h-1.5 w-1.5 animate-pulse rounded-full bg-red-300" />

                <div className="absolute bottom-[20%] left-[20%] h-1.5 w-1.5 animate-pulse rounded-full bg-white/60" />

                {/* Logo card */}
                <div className="relative z-10 flex h-72 w-72 items-center justify-center rounded-full border border-red-400/20 bg-gradient-to-br from-red-950/90 via-[#250606] to-black p-10 shadow-[0_0_100px_rgba(127,29,29,0.35)] backdrop-blur-2xl sm:h-96 sm:w-96 sm:p-14">
                  <div className="absolute inset-5 rounded-full border border-white/5" />

                  <div className="relative h-full w-full">
                    <Image
                      src={assetPath("/assets/logo-2026.png")}
                      alt="Logo Astra Karsa HMPS MPI"
                      fill
                      className="object-contain drop-shadow-[0_0_35px_rgba(255,255,255,0.15)]"
                      priority
                    />
                  </div>
                </div>

                {/* Bottom identity */}
                <div className="absolute bottom-0 left-1/2 z-20 w-[90%] -translate-x-1/2 rounded-2xl border border-white/10 bg-black/50 px-5 py-4 text-center backdrop-blur-xl sm:w-auto sm:min-w-[330px]">
                  <div className="text-sm font-black tracking-[0.3em] text-white">
                    ASTRA KARSA
                  </div>

                  <div className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-red-300/70">
                    KABINET ANGKATAN 2026
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            CINEMATIC PHOTO
        ====================================================== */}

        <section className="relative px-4 py-10 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-black shadow-[0_30px_100px_rgba(0,0,0,0.5)] sm:rounded-[2.5rem]">
              {/* Image */}
              <div className="relative h-[380px] sm:h-[520px] lg:h-[650px]">
                <Image
                  src={assetPath("/assets/fotbar1-hmps.jpg")}
                  alt="Foto bersama HMPS MPI"
                  fill
                  className="object-cover transition duration-1000 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 1200px"
                />

                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/10" />

                {/* Red overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-red-950/40 via-transparent to-black/30 mix-blend-multiply" />

                {/* Top line */}
                <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-red-400/60 to-transparent" />

                {/* Text */}
                <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-12 lg:p-16">
                  <div className="mb-4 text-xs font-bold tracking-[0.35em] text-red-300">
                    SATU KELUARGA
                  </div>

                  <h2 className="max-w-3xl text-3xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                    BERTUMBUH
                    <span className="text-red-400">.</span>{" "}
                    BERKARYA
                    <span className="text-red-400">.</span>{" "}
                    BERDAMPAK
                    <span className="text-red-400">.</span>
                  </h2>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            VALUES
        ====================================================== */}

        <section className="relative px-5 py-28 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            {/* Heading */}
            <div className="mb-16 max-w-3xl">
              <div className="mb-5 text-xs font-bold tracking-[0.35em] text-red-400">
                NILAI YANG KAMI BAWA
              </div>

              <h2 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                KREATIF,
                <br />
                INOVATIF & PRODUKTIF
              </h2>

              <p className="mt-6 max-w-2xl text-base leading-8 text-white/50 sm:text-lg">
                HMPS MPI menjadi ruang untuk mengembangkan potensi mahasiswa
                melalui ide, gerakan, kolaborasi, dan karya yang memiliki
                manfaat nyata.
              </p>
            </div>

            {/* Cards */}
            <div className="grid gap-5 md:grid-cols-3">
              {/* Kreatif */}
              <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.035] p-8 backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:border-red-500/30 hover:bg-red-950/20">
                <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-red-600/10 blur-3xl transition duration-500 group-hover:bg-red-500/20" />

                <div className="relative">
                  <div className="mb-8 flex items-center justify-between">
                    <span className="text-6xl font-black text-white/10">
                      01
                    </span>

                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-red-400/20 bg-red-950/50 text-xl text-red-300">
                      ✦
                    </div>
                  </div>

                  <h3 className="text-2xl font-black">KREATIF</h3>

                  <p className="mt-4 leading-7 text-white/50">
                    Mendorong lahirnya gagasan baru dan karya kreatif yang
                    relevan dengan kebutuhan mahasiswa serta perkembangan
                    zaman.
                  </p>
                </div>
              </div>

              {/* Inovatif */}
              <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.035] p-8 backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:border-red-500/30 hover:bg-red-950/20">
                <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-red-600/10 blur-3xl transition duration-500 group-hover:bg-red-500/20" />

                <div className="relative">
                  <div className="mb-8 flex items-center justify-between">
                    <span className="text-6xl font-black text-white/10">
                      02
                    </span>

                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-red-400/20 bg-red-950/50 text-xl text-red-300">
                      ◈
                    </div>
                  </div>

                  <h3 className="text-2xl font-black">INOVATIF</h3>

                  <p className="mt-4 leading-7 text-white/50">
                    Mengembangkan cara baru yang lebih efektif, adaptif, dan
                    solutif dalam menjalankan kegiatan organisasi.
                  </p>
                </div>
              </div>

              {/* Produktif */}
              <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.035] p-8 backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:border-red-500/30 hover:bg-red-950/20">
                <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-red-600/10 blur-3xl transition duration-500 group-hover:bg-red-500/20" />

                <div className="relative">
                  <div className="mb-8 flex items-center justify-between">
                    <span className="text-6xl font-black text-white/10">
                      03
                    </span>

                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-red-400/20 bg-red-950/50 text-xl text-red-300">
                      ↗
                    </div>
                  </div>

                  <h3 className="text-2xl font-black">PRODUKTIF</h3>

                  <p className="mt-4 leading-7 text-white/50">
                    Mengubah ide menjadi kegiatan dan karya nyata yang dapat
                    memberikan kontribusi bagi organisasi dan lingkungan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            IDENTITY SECTION
        ====================================================== */}

        <section className="relative border-y border-white/5 bg-black/20 px-5 py-24 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              {/* Left */}
              <div>
                <div className="mb-5 text-xs font-bold tracking-[0.35em] text-red-400">
                  ASTRA KARSA
                </div>

                <h2 className="text-4xl font-black tracking-tight sm:text-5xl">
                  SATU LANGKAH
                  <br />
                  <span className="text-red-400">MENUJU DAMPAK.</span>
                </h2>

                <p className="mt-6 max-w-xl text-base leading-8 text-white/50 sm:text-lg">
                  Astra Karsa menjadi identitas semangat untuk terus bergerak,
                  berkembang, dan menghadirkan kontribusi positif melalui
                  kolaborasi seluruh keluarga besar HMPS MPI.
                </p>
              </div>

              {/* Right */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-7">
                  <div className="text-4xl font-black text-red-400">01</div>

                  <div className="mt-4 text-sm font-bold tracking-wide">
                    KOLABORASI
                  </div>

                  <p className="mt-2 text-sm leading-6 text-white/40">
                    Bergerak bersama untuk mencapai tujuan.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-7">
                  <div className="text-4xl font-black text-red-400">02</div>

                  <div className="mt-4 text-sm font-bold tracking-wide">
                    INTEGRITAS
                  </div>

                  <p className="mt-2 text-sm leading-6 text-white/40">
                    Menjaga nilai dalam setiap langkah.
                  </p>
                </div>

                <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-7">
                  <div className="text-4xl font-black text-red-400">03</div>

                  <div className="mt-4 text-sm font-bold tracking-wide">
                    AKSI
                  </div>

                  <p className="mt-2 text-sm leading-6 text-white/40">
                    Mengubah gagasan menjadi karya nyata.
                  </p>
                </div>

                <div className="rounded-3xl border border-red-500/20 bg-red-950/20 p-7">
                  <div className="text-4xl font-black text-red-300">04</div>

                  <div className="mt-4 text-sm font-bold tracking-wide">
                    DAMPAK
                  </div>

                  <p className="mt-2 text-sm leading-6 text-white/50">
                    Memberikan manfaat yang dapat dirasakan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            FINAL CTA
        ====================================================== */}

        <section className="relative px-5 py-32 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-5xl text-center">
            <div className="relative overflow-hidden rounded-[2.5rem] border border-red-500/20 bg-gradient-to-br from-red-950/70 via-[#250606] to-black px-6 py-16 shadow-[0_30px_100px_rgba(0,0,0,0.5)] sm:px-12 sm:py-24">
              {/* Glow */}
              <div className="pointer-events-none absolute left-1/2 top-0 h-60 w-60 -translate-x-1/2 rounded-full bg-red-500/10 blur-[100px]" />

              <div className="relative">
                <div className="mb-5 text-xs font-bold tracking-[0.4em] text-red-300">
                  HMPS MPI • ASTRA KARSA • 2026
                </div>

                <h2 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                  BERSAMA MEMBANGUN
                  <br />

                  <span className="bg-gradient-to-r from-white to-red-400 bg-clip-text text-transparent">
                    GENERASI BERDAMPAK
                  </span>
                </h2>

                <div className="mx-auto mt-8 h-px w-32 bg-gradient-to-r from-transparent via-red-400 to-transparent" />

                <p className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-white/45 sm:text-base">
                  Karena setiap langkah kecil yang dilakukan bersama dapat
                  menjadi bagian dari perubahan yang lebih besar.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}