import productThumbnails from "./productThumbnails.json";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { _SUPABASE_URL, PROXIED_SUPABASE_URL } from "@/integrations/supabase/client";

const CATALOG_STORAGE_HOST = "jfqjeqgwbpnnzdgcpbzw.supabase.co";
const CATALOG_STORAGE_PATH = "/storage/v1/object/public/product-images/";
const CATALOG_PROXY_PATH = "/supabase-api/storage/v1/object/public/product-images/";

function isDirectCatalogObject(pathname: string, prefix: string): boolean {
  if (!pathname.startsWith(prefix)) return false;
  const objectKey = pathname.slice(prefix.length);
  try {
    let decodedKey = objectKey;
    for (let i = 0; i < 3; i += 1) {
      const nextKey = decodeURIComponent(decodedKey);
      if (nextKey === decodedKey) break;
      decodedKey = nextKey;
    }
    return objectKey.length > 0 && !decodedKey.includes("/");
  } catch {
    return false;
  }
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Transform image URL to use proxy if needed to bypass ISP blocks
export function getProxiedImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;

  let finalUrl = url;

  // If it's a bare filename (doesn't start with http/https or /), prepend the Supabase storage path
  if (!url.startsWith('http') && !url.startsWith('/') && !url.includes('.supabase.co')) {
    finalUrl = `${_SUPABASE_URL}/storage/v1/object/public/product-images/${url}`;
  }

  // Forcefully rewrite any supabase.co URL to our proxy path to ensure it always works on Vercel
  // even if the environment variables are not loaded in the exact order
  if (finalUrl.includes('.supabase.co')) {
    try {
      const urlObj = new URL(finalUrl);
      if (urlObj.hostname.endsWith('.supabase.co')) {
        return `${window.location.origin}/supabase-api${urlObj.pathname}${urlObj.search}`;
      }
    } catch (e) {
      // Fallback for invalid URLs
      return finalUrl;
    }
  }

  return finalUrl;
}


/** Small catalog images; full-size originals remain available on detail pages. */
export function getCatalogImageUrl(url: string): string {
  const manifest = productThumbnails as Record<string, string>;
  const isBareFilename = !url.includes("/") && !url.startsWith("http");
  let pathname = url.split("?")[0].split("#")[0];
  let trustedStoragePath = isBareFilename;
  if (!isBareFilename) {
    try {
      const parsed = new URL(url, typeof window !== "undefined" ? window.location.origin : "https://examessentials.in");
      const isExactStorageUrl = parsed.hostname === CATALOG_STORAGE_HOST && isDirectCatalogObject(parsed.pathname, CATALOG_STORAGE_PATH);
      const isVerifiedProxyUrl = parsed.hostname === "examessentials.in" && isDirectCatalogObject(parsed.pathname, CATALOG_PROXY_PATH);
      trustedStoragePath = isExactStorageUrl || isVerifiedProxyUrl;
      pathname = parsed.pathname;
    } catch {
      trustedStoragePath = false;
    }
  }
  const rawKey = pathname.split("/").pop() || url;
  let key = rawKey;
  try {
    key = decodeURIComponent(rawKey);
  } catch {
    // Keep the original basename when a provider URL contains malformed escaping.
  }
  const thumbnail = trustedStoragePath ? (manifest[url] || manifest[rawKey] || manifest[key]) : undefined;
  if (thumbnail) return thumbnail;
  // Do not rewrite an untrusted Supabase tenant/path through our proxy; preserve its identity.
  if (!trustedStoragePath && url.includes(".supabase.co")) return url;
  return getProxiedImageUrl(url) || "";
}
