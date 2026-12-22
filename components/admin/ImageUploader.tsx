"use client";

import { useRef, useState } from "react";
import { ApiError, uploadImage } from "@/lib/api";
import { photoUrl } from "@/lib/assets";

interface ImageUploaderProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  onUnauthorized?: () => void;
}

export default function ImageUploader({
  label = "Foto / Gambar",
  value,
  onChange,
  required = false,
  placeholder = "Upload foto atau isi URL / nama file (mis. tes.JPG)",
  onUnauthorized,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = value.trim() ? photoUrl(value) : "";

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const uploaded = await uploadImage(file);
      onChange(uploaded.url);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401 && onUnauthorized) {
        onUnauthorized();
      }
      setError(err instanceof Error ? err.message : "Gagal mengupload gambar");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-[#5b3b3b]">
        {label} {required && <span className="text-red-600">*</span>}
      </label>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#d8cbbd] bg-[#f3ece3] flex items-center justify-center">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-[10px] font-bold text-[#9a8686] text-center px-1">
              Belum ada foto
            </span>
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8f2525] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#701b1b] disabled:opacity-60"
            >
              {uploading ? "Mengupload..." : "Upload Gambar (Maks 5MB)"}
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="rounded-xl border border-[#d8cbbd] bg-white px-3 py-2 text-xs font-semibold text-[#6b5555] transition hover:border-red-400 hover:text-red-600"
              >
                Hapus Foto
              </button>
            )}
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required={required}
            placeholder={placeholder}
            className="w-full rounded-xl border border-[#d8cbbd] bg-white px-3.5 py-2 text-xs text-[#351313] outline-none transition focus:border-[#8f2525] focus:ring-2 focus:ring-[#8f2525]/15"
          />

          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
