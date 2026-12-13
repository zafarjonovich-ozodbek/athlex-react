import { serverApi } from "../config";

/** Converts the backend's disk path (or a relative upload path) to its public URL. */
export function getMemberImageUrl(imagePath?: string | null): string | undefined {
  if (!imagePath) return undefined;
  if (/^(https?:|data:|blob:)/i.test(imagePath)) return imagePath;

  const normalizedPath = imagePath.replace(/\\/g, "/");
  const uploadsIndex = normalizedPath.lastIndexOf("/uploads/");
  const publicPath =
    uploadsIndex >= 0
      ? normalizedPath.slice(uploadsIndex)
      : normalizedPath.startsWith("uploads/")
        ? `/${normalizedPath}`
        : normalizedPath.startsWith("/")
          ? normalizedPath
          : `/uploads/members/${normalizedPath}`;

  return `${serverApi.replace(/\/+$/, "")}${publicPath}`;
}
