"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/navbar";
import ImageUploader from "@/components/admin/ImageUploader";
import type {
  AnggotaItem,
  BeritaItem,
  DivisiItem,
  GaleriItem,
  ProkerItem,
  StrukturItem,
} from "@/components/admin/types";
import {
  ApiError,
  apiRequest,
  clearAdminToken,
  fetchApi,
  getAdminToken,
  setAdminToken,
} from "@/lib/api";
import { photoUrl } from "@/lib/assets";
import { AnimatePresence, motion } from "framer-motion";
import { SMOOTH_EASE } from "@/components/motion/MotionPrimitives";

type AdminTab = "struktur" | "anggota" | "proker" | "berita" | "galeri";

const JABATAN_SUGGESTIONS = [
  "Pembina / Koorprodi",
  "Ketua Umum",
  "Wakil Ketua Umum",
  "Sekretaris",
  "Wakil Sekretaris",
  "Bendahara",
  "Wakil Bendahara",
  "Koordinator Divisi",
  "Sekretaris Divisi",
  "Anggota",
];

const PROKER_STATUSES = [
  "PERENCANAAN",
  "BERJALAN",
  "TERLAKSANA",
  "SEGERA HADIR",
];

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("struktur");
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Data dari PostgreSQL
  const [divisiList, setDivisiList] = useState<DivisiItem[]>([]);
  const [strukturList, setStrukturList] = useState<StrukturItem[]>([]);
  const [anggotaList, setAnggotaList] = useState<AnggotaItem[]>([]);
  const [prokerList, setProkerList] = useState<ProkerItem[]>([]);
  const [beritaList, setBeritaList] = useState<BeritaItem[]>([]);
  const [galeriList, setGaleriList] = useState<GaleriItem[]>([]);

  // Kelola Divisi
  const [newDivisiNama, setNewDivisiNama] = useState("");

  // Form Struktur
  const [editStrukturId, setEditStrukturId] = useState<string | null>(null);
  const [strukturForm, setStrukturForm] = useState({
    nama: "",
    jabatan: "",
    level_order: "",
    divisi_id: "",
    foto_url: "",
  });

  // Form Anggota
  const [editAnggotaId, setEditAnggotaId] = useState<string | null>(null);
  const [anggotaForm, setAnggotaForm] = useState({
    nama: "",
    nim: "",
    jabatan: "",
    divisi_id: "",
    foto_url: "",
  });

  // Form Proker
  const [editProkerId, setEditProkerId] = useState<string | null>(null);
  const [prokerForm, setProkerForm] = useState({
    nama: "",
    kategori: "",
    status: "PERENCANAAN",
    deskripsi: "",
    foto_url: "",
  });

  // Form Berita
  const [editBeritaId, setEditBeritaId] = useState<string | null>(null);
  const [beritaForm, setBeritaForm] = useState({
    judul: "",
    slug: "",
    tanggal: "",
    penulis: "Redaksi HMPS MPI",
    jabatan_penulis: "Biro Kominfo & Redaksi",
    waktu_baca: "3 menit baca",
    ringkasan: "",
    konten: "",
    foto_url: "",
    highlight: false,
  });

  // Form Galeri
  const [editGaleriId, setEditGaleriId] = useState<string | null>(null);
  const [galeriForm, setGaleriForm] = useState({
    judul: "",
    kategori: "",
    foto_url: "",
  });

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setFeedback({ type, text });
  }, []);

  const handleUnauthorized = useCallback(() => {
    clearAdminToken();
    setIsAuthenticated(false);
    setLoginError("Sesi admin berakhir. Silakan login kembali.");
  }, []);

  const handleRequestError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof ApiError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      showToast("error", err instanceof Error ? err.message : fallback);
    },
    [handleUnauthorized, showToast]
  );

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [divisi, struktur, anggota, proker, berita, galeri] =
        await Promise.all([
          fetchApi<DivisiItem[]>("/api/divisi"),
          fetchApi<StrukturItem[]>("/api/struktur"),
          fetchApi<AnggotaItem[]>("/api/anggota"),
          fetchApi<ProkerItem[]>("/api/proker"),
          fetchApi<BeritaItem[]>("/api/berita"),
          fetchApi<GaleriItem[]>("/api/galeri"),
        ]);

      setDivisiList(divisi || []);
      setStrukturList(struktur || []);
      setAnggotaList(anggota || []);
      setProkerList(proker || []);
      setBeritaList(berita || []);
      setGaleriList(galeri || []);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error
          ? `Gagal memuat data: ${err.message}`
          : "Gagal terhubung ke backend API"
      );
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  // Cek sesi login tersimpan
  useEffect(() => {
    const verifySession = async () => {
      const token = getAdminToken();
      if (!token) {
        setAuthChecked(true);
        return;
      }
      try {
        await apiRequest<{ authenticated: boolean }>("/api/auth/me");
        setIsAuthenticated(true);
      } catch {
        clearAdminToken();
        setIsAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    };
    verifySession();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadAllData();
    }
  }, [isAuthenticated, loadAllData]);

  const divisiById = useMemo(() => {
    const map = new Map<string, string>();
    divisiList.forEach((d) => map.set(d.id, d.nama));
    return map;
  }, [divisiList]);

  /* =========================================================
     AUTH HANDLERS
  ========================================================= */

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await apiRequest<{ token: string }>("/api/auth/login", {
        method: "POST",
        body: { password: passwordInput },
        auth: false,
      });
      setAdminToken(res.token);
      setPasswordInput("");
      setIsAuthenticated(true);
      setFeedback(null);
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Gagal masuk ke Panel Admin"
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    setIsAuthenticated(false);
    setFeedback(null);
  };

  /* =========================================================
     DIVISI HANDLERS
  ========================================================= */

  const handleAddDivisi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDivisiNama.trim()) return;
    setSaving(true);
    try {
      await apiRequest<DivisiItem>("/api/divisi", {
        method: "POST",
        body: { nama: newDivisiNama.trim() },
      });
      setNewDivisiNama("");
      showToast("success", "Divisi baru berhasil ditambahkan.");
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menambahkan divisi");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDivisi = async (div: DivisiItem) => {
    if (
      !window.confirm(
        `Hapus divisi "${div.nama}"? Anggota/struktur yang memakai divisi ini tidak terhapus, hanya divisi_id-nya menjadi kosong.`
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      await apiRequest(`/api/divisi/${div.id}`, { method: "DELETE" });
      showToast("success", `Divisi "${div.nama}" dihapus.`);
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menghapus divisi");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     STRUKTUR HANDLERS
  ========================================================= */

  const resetStrukturForm = () => {
    setEditStrukturId(null);
    setStrukturForm({
      nama: "",
      jabatan: "",
      level_order: "",
      divisi_id: "",
      foto_url: "",
    });
  };

  const handleSubmitStruktur = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        nama: strukturForm.nama,
        jabatan: strukturForm.jabatan,
        level_order: strukturForm.level_order
          ? Number(strukturForm.level_order)
          : null,
        divisi_id: strukturForm.divisi_id || null,
        foto_url: strukturForm.foto_url || null,
      };

      if (editStrukturId) {
        await apiRequest(`/api/struktur/${editStrukturId}`, {
          method: "PUT",
          body: payload,
        });
        showToast("success", "Data struktur kepengurusan berhasil diperbarui.");
      } else {
        await apiRequest("/api/struktur", {
          method: "POST",
          body: payload,
        });
        showToast("success", "Data struktur kepengurusan berhasil ditambahkan.");
      }
      resetStrukturForm();
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menyimpan data struktur");
    } finally {
      setSaving(false);
    }
  };

  const startEditStruktur = (item: StrukturItem) => {
    setEditStrukturId(item.id);
    setStrukturForm({
      nama: item.nama || "",
      jabatan: item.jabatan || "",
      level_order:
        item.level_order !== null && item.level_order !== undefined
          ? String(item.level_order)
          : "",
      divisi_id: item.divisi_id || "",
      foto_url: item.foto_url || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteStruktur = async (item: StrukturItem) => {
    if (!window.confirm(`Hapus "${item.nama} (${item.jabatan})" dari struktur?`)) {
      return;
    }
    setSaving(true);
    try {
      await apiRequest(`/api/struktur/${item.id}`, { method: "DELETE" });
      if (editStrukturId === item.id) resetStrukturForm();
      showToast("success", "Data struktur berhasil dihapus.");
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menghapus data struktur");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     ANGGOTA HANDLERS
  ========================================================= */

  const resetAnggotaForm = () => {
    setEditAnggotaId(null);
    setAnggotaForm({
      nama: "",
      nim: "",
      jabatan: "",
      divisi_id: "",
      foto_url: "",
    });
  };

  const handleSubmitAnggota = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        nama: anggotaForm.nama,
        nim: anggotaForm.nim || null,
        jabatan: anggotaForm.jabatan || null,
        divisi_id: anggotaForm.divisi_id || null,
        foto_url: anggotaForm.foto_url || null,
      };

      if (editAnggotaId) {
        await apiRequest(`/api/anggota/${editAnggotaId}`, {
          method: "PUT",
          body: payload,
        });
        showToast("success", "Data anggota berhasil diperbarui.");
      } else {
        await apiRequest("/api/anggota", {
          method: "POST",
          body: payload,
        });
        showToast("success", "Data anggota berhasil ditambahkan.");
      }
      resetAnggotaForm();
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menyimpan data anggota");
    } finally {
      setSaving(false);
    }
  };

  const startEditAnggota = (item: AnggotaItem) => {
    setEditAnggotaId(item.id);
    setAnggotaForm({
      nama: item.nama || "",
      nim: item.nim || "",
      jabatan: item.jabatan || "",
      divisi_id: item.divisi_id || "",
      foto_url: item.foto_url || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteAnggota = async (item: AnggotaItem) => {
    if (!window.confirm(`Hapus anggota "${item.nama}"?`)) return;
    setSaving(true);
    try {
      await apiRequest(`/api/anggota/${item.id}`, { method: "DELETE" });
      if (editAnggotaId === item.id) resetAnggotaForm();
      showToast("success", "Data anggota berhasil dihapus.");
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menghapus anggota");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     PROKER HANDLERS
  ========================================================= */

  const resetProkerForm = () => {
    setEditProkerId(null);
    setProkerForm({
      nama: "",
      kategori: "",
      status: "PERENCANAAN",
      deskripsi: "",
      foto_url: "",
    });
  };

  const handleSubmitProker = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        nama: prokerForm.nama,
        kategori: prokerForm.kategori,
        status: prokerForm.status,
        deskripsi: prokerForm.deskripsi || null,
        foto_url: prokerForm.foto_url || null,
      };

      if (editProkerId) {
        await apiRequest(`/api/proker/${editProkerId}`, {
          method: "PUT",
          body: payload,
        });
        showToast("success", "Program kerja berhasil diperbarui.");
      } else {
        await apiRequest("/api/proker", {
          method: "POST",
          body: payload,
        });
        showToast("success", "Program kerja berhasil ditambahkan.");
      }
      resetProkerForm();
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menyimpan program kerja");
    } finally {
      setSaving(false);
    }
  };

  const startEditProker = (item: ProkerItem) => {
    setEditProkerId(item.id);
    setProkerForm({
      nama: item.nama || "",
      kategori: item.kategori || "",
      status: item.status || "PERENCANAAN",
      deskripsi: item.deskripsi || "",
      foto_url: item.foto_url || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteProker = async (item: ProkerItem) => {
    if (!window.confirm(`Hapus program kerja "${item.nama}"?`)) return;
    setSaving(true);
    try {
      await apiRequest(`/api/proker/${item.id}`, { method: "DELETE" });
      if (editProkerId === item.id) resetProkerForm();
      showToast("success", "Program kerja berhasil dihapus.");
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menghapus program kerja");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     BERITA HANDLERS
  ========================================================= */

  const resetBeritaForm = () => {
    setEditBeritaId(null);
    setBeritaForm({
      judul: "",
      slug: "",
      tanggal: "",
      penulis: "Redaksi HMPS MPI",
      jabatan_penulis: "Biro Kominfo & Redaksi",
      waktu_baca: "3 menit baca",
      ringkasan: "",
      konten: "",
      foto_url: "",
      highlight: false,
    });
  };

  const handleSubmitBerita = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        judul: beritaForm.judul,
        slug: beritaForm.slug || undefined,
        tanggal: beritaForm.tanggal || null,
        penulis: beritaForm.penulis || "Redaksi HMPS MPI",
        jabatan_penulis:
          beritaForm.jabatan_penulis || "Biro Kominfo & Redaksi",
        waktu_baca: beritaForm.waktu_baca || "3 menit baca",
        ringkasan: beritaForm.ringkasan || null,
        konten: beritaForm.konten || null,
        foto_url: beritaForm.foto_url || null,
        highlight: beritaForm.highlight,
      };

      if (editBeritaId) {
        await apiRequest(`/api/berita/${editBeritaId}`, {
          method: "PUT",
          body: payload,
        });
        showToast("success", "Berita berhasil diperbarui.");
      } else {
        await apiRequest("/api/berita", {
          method: "POST",
          body: payload,
        });
        showToast("success", "Berita baru berhasil diterbitkan.");
      }
      resetBeritaForm();
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menyimpan berita");
    } finally {
      setSaving(false);
    }
  };

  const startEditBerita = (item: BeritaItem) => {
    setEditBeritaId(item.id);
    setBeritaForm({
      judul: item.judul || "",
      slug: item.slug || "",
      tanggal: item.tanggal || "",
      penulis: item.penulis || "Redaksi HMPS MPI",
      jabatan_penulis: item.jabatan_penulis || "Biro Kominfo & Redaksi",
      waktu_baca: item.waktu_baca || "3 menit baca",
      ringkasan: item.ringkasan || "",
      konten: item.konten || "",
      foto_url: item.foto_url || "",
      highlight: Boolean(item.highlight),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteBerita = async (item: BeritaItem) => {
    if (!window.confirm(`Hapus berita "${item.judul}"?`)) return;
    setSaving(true);
    try {
      await apiRequest(`/api/berita/${item.id}`, { method: "DELETE" });
      if (editBeritaId === item.id) resetBeritaForm();
      showToast("success", "Berita berhasil dihapus.");
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menghapus berita");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     GALERI HANDLERS
  ========================================================= */

  const resetGaleriForm = () => {
    setEditGaleriId(null);
    setGaleriForm({
      judul: "",
      kategori: "",
      foto_url: "",
    });
  };

  const handleSubmitGaleri = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        judul: galeriForm.judul,
        kategori: galeriForm.kategori,
        foto_url: galeriForm.foto_url,
      };

      if (editGaleriId) {
        await apiRequest(`/api/galeri/${editGaleriId}`, {
          method: "PUT",
          body: payload,
        });
        showToast("success", "Item galeri berhasil diperbarui.");
      } else {
        await apiRequest("/api/galeri", {
          method: "POST",
          body: payload,
        });
        showToast("success", "Foto galeri berhasil ditambahkan.");
      }
      resetGaleriForm();
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menyimpan galeri");
    } finally {
      setSaving(false);
    }
  };

  const startEditGaleri = (item: GaleriItem) => {
    setEditGaleriId(item.id);
    setGaleriForm({
      judul: item.judul || "",
      kategori: item.kategori || "",
      foto_url: item.foto_url || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteGaleri = async (item: GaleriItem) => {
    if (!window.confirm(`Hapus foto galeri "${item.judul}"?`)) return;
    setSaving(true);
    try {
      await apiRequest(`/api/galeri/${item.id}`, { method: "DELETE" });
      if (editGaleriId === item.id) resetGaleriForm();
      showToast("success", "Item galeri berhasil dihapus.");
      await loadAllData();
    } catch (err) {
      handleRequestError(err, "Gagal menghapus galeri");
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     TAMPILAN LOGIN
  ========================================================= */

  if (!authChecked) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-[#f8f4ed] pt-32 px-4 text-[#351313] flex items-center justify-center">
          <p className="text-sm font-semibold text-[#735f5f]">
            Memeriksa sesi admin...
          </p>
        </main>
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-[#f8f4ed] pt-24 sm:pt-32 pb-20 px-4 text-[#351313] flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: SMOOTH_EASE }}
            className="w-full max-w-md rounded-3xl border border-[#d8cbbd] bg-white p-6 sm:p-8 shadow-[0_20px_60px_rgba(73,36,20,0.08)]"
          >
            <div className="mb-6">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#8f2525]">
                HMPS MPI • ASTRA KARSA 2026
              </span>
              <h1 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-[#351313]">
                Panel Admin
              </h1>
              <p className="mt-2 text-xs leading-6 text-[#735f5f]">
                Masuk untuk mengelola struktur kepengurusan, anggota, program
                kerja, berita, dan galeri langsung ke PostgreSQL.
              </p>
            </div>

            <AnimatePresence>
              {loginError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
                >
                  {loginError}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-2">
                  Password Admin
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Masukkan password admin..."
                  className="w-full rounded-xl border border-[#d8cbbd] bg-[#fdfaf6] px-4 py-3 text-sm text-[#351313] outline-none transition focus:border-[#8f2525] focus:bg-white focus:ring-2 focus:ring-[#8f2525]/15"
                />
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                disabled={loginLoading}
                className="w-full rounded-xl bg-[#8f2525] py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#701b1b] disabled:opacity-60 cursor-pointer"
              >
                {loginLoading ? "Memverifikasi..." : "Masuk Panel Admin"}
              </motion.button>
            </form>
          </motion.div>
        </main>
      </>
    );
  }

  /* =========================================================
     DASHBOARD ADMIN UTAMA
  ========================================================= */

  const tabs: { key: AdminTab; label: string; count: number; href: string }[] =
    [
      {
        key: "struktur",
        label: "Struktur",
        count: strukturList.length,
        href: "/struktur",
      },
      {
        key: "anggota",
        label: "Anggota",
        count: anggotaList.length,
        href: "/anggota",
      },
      {
        key: "proker",
        label: "Proker",
        count: prokerList.length,
        href: "/proker",
      },
      {
        key: "berita",
        label: "Berita",
        count: beritaList.length,
        href: "/berita",
      },
      {
        key: "galeri",
        label: "Galeri",
        count: galeriList.length,
        href: "/galeri",
      },
    ];

  const activeTabInfo = tabs.find((t) => t.key === activeTab)!;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#f8f4ed] pt-24 sm:pt-28 pb-20 sm:pb-24 px-3.5 sm:px-8 text-[#351313]">
        <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
          {/* HEADER */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: SMOOTH_EASE }}
            className="flex flex-col gap-4 rounded-3xl border border-[#d8cbbd] bg-white p-5 sm:p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#8f2525]">
                Manajemen Konten • PostgreSQL
              </span>
              <h1 className="mt-1 text-xl sm:text-3xl font-black tracking-tight">
                Panel Admin HMPS MPI
              </h1>
              <p className="mt-1 text-xs text-[#735f5f]">
                Upload & edit data langsung ke database. Semua perubahan tampil
                otomatis di halaman publik.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <Link
                href={activeTabInfo.href}
                className="col-span-2 sm:col-span-1 text-center rounded-xl border border-[#d8cbbd] bg-[#fdfaf6] px-4 py-2.5 sm:py-2 text-xs font-bold text-[#351313] transition hover:border-[#8f2525] hover:text-[#8f2525]"
              >
                Lihat Halaman {activeTabInfo.label} ↗
              </Link>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={loadAllData}
                disabled={loadingData}
                className="rounded-xl border border-[#d8cbbd] bg-white px-4 py-2.5 sm:py-2 text-xs font-bold text-[#5b3b3b] transition hover:border-[#8f2525] hover:text-[#8f2525] disabled:opacity-60 cursor-pointer"
              >
                {loadingData ? "Memuat..." : "Muat Ulang"}
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                className="rounded-xl bg-[#351313] px-4 py-2.5 sm:py-2 text-xs font-bold text-white transition hover:bg-[#8f2525] cursor-pointer"
              >
                Keluar
              </motion.button>
            </div>
          </motion.div>

          {/* TOAST */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                key="admin-toast"
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                className={`flex items-center justify-between gap-4 rounded-2xl border px-4 sm:px-5 py-3.5 text-xs font-bold shadow-sm ${
                  feedback.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                <span>{feedback.text}</span>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="opacity-70 hover:opacity-100 cursor-pointer"
                >
                  ✕
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* TABS */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {tabs.map((tab) => {
              const active = tab.key === activeTab;
              return (
                <motion.button
                  key={tab.key}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setActiveTab(tab.key);
                    setFeedback(null);
                  }}
                  className={`relative flex shrink-0 items-center gap-2 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "text-white"
                      : "border border-[#d8cbbd] bg-white text-[#5b3b3b] hover:bg-[#f3ece3]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-active-tab"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      className="absolute inset-0 rounded-2xl bg-[#8f2525] shadow-md"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span
                    className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-black ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#f3ece3] text-[#8f2525]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: SMOOTH_EASE }}
            >

          {/* =====================================================
              TAB 1: STRUKTUR KEPENGURUSAN (+ KELOLA DIVISI)
          ====================================================== */}
          {activeTab === "struktur" && (
            <div className="space-y-6">
              {/* Form Struktur */}
              <form
                onSubmit={handleSubmitStruktur}
                className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm space-y-5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-black">
                      {editStrukturId
                        ? "Edit Pengurus Struktur"
                        : "Tambah Pengurus Struktur"}
                    </h2>
                    <p className="text-xs text-[#735f5f]">
                      Untuk BPH (Pembina, Ketua Umum, Sekretaris, Bendahara)
                      gunakan nama jabatan standar agar tampil di bagan atas.
                    </p>
                  </div>
                  {editStrukturId && (
                    <button
                      type="button"
                      onClick={resetStrukturForm}
                      className="rounded-xl border border-[#d8cbbd] px-3 py-1.5 text-xs font-bold text-[#6b5555] hover:border-[#8f2525]"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Nama Lengkap <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={strukturForm.nama}
                      onChange={(e) =>
                        setStrukturForm((f) => ({ ...f, nama: e.target.value }))
                      }
                      placeholder="Contoh: Muhammad Ghofur Triwijaya"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Jabatan <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      list="jabatan-suggestions"
                      value={strukturForm.jabatan}
                      onChange={(e) =>
                        setStrukturForm((f) => ({
                          ...f,
                          jabatan: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Ketua Umum / Koordinator Divisi"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                    <datalist id="jabatan-suggestions">
                      {JABATAN_SUGGESTIONS.map((j) => (
                        <option key={j} value={j} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Divisi
                    </label>
                    <select
                      value={strukturForm.divisi_id}
                      onChange={(e) =>
                        setStrukturForm((f) => ({
                          ...f,
                          divisi_id: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    >
                      <option value="">-- Tanpa Divisi / Umum --</option>
                      {divisiList.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nama}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Urutan Level (opsional)
                    </label>
                    <input
                      type="number"
                      value={strukturForm.level_order}
                      onChange={(e) =>
                        setStrukturForm((f) => ({
                          ...f,
                          level_order: e.target.value,
                        }))
                      }
                      placeholder="1 = paling atas, 2, 3, ..."
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>
                </div>

                <ImageUploader
                  label="Foto Pengurus"
                  value={strukturForm.foto_url}
                  onChange={(url) =>
                    setStrukturForm((f) => ({ ...f, foto_url: url }))
                  }
                  onUnauthorized={handleUnauthorized}
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#8f2525] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#701b1b] disabled:opacity-60"
                  >
                    {saving
                      ? "Menyimpan..."
                      : editStrukturId
                      ? "Simpan Perubahan Struktur"
                      : "Tambah ke Struktur"}
                  </button>
                </div>
              </form>

              {/* Kelola Divisi Singkat */}
              <div className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black">Daftar Divisi</h3>
                    <p className="text-xs text-[#735f5f]">
                      Dipakai oleh data Struktur dan Anggota.
                    </p>
                  </div>
                  <form onSubmit={handleAddDivisi} className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      value={newDivisiNama}
                      onChange={(e) => setNewDivisiNama(e.target.value)}
                      placeholder="Nama divisi baru..."
                      className="w-full sm:w-auto rounded-xl border border-[#d8cbbd] bg-[#fdfaf6] px-3 py-2 text-xs outline-none focus:border-[#8f2525]"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-xl bg-[#351313] px-4 py-2 text-xs font-bold text-white hover:bg-[#8f2525] disabled:opacity-60 cursor-pointer"
                    >
                      + Divisi
                    </button>
                  </form>
                </div>

                <div className="flex flex-wrap gap-2">
                  {divisiList.map((div) => (
                    <span
                      key={div.id}
                      className="inline-flex items-center gap-2 rounded-full border border-[#d8cbbd] bg-[#fdfaf6] px-3.5 py-1.5 text-xs font-bold text-[#351313]"
                    >
                      {div.nama}
                      <button
                        type="button"
                        onClick={() => handleDeleteDivisi(div)}
                        title={`Hapus divisi ${div.nama}`}
                        className="text-[#9a8686] hover:text-red-600"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Daftar Struktur */}
              <div className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm">
                <h3 className="text-base font-black mb-4">
                  Daftar Struktur Kepengurusan ({strukturList.length})
                </h3>

                {strukturList.length === 0 ? (
                  <p className="text-xs text-[#735f5f] py-6 text-center">
                    Belum ada data struktur di database.
                  </p>
                ) : (
                  <div className="divide-y divide-[#eee4da]">
                    {strukturList.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#e7ddd3] bg-[#f3ece3] flex items-center justify-center text-xs font-black text-[#8f2525]">
                            {item.foto_url ? (
                              <img
                                src={photoUrl(item.foto_url)}
                                alt={item.nama}
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              item.nama.slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#351313]">
                              {item.nama}
                            </p>
                            <p className="text-xs text-[#735f5f]">
                              {item.jabatan}
                              {item.divisi_id && divisiById.get(item.divisi_id)
                                ? ` • ${divisiById.get(item.divisi_id)}`
                                : ""}
                              {item.level_order !== null &&
                              item.level_order !== undefined
                                ? ` • Level ${item.level_order}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditStruktur(item)}
                            className="rounded-xl border border-[#d8cbbd] px-3.5 py-1.5 text-xs font-bold text-[#351313] hover:border-[#8f2525] hover:text-[#8f2525]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStruktur(item)}
                            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-600 hover:text-white"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =====================================================
              TAB 2: ANGGOTA
          ====================================================== */}
          {activeTab === "anggota" && (
            <div className="space-y-6">
              <form
                onSubmit={handleSubmitAnggota}
                className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black">
                    {editAnggotaId ? "Edit Data Anggota" : "Tambah Anggota Baru"}
                  </h2>
                  {editAnggotaId && (
                    <button
                      type="button"
                      onClick={resetAnggotaForm}
                      className="rounded-xl border border-[#d8cbbd] px-3 py-1.5 text-xs font-bold text-[#6b5555]"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Nama Lengkap <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={anggotaForm.nama}
                      onChange={(e) =>
                        setAnggotaForm((f) => ({ ...f, nama: e.target.value }))
                      }
                      placeholder="Nama lengkap anggota"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      NIM (opsional)
                    </label>
                    <input
                      type="text"
                      value={anggotaForm.nim}
                      onChange={(e) =>
                        setAnggotaForm((f) => ({ ...f, nim: e.target.value }))
                      }
                      placeholder="Nomor Induk Mahasiswa"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Jabatan
                    </label>
                    <input
                      type="text"
                      value={anggotaForm.jabatan}
                      onChange={(e) =>
                        setAnggotaForm((f) => ({
                          ...f,
                          jabatan: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Anggota / Koordinator"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Divisi
                    </label>
                    <select
                      value={anggotaForm.divisi_id}
                      onChange={(e) =>
                        setAnggotaForm((f) => ({
                          ...f,
                          divisi_id: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    >
                      <option value="">-- Pilih Divisi --</option>
                      {divisiList.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <ImageUploader
                  label="Foto Anggota"
                  value={anggotaForm.foto_url}
                  onChange={(url) =>
                    setAnggotaForm((f) => ({ ...f, foto_url: url }))
                  }
                  onUnauthorized={handleUnauthorized}
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#8f2525] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#701b1b] disabled:opacity-60"
                  >
                    {saving
                      ? "Menyimpan..."
                      : editAnggotaId
                      ? "Simpan Perubahan Anggota"
                      : "Tambah Anggota"}
                  </button>
                </div>
              </form>

              <div className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm">
                <h3 className="text-base font-black mb-4">
                  Daftar Anggota ({anggotaList.length})
                </h3>
                {anggotaList.length === 0 ? (
                  <p className="text-xs text-[#735f5f] py-6 text-center">
                    Belum ada data anggota di database.
                  </p>
                ) : (
                  <div className="divide-y divide-[#eee4da]">
                    {anggotaList.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#e7ddd3] bg-[#f3ece3]">
                            <img
                              src={photoUrl(
                                item.foto_url,
                                "/assets/logo-hmps.png"
                              )}
                              alt={item.nama}
                              className="h-full w-full object-cover object-top"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#351313]">
                              {item.nama}
                            </p>
                            <p className="text-xs text-[#735f5f]">
                              {item.jabatan || "Anggota"}
                              {item.divisi_id && divisiById.get(item.divisi_id)
                                ? ` • ${divisiById.get(item.divisi_id)}`
                                : ""}
                              {item.nim ? ` • NIM ${item.nim}` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditAnggota(item)}
                            className="rounded-xl border border-[#d8cbbd] px-3.5 py-1.5 text-xs font-bold text-[#351313] hover:border-[#8f2525] hover:text-[#8f2525]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAnggota(item)}
                            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-600 hover:text-white"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =====================================================
              TAB 3: PROGRAM KERJA (PROKER)
          ====================================================== */}
          {activeTab === "proker" && (
            <div className="space-y-6">
              <form
                onSubmit={handleSubmitProker}
                className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black">
                    {editProkerId
                      ? "Edit Program Kerja"
                      : "Tambah Program Kerja"}
                  </h2>
                  {editProkerId && (
                    <button
                      type="button"
                      onClick={resetProkerForm}
                      className="rounded-xl border border-[#d8cbbd] px-3 py-1.5 text-xs font-bold text-[#6b5555]"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Nama Proker <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={prokerForm.nama}
                      onChange={(e) =>
                        setProkerForm((f) => ({ ...f, nama: e.target.value }))
                      }
                      placeholder="Contoh: ADHIKARYA CAMP"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Kategori <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={prokerForm.kategori}
                      onChange={(e) =>
                        setProkerForm((f) => ({
                          ...f,
                          kategori: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Kaderisasi / Proker Divisi"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Status
                    </label>
                    <select
                      value={prokerForm.status}
                      onChange={(e) =>
                        setProkerForm((f) => ({ ...f, status: e.target.value }))
                      }
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    >
                      {PROKER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                    Deskripsi
                  </label>
                  <textarea
                    rows={3}
                    value={prokerForm.deskripsi}
                    onChange={(e) =>
                      setProkerForm((f) => ({
                        ...f,
                        deskripsi: e.target.value,
                      }))
                    }
                    placeholder="Deskripsi singkat program kerja..."
                    className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                  />
                </div>

                <ImageUploader
                  label="Foto Banner Proker"
                  value={prokerForm.foto_url}
                  onChange={(url) =>
                    setProkerForm((f) => ({ ...f, foto_url: url }))
                  }
                  placeholder="Upload foto atau isi path (mis. /assets/proker-1.jpg)"
                  onUnauthorized={handleUnauthorized}
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#8f2525] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#701b1b] disabled:opacity-60"
                  >
                    {saving
                      ? "Menyimpan..."
                      : editProkerId
                      ? "Simpan Perubahan Proker"
                      : "Tambah Program Kerja"}
                  </button>
                </div>
              </form>

              <div className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm">
                <h3 className="text-base font-black mb-4">
                  Daftar Program Kerja ({prokerList.length})
                </h3>
                {prokerList.length === 0 ? (
                  <p className="text-xs text-[#735f5f] py-6 text-center">
                    Belum ada data program kerja di database.
                  </p>
                ) : (
                  <div className="divide-y divide-[#eee4da]">
                    {prokerList.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#e7ddd3] bg-[#f3ece3]">
                            <img
                              src={photoUrl(
                                item.foto_url,
                                "/assets/proker-1.jpg"
                              )}
                              alt={item.nama}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#351313]">
                              {item.nama}
                            </p>
                            <p className="text-xs text-[#735f5f]">
                              {item.kategori} •{" "}
                              <span className="font-bold text-[#8f2525]">
                                {item.status}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditProker(item)}
                            className="rounded-xl border border-[#d8cbbd] px-3.5 py-1.5 text-xs font-bold text-[#351313] hover:border-[#8f2525] hover:text-[#8f2525]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProker(item)}
                            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-600 hover:text-white"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =====================================================
              TAB 4: BERITA
          ====================================================== */}
          {activeTab === "berita" && (
            <div className="space-y-6">
              <form
                onSubmit={handleSubmitBerita}
                className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black">
                    {editBeritaId ? "Edit Berita" : "Tulis / Upload Berita Baru"}
                  </h2>
                  {editBeritaId && (
                    <button
                      type="button"
                      onClick={resetBeritaForm}
                      className="rounded-xl border border-[#d8cbbd] px-3 py-1.5 text-xs font-bold text-[#6b5555]"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Judul Berita <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={beritaForm.judul}
                      onChange={(e) =>
                        setBeritaForm((f) => ({ ...f, judul: e.target.value }))
                      }
                      placeholder="Judul artikel / rilis kegiatan"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Slug URL (opsional, otomatis dari judul)
                    </label>
                    <input
                      type="text"
                      value={beritaForm.slug}
                      onChange={(e) =>
                        setBeritaForm((f) => ({ ...f, slug: e.target.value }))
                      }
                      placeholder="contoh-rilis-kegiatan"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Tanggal (YYYY-MM-DD)
                    </label>
                    <input
                      type="date"
                      value={beritaForm.tanggal}
                      onChange={(e) =>
                        setBeritaForm((f) => ({
                          ...f,
                          tanggal: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Penulis
                    </label>
                    <input
                      type="text"
                      value={beritaForm.penulis}
                      onChange={(e) =>
                        setBeritaForm((f) => ({
                          ...f,
                          penulis: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Jabatan Penulis
                    </label>
                    <input
                      type="text"
                      value={beritaForm.jabatan_penulis}
                      onChange={(e) =>
                        setBeritaForm((f) => ({
                          ...f,
                          jabatan_penulis: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Estimasi Waktu Baca
                    </label>
                    <input
                      type="text"
                      value={beritaForm.waktu_baca}
                      onChange={(e) =>
                        setBeritaForm((f) => ({
                          ...f,
                          waktu_baca: e.target.value,
                        }))
                      }
                      placeholder="3 menit baca"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div className="flex items-center pt-5">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#351313]">
                      <input
                        type="checkbox"
                        checked={beritaForm.highlight}
                        onChange={(e) =>
                          setBeritaForm((f) => ({
                            ...f,
                            highlight: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#8f2525]"
                      />
                      Jadikan Sorotan Utama (★ Highlight)
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                    Ringkasan Singkat
                  </label>
                  <textarea
                    rows={2}
                    value={beritaForm.ringkasan}
                    onChange={(e) =>
                      setBeritaForm((f) => ({
                        ...f,
                        ringkasan: e.target.value,
                      }))
                    }
                    placeholder="Ringkasan yang tampil di kartu berita..."
                    className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                    Isi Konten Lengkap (pisahkan paragraf dengan Enter)
                  </label>
                  <textarea
                    rows={6}
                    value={beritaForm.konten}
                    onChange={(e) =>
                      setBeritaForm((f) => ({ ...f, konten: e.target.value }))
                    }
                    placeholder="Tulis paragraf isi berita di sini..."
                    className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                  />
                </div>

                <ImageUploader
                  label="Foto Sampul Berita"
                  value={beritaForm.foto_url}
                  onChange={(url) =>
                    setBeritaForm((f) => ({ ...f, foto_url: url }))
                  }
                  placeholder="Upload foto atau isi path (mis. /assets/fotbar-hmps.jpg)"
                  onUnauthorized={handleUnauthorized}
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#8f2525] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#701b1b] disabled:opacity-60"
                  >
                    {saving
                      ? "Menyimpan..."
                      : editBeritaId
                      ? "Simpan Perubahan Berita"
                      : "Terbitkan Berita"}
                  </button>
                </div>
              </form>

              <div className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm">
                <h3 className="text-base font-black mb-4">
                  Daftar Berita ({beritaList.length})
                </h3>
                {beritaList.length === 0 ? (
                  <p className="text-xs text-[#735f5f] py-6 text-center">
                    Belum ada berita di database.
                  </p>
                ) : (
                  <div className="divide-y divide-[#eee4da]">
                    {beritaList.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#e7ddd3] bg-[#f3ece3]">
                            <img
                              src={photoUrl(
                                item.foto_url,
                                "/assets/fotbar-hmps.jpg"
                              )}
                              alt={item.judul}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#351313]">
                              {item.highlight ? "★ " : ""}
                              {item.judul}
                            </p>
                            <p className="text-xs text-[#735f5f]">
                              {item.penulis || "Redaksi HMPS MPI"}
                              {item.tanggal ? ` • ${item.tanggal}` : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditBerita(item)}
                            className="rounded-xl border border-[#d8cbbd] px-3.5 py-1.5 text-xs font-bold text-[#351313] hover:border-[#8f2525] hover:text-[#8f2525]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBerita(item)}
                            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-600 hover:text-white"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =====================================================
              TAB 5: GALERI
          ====================================================== */}
          {activeTab === "galeri" && (
            <div className="space-y-6">
              <form
                onSubmit={handleSubmitGaleri}
                className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black">
                    {editGaleriId ? "Edit Foto Galeri" : "Upload Foto Galeri"}
                  </h2>
                  {editGaleriId && (
                    <button
                      type="button"
                      onClick={resetGaleriForm}
                      className="rounded-xl border border-[#d8cbbd] px-3 py-1.5 text-xs font-bold text-[#6b5555]"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Judul Foto <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={galeriForm.judul}
                      onChange={(e) =>
                        setGaleriForm((f) => ({ ...f, judul: e.target.value }))
                      }
                      placeholder="Contoh: Fotbar Akbar Kabinet Astra Karsa"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b] mb-1.5">
                      Kategori <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={galeriForm.kategori}
                      onChange={(e) =>
                        setGaleriForm((f) => ({
                          ...f,
                          kategori: e.target.value,
                        }))
                      }
                      placeholder="Contoh: Program Kerja / Dokumentasi"
                      className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8f2525]"
                    />
                  </div>
                </div>

                <ImageUploader
                  label="Foto Galeri"
                  required
                  value={galeriForm.foto_url}
                  onChange={(url) =>
                    setGaleriForm((f) => ({ ...f, foto_url: url }))
                  }
                  placeholder="Upload foto atau isi path (mis. /assets/fotbar-hmps.jpg)"
                  onUnauthorized={handleUnauthorized}
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#8f2525] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#701b1b] disabled:opacity-60"
                  >
                    {saving
                      ? "Menyimpan..."
                      : editGaleriId
                      ? "Simpan Perubahan Galeri"
                      : "Tambahkan ke Galeri"}
                  </button>
                </div>
              </form>

              <div className="rounded-3xl border border-[#d8cbbd] bg-white p-6 shadow-sm">
                <h3 className="text-base font-black mb-4">
                  Daftar Galeri ({galeriList.length})
                </h3>
                {galeriList.length === 0 ? (
                  <p className="text-xs text-[#735f5f] py-6 text-center">
                    Belum ada foto galeri di database.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {galeriList.map((item) => (
                      <div
                        key={item.id}
                        className="overflow-hidden rounded-2xl border border-[#e7ddd3] bg-[#fdfaf6] flex flex-col justify-between"
                      >
                        <div className="h-44 w-full overflow-hidden bg-[#f3ece3]">
                          <img
                            src={photoUrl(
                              item.foto_url,
                              "/assets/fotbar-hmps.jpg"
                            )}
                            alt={item.judul}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-4 space-y-3">
                          <div>
                            <span className="inline-block rounded-full bg-[#8f2525]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#8f2525]">
                              {item.kategori}
                            </span>
                            <p className="mt-1 text-sm font-bold text-[#351313] line-clamp-2">
                              {item.judul}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditGaleri(item)}
                              className="flex-1 rounded-xl border border-[#d8cbbd] bg-white py-1.5 text-xs font-bold text-[#351313] hover:border-[#8f2525] hover:text-[#8f2525]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteGaleri(item)}
                              className="flex-1 rounded-xl border border-red-200 bg-red-50 py-1.5 text-xs font-bold text-red-700 hover:bg-red-600 hover:text-white"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}
