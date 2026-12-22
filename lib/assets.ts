import { API_URL } from "./api";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function assetPath(path: string): string {
  if (!path) return "";
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("data:")) {
    return path;
  }
  if (path.startsWith("/api/")) {
    return `${API_URL}${path}`;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (
    BASE_PATH &&
    (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`))
  ) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}

export function photoUrl(raw?: string | null, fallback = ""): string {
  const clean = raw?.trim();
  if (!clean) {
    return fallback ? assetPath(fallback) : "";
  }
  if (/^(https?:)?\/\//i.test(clean) || clean.startsWith("data:")) {
    return clean;
  }
  if (clean.startsWith("/api/")) {
    return `${API_URL}${clean}`;
  }
  if (clean.startsWith("/")) {
    return assetPath(clean);
  }
  return assetPath(`/img_pengurus/${clean}`);
}
