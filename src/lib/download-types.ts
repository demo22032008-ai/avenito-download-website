/**
 * Client-safe types and strict runtime validators for the public Avenito download portal.
 * Supports both:
 *   1. ECDSA P-256 signed Vercel Blob manifests (source: "vercel-blob")
 *   2. Public GitHub Releases APK assets (source: "github-releases")
 * ZERO imports of server-only modules, Vercel Blob tokens, or private signing keys.
 */

export interface PublicReleaseManifest {
  schemaVersion: 1;
  packageName: string;
  channel: string;
  latestVersionCode: number;
  latestVersionName: string;
  minSupportedVersionCode: number;
  mandatory: boolean;
  releaseDate: string;
  changelog: string[];
  apkUrl: string;
  apkPathname: string;
  apkSizeBytes: number;
  apkSha256: string;
}

export interface PublicSignedManifestEnvelope {
  source: "vercel-blob" | "github-releases";
  algorithm: string;
  manifestJson: string;
  signature: string;
  manifestSha256: string;
  manifest: PublicReleaseManifest;
  publishedAt: string;
  tagName?: string;
  releaseUrl?: string;
  downloadCount?: number;
}

export interface StoredApkRelease {
  pathname: string;
  url: string;
  sizeBytes: number;
  uploadedAt: string;
  versionName?: string;
  versionCode?: number | null;
  changelog?: string[];
  releaseDate?: string;
  tagName?: string;
  releaseUrl?: string;
  sha256?: string | null;
  downloadCount?: number;
  source?: "github" | "blob";
}

export interface ParsedApkRelease extends StoredApkRelease {
  versionName: string;
  versionCode: number | null;
  isLatest: boolean;
}

export type ManifestLoadState =
  | { status: "loading" }
  | { status: "ready"; envelope: PublicSignedManifestEnvelope; refreshedAt: string }
  | { status: "unavailable"; code: string; message: string }
  | { status: "error"; code: string; message: string };

export type ReleasesLoadState =
  | { status: "loading" }
  | { status: "ready"; releases: StoredApkRelease[] }
  | { status: "unavailable"; message: string }
  | { status: "error"; message: string };

/**
 * Validates that a download URL strictly uses HTTPS and points to either:
 *   - Vercel Blob storage (*.blob.vercel-storage.com), OR
 *   - GitHub Releases (https://github.com/<owner>/<repo>/releases/download/...*.apk)
 */
export function isTrustedApkUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    if (parsed.hostname.endsWith(".blob.vercel-storage.com")) return true;
    if (
      parsed.hostname === "github.com" &&
      parsed.pathname.includes("/releases/download/") &&
      parsed.pathname.toLowerCase().endsWith(".apk")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function isGitHubReleaseUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" && parsed.hostname === "github.com";
  } catch {
    return false;
  }
}

export function isValidSha256Hex(value: unknown): value is string {
  return typeof value === "string" && /^[a-fA-F0-9]{64}$/.test(value);
}

/**
 * Strictly validates the payload returned by GET /api/updates/manifest before
 * any field or download URL is rendered or trusted in the UI.
 */
