'use client';

import Link from "next/link";
import Image from "next/image";
import { assetPath } from "@/lib/assets";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { SMOOTH_EASE } from "@/components/motion/MotionPrimitives";

// --- SVG Icons ---
function HomeIcon() {
  return (
    <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m3 9.75 9-7.5 9 7.5v9.75a1.5 1.5 0 0 1-1.5 1.5H4.5a1.5 1.5 0 0 1-1.5-1.5V9.75z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 21v-6a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5v6" />
    </svg>
  );
}

function TentangIcon() {
  return (
    <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
    </svg>
  );
}

function StrukturIcon() {
  return (
    <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  );
}

function AnggotaIcon() {
  return (
    <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  );
}

function ProkerIcon() {
  return (
    <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  );
}

function GaleriIcon() {
  return (
    <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
    </svg>
  );
}

function BeritaIcon() {
  return (
    <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3z" />
    </svg>
  );
}

function AdminIcon() {
  return (
    <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
    </svg>
  );
}

const navLinks = [
  { name: "HOME", href: "/", icon: HomeIcon },
  { name: "TENTANG", href: "/tentang", icon: TentangIcon },
  { name: "STRUKTUR", href: "/struktur", icon: StrukturIcon },
  { name: "ANGGOTA", href: "/anggota", icon: AnggotaIcon },
  { name: "PROKER", href: "/proker", icon: ProkerIcon },
  { name: "GALERI", href: "/galeri", icon: GaleriIcon },
  { name: "BERITA", href: "/berita", icon: BeritaIcon },
  { name: "ADMIN", href: "/admin", icon: AdminIcon },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const checkIsActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      <motion.nav
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: SMOOTH_EASE }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-gradient-to-r from-[#b80000]/95 to-[#6d0000]/95 shadow-xl py-2.5 sm:py-3.5 backdrop-blur-lg"
            : "bg-gradient-to-r from-[#770000] to-[#cd0C0C] py-2.5 sm:py-3 shadow-md"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center gap-3">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group min-w-0">
              <motion.div
                whileHover={{ rotate: -6, scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                className="bg-white p-1 rounded-full shadow-sm shrink-0"
              >
                <Image
                  src={assetPath("/assets/logo-hmps.png")}
                  alt="Logo HMPS MPI"
                  width={34}
                  height={34}
                  className="w-7 h-7 sm:w-9 sm:h-9 object-contain"
                />
              </motion.div>
              <span className="font-bold text-sm sm:text-base lg:text-lg text-white tracking-wide whitespace-nowrap truncate group-hover:opacity-90 transition-opacity">
                HMPS MPI UIN SATU
              </span>
            </Link>

            {/* Menu Navigasi Desktop */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2 text-xs xl:text-sm font-semibold text-white">
              {navLinks.map((item) => {
                const isActive = checkIsActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative px-3 py-2 rounded-xl transition-colors duration-200 ${
                      isActive
                        ? "text-white font-bold"
                        : "text-white/85 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-white/15 border border-white/20 shadow-inner"
                      />
                    )}
                    <span className="relative z-10">{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Tombol Hamburger untuk HP & Tablet */}
            <div className="lg:hidden flex items-center shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? "Tutup menu" : "Buka menu"}
                aria-expanded={isOpen}
                className="text-white focus:outline-none p-2 bg-[#761313]/90 hover:bg-[#8e1919] rounded-xl border border-white/15 backdrop-blur-sm transition-colors"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {isOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Backdrop & Menu Dropdown HP/Tablet dengan AnimatePresence */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="mobile-nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm z-40 lg:hidden"
              aria-hidden="true"
            />

            <motion.div
              key="mobile-nav-drawer"
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="fixed inset-x-3 sm:inset-x-5 top-[64px] z-50 lg:hidden origin-top"
            >
              <div className="bg-[#3a080d]/95 backdrop-blur-xl border border-white/20 px-4 pt-3 pb-5 shadow-2xl rounded-2xl space-y-1 max-h-[calc(100vh-84px)] overflow-y-auto">
                {navLinks.map((item, idx) => {
                  const isActive = checkIsActive(item.href);
                  const IconComponent = item.icon;
                  const isLast = idx === navLinks.length - 1;
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: idx * 0.035,
                        duration: 0.28,
                        ease: SMOOTH_EASE,
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-all duration-150 font-medium active:scale-[0.98] ${
                          isActive
                            ? "bg-white/20 text-white font-semibold shadow-inner"
                            : `text-white hover:text-[#D5B9B7] hover:bg-white/10 ${isLast ? "" : "border-b border-white/10"}`
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <IconComponent />
                          <span className="text-sm text-white">{item.name}</span>
                        </div>

                        {isActive ? (
                          <span className="text-[11px] bg-white/25 text-white px-2.5 py-0.5 rounded-full font-semibold">
                            Aktif
                          </span>
                        ) : (
                          <svg className="w-4 h-4 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m9 5 7 7-7 7" />
                          </svg>
                        )}
                      </Link>
                    </motion.div>
                  );
                })}

                {/* Media Sosial Resmi di Bagian Bawah */}
                <div className="pt-3 mt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-white/80 px-1 font-medium">
                  <span className="text-white/60">Media Sosial:</span>
                  <div className="flex items-center space-x-3">
                    <a
                      href="https://instagram.com/hmpsmpi"
                      target="_blank"
                      rel="noreferrer"
                      className="text-white hover:text-[#D5B9B7] transition-colors"
                    >
                      Instagram
                    </a>
                    <span className="text-white/30">&bull;</span>
                    <a
                      href="https://tiktok.com/@hmpsmpi"
                      target="_blank"
                      rel="noreferrer"
                      className="text-white hover:text-[#D5B9B7] transition-colors"
                    >
                      TikTok
                    </a>
                    <span className="text-white/30">&bull;</span>
                    <a
                      href="https://youtube.com/@hmpsmpi"
                      target="_blank"
                      rel="noreferrer"
                      className="text-white hover:text-[#D5B9B7] transition-colors"
                    >
                      YouTube
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
