"use client";

import Image from "next/image";
import Navbar from "@/components/navbar";
import { useState } from "react";

export default function GaleriPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const daftarGaleri = [
    {
      id: 1,
      judul: "Fotbar Akbar Kabinet ASTRA KARSA 2026",
      kategori: "Keluarga Besar HMPS",
      foto: "/assets/fotbar-hmps.jpg",
      span: "col-span-1 md:col-span-2 md:row-span-2 h-[320px] md:h-auto"
    },
    {
      id: 2,
      judul: "Pelaksanaan Adhikarya Camp",
      kategori: "Program Kerja",
      foto: "/assets/proker-1.jpg",
      span: "col-span-1 h-[260px] md:h-auto"
    },
    {
      id: 3,
      judul: "Makrab & Capacity Building",
      kategori: "Kaderisasi",
      foto: "/assets/proker-2.jpg",
      span: "col-span-1 h-[260px] md:h-auto"
    },
    {
      id: 4,
      judul: "Dokumentasi Pengabdian Masyarakat",
      kategori: "Sosial",
      foto: "/assets/proker-3.jpg",
      span: "col-span-1 md:col-span-2 h-[260px] md:h-auto"
    },
    {
      id: 5,
      judul: "Workshop Kepemimpinan Manajerial",
      kategori: "Pelatihan",
      foto: "/assets/proker-4.jpg",
      span: "col-span-1 h-[260px] md:h-auto"
    },
    {
      id: 6,
      judul: "Keseragaman & Keakraban Pengurus",
      kategori: "Dokumentasi",
      foto: "/assets/fotbar1-hmps.jpg",
      span: "col-span-1 h-[260px] md:h-auto"
    }
  ];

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
              Sentuh salah satu foto untuk melihat tampilan penuh dari setiap momen kebersamaan dan kegiatan HMPS MPI.
            </p>
          </div>

          {/* Bento Grid Khusus Responsif HP & Laptop */}
          <div className="grid grid-cols-1 md:grid-cols-3 md:auto-rows-[240px] gap-4">
            {daftarGaleri.map((item) => (
              <div 
                key={item.id}
                onClick={() => setSelectedImage(item.foto)}
                className={`relative rounded-3xl overflow-hidden border border-white/20 shadow-2xl group cursor-pointer ${item.span} bg-black/50 backdrop-blur-md`}
              >
                <Image
                  src={item.foto}
                  alt={item.judul}
                  fill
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
            ))}
          </div>

        </div>
      </main>

      {/* Modal Lightbox untuk HP/Laptop */}
      {selectedImage && (
        <div 
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-4xl w-full h-[70vh] sm:h-[80vh] rounded-2xl overflow-hidden border border-white/30 shadow-2xl">
            <Image
              src={selectedImage}
              alt="Preview Galeri"
              fill
              className="object-contain"
            />
            <button 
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