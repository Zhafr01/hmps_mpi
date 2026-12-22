import Image from "next/image";
import Navbar from "@/components/navbar";

export default function ProkerPage() {
  const daftarProker = [
    {
      id: 1,
      nama: "ADHIKARYA CAMP",
      kategori: "Proker Divisi",
      deskripsi: "Seminar tingkat nasional dan pameran kreativitas mahasiswa.",
      status: "TERLAKSANA",
      foto: "/assets/proker-1.jpg" // Disesuaikan dengan posisi file fotomu di public/assets/
    },
    {
      id: 2,
      nama: "Makrab & Capacity Building",
      kategori: "Kaderisasi",
      deskripsi: "Malam kerabatan dan pelatihan peningkatan kapasitas untuk mempererat kebersamaan seluruh pengurus.",
      status: "TERLAKSANA",
      foto: "/assets/proker/proker-2.jpg"
    },
    {
      id: 3,
      nama: "MPI Mengabdi (Pengabdian Masyarakat)",
      kategori: "Sosial Masyarakat",
      deskripsi: "Aksi nyata pengabdian kepada masyarakat di bidang pendidikan dan sosial.",
      status: "PERENCANAAN",
      foto: "/assets/proker/proker-3.jpg"
    },
    {
      id: 4,
      nama: "Workshop Kepemimpinan Manajerial",
      kategori: "Pengembangan Soft Skills",
      deskripsi: "Pelatihan intensif manajemen organisasi dan kepemimpinan profesional.",
      status: "SEGERA HADIR",
      foto: "/assets/proker/proker-4.jpg"
    }
  ];

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-grid-maroon pt-32 pb-20 px-4 text-white">
        <div className="max-w-6xl mx-auto text-center">
          
          <h2 className="text-sm md:text-xl font-semibold tracking-widest text-[#D5B9B7] uppercase mb-1">
            AGENDA UTAMA KABINET
          </h2>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-wide mb-3 drop-shadow-md">
            PROGRAM KERJA ASTRA KARSA
          </h1>
          <p className="text-gray-200 text-sm sm:text-base max-w-xl mx-auto mb-12">
            Rangkaian program kerja dan agenda kegiatan Himpunan Mahasiswa Program Studi Manajemen Pendidikan Islam 2026.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {daftarProker.map((proker) => (
              <div 
                key={proker.id}
                className="bg-black/40 backdrop-blur-md rounded-3xl border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.08)] hover:border-white/60 hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] transition-all duration-300 flex flex-col justify-between overflow-hidden group cursor-pointer"
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-black/60">
                    <Image
                      src={proker.foto}
                      alt={proker.nama}
                      fill
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 p-4 flex flex-col justify-between">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[#D5B9B7] border border-white/20 shadow-md">
                          {proker.kategori}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-md bg-green-500/80 text-white border border-green-400">
                          {proker.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-lg sm:text-xl font-extrabold text-white group-hover:text-[#ff9999] transition-colors mb-2">
                      {proker.nama}
                    </h3>
                    <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">
                      {proker.deskripsi}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-gray-400 font-medium">
                    Kabinet ASTRA KARSA 2026
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ff4d4d] shadow-[0_0_8px_#ff4d4d]"></span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </main>
    </>
  );
}