export function validateManifestEnvelope(
  data: unknown
): { ok: true; envelope: PublicSignedManifestEnvelope } | { ok: false; error: string } {
  if (!data || typeof data !== "object") {
    return { ok: false, error: "Malformed release manifest response." };
  }

  const obj = data as Record<string, unknown>;
  const manifest = obj.manifest as Record<string, unknown> | undefined;

  if (!manifest || typeof manifest !== "object") {
    return { ok: false, error: "Release manifest payload is missing." };
  }

  const isGitHub = obj.source === "github-releases";
  const algorithm = typeof obj.algorithm === "string" ? obj.algorithm : "";

  if (!isGitHub && (!algorithm || typeof obj.signature !== "string" || !obj.signature)) {
    return { ok: false, error: "Release manifest signature metadata is missing." };
  }

  if (typeof manifest.latestVersionName !== "string" || !manifest.latestVersionName.trim()) {
    return { ok: false, error: "Release version name is missing." };
  }

  if (
    typeof manifest.latestVersionCode !== "number" ||
    !Number.isInteger(manifest.latestVersionCode) ||
    manifest.latestVersionCode <= 0
  ) {
    return { ok: false, error: "Release version code is invalid." };
  }

  if (typeof manifest.apkUrl !== "string" || !isTrustedApkUrl(manifest.apkUrl)) {
    return { ok: false, error: "Release APK URL failed HTTPS/storage verification." };
  }

  if (typeof manifest.apkSizeBytes !== "number" || manifest.apkSizeBytes <= 0) {
    return { ok: false, error: "Release APK size metadata is invalid." };
  }

  const shaRaw = typeof manifest.apkSha256 === "string" ? manifest.apkSha256.toLowerCase() : "";
  if (!isGitHub && !isValidSha256Hex(shaRaw)) {
    return { ok: false, error: "Release SHA-256 checksum is malformed." };
  }

  if (typeof manifest.packageName !== "string" || !manifest.packageName.trim()) {
    return { ok: false, error: "Release package name is missing." };
  }

  const normalizedChangelog = Array.isArray(manifest.changelog)
    ? manifest.changelog.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];

  return {
    ok: true,
    envelope: {
      source: isGitHub ? "github-releases" : "vercel-blob",
      algorithm: algorithm || (isGitHub ? "GitHub-Release" : "SHA256withECDSA"),
      manifestJson: typeof obj.manifestJson === "string" ? obj.manifestJson : "",
      signature: typeof obj.signature === "string" ? obj.signature : "",
      manifestSha256: typeof obj.manifestSha256 === "string" ? obj.manifestSha256 : "",
      publishedAt: typeof obj.publishedAt === "string" ? obj.publishedAt : String(manifest.releaseDate ?? ""),
      tagName: typeof obj.tagName === "string" ? obj.tagName : undefined,
      releaseUrl: typeof obj.releaseUrl === "string" ? obj.releaseUrl : undefined,
      downloadCount: typeof obj.downloadCount === "number" ? obj.downloadCount : undefined,
      manifest: {
        schemaVersion: 1,
        packageName: manifest.packageName,
        channel: typeof manifest.channel === "string" ? manifest.channel : "stable",
        latestVersionCode: manifest.latestVersionCode,
        latestVersionName: manifest.latestVersionName,
        minSupportedVersionCode:
          typeof manifest.minSupportedVersionCode === "number" ? manifest.minSupportedVersionCode : 1,
        mandatory: Boolean(manifest.mandatory),
        releaseDate: typeof manifest.releaseDate === "string" ? manifest.releaseDate : "",
        changelog: normalizedChangelog,
        apkUrl: manifest.apkUrl,
        apkPathname: typeof manifest.apkPathname === "string" ? manifest.apkPathname : "",
        apkSizeBytes: manifest.apkSizeBytes,
        apkSha256: isValidSha256Hex(shaRaw) ? shaRaw : "",
      },
    },
  };
}

/**
 * Validates and filters the response returned by GET /api/updates/releases.
 * Keeps only HTTPS Vercel Blob or GitHub Releases APK entries.
 */
export function validateStoredReleases(data: unknown): StoredApkRelease[] {
  if (!data || typeof data !== "object") return [];
  const rawList = (data as { releases?: unknown }).releases;
  if (!Array.isArray(rawList)) return [];

  return rawList.filter((item): item is StoredApkRelease => {
    if (!item || typeof item !== "object") return false;
    const r = item as Record<string, unknown>;
    return (
      typeof r.pathname === "string" &&
      r.pathname.toLowerCase().endsWith(".apk") &&
      typeof r.url === "string" &&
      isTrustedApkUrl(r.url) &&
      typeof r.sizeBytes === "number" &&
      r.sizeBytes > 0 &&
      typeof r.uploadedAt === "string"
    );
  });
}

/**
 * Extracts versionName and versionCode from either explicit fields or filenames formatted as:
 *   avenito-v<versionName>-vc<versionCode>.apk
 */
export function parseApkFilename(
  release: StoredApkRelease,
  latestPathname?: string,
  latestVersionCode?: number
): ParsedApkRelease {
  const filename = release.pathname.split("/").pop() || release.pathname;
  const match = filename.match(/^avenito-v([a-zA-Z0-9._-]+)-vc(\d+)\.apk$/i);

  const versionName = release.versionName || match?.[1] || filename.replace(/\.apk$/i, "");
  const versionCode =
    typeof release.versionCode === "number"
      ? release.versionCode
      : match?.[2]
      ? Number.parseInt(match[2], 10)
      : null;

  const isLatest =
    Boolean(latestPathname && release.pathname === latestPathname) ||
    Boolean(latestVersionCode && versionCode !== null && versionCode === latestVersionCode);

  return {
    ...release,
    versionName,
    versionCode,
    isLatest,
  };
}

export function formatApkSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "Unknown";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

export function formatReleaseDate(isoDate: string): string {
  if (!isoDate) return "Unknown";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

export function truncateChecksum(hex: string, head = 12, tail = 10): string {
  if (!hex || hex.length <= head + tail + 3) return hex;
  return `${hex.slice(0, head)}...${hex.slice(-tail)}`;
}
