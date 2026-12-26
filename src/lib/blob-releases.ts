import "server-only";
import { list } from "@vercel/blob";

export const RELEASES_PREFIX = "releases/";
export const MANIFEST_BLOB_PATH = "releases/manifest.json";
export const MANIFEST_SIG_BLOB_PATH = "releases/manifest.sig";

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function isAllowedApkPathname(pathname: string): boolean {
  return /^releases\/avenito-v[a-zA-Z0-9._-]+-vc\d+\.apk$/.test(pathname);
}

export function isTrustedBlobUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    return parsed.hostname.endsWith(".blob.vercel-storage.com");
  } catch {
    return false;
  }
}

export interface StoredApkReleaseRecord {
  pathname: string;
  url: string;
  sizeBytes: number;
  uploadedAt: string;
  versionName?: string;
  versionCode?: number;
  changelog?: string[];
  releaseDate?: string;
}

export type ManifestFetchResult =
  | { ok: true; rawJson: string }
  | { ok: false; status: number; code: string; error: string };

function cacheBust(url: string): string {
  return `${url}${url.includes("?") ? "&" : "?"}t=${Date.now()}`;
}

/**
 * Reads the exact canonical signed manifest JSON directly from Vercel Blob (`releases/manifest.json`).
 * Preserves the exact raw bytes so Android ECDSA P-256 verification over `manifestJson` succeeds.
 * Optionally cross-checks the detached `releases/manifest.sig` blob when present.
 */
export async function fetchLatestManifestRaw(): Promise<ManifestFetchResult> {
  if (!isBlobConfigured()) {
    return {
      ok: false,
      status: 503,
      code: "BLOB_UNCONFIGURED",
      error: "BLOB_READ_WRITE_TOKEN is not configured on this server.",
    };
  }

  const { blobs } = await list({ prefix: RELEASES_PREFIX, limit: 50 });
  const manifestBlob = blobs.find((b) => b.pathname === MANIFEST_BLOB_PATH);
  if (!manifestBlob || !isTrustedBlobUrl(manifestBlob.url)) {
    return {
      ok: false,
      status: 404,
      code: "NO_RELEASE",
      error: "No release manifest published yet in Vercel Blob.",
    };
  }

  const res = await fetch(cacheBust(manifestBlob.url), {
    cache: "no-store",
    headers: {
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache",
    },
  });

  if (!res.ok) {
    return {
      ok: false,
      status: 502,
      code: "MANIFEST_FETCH_ERROR",
      error: `Failed to read manifest from Vercel Blob (HTTP ${res.status}).`,
    };
  }

  // Keep raw UTF-8 text verbatim so signed payload bytes are NEVER reserialized
  const rawJson = await res.text();

  // Validate envelope structure without mutating rawJson
  let parsed: Record<string, unknown>;
  try {
    const val: unknown = JSON.parse(rawJson);
    if (!val || typeof val !== "object") {
      throw new Error("Envelope is not an object.");
    }
    parsed = val as Record<string, unknown>;
  } catch {
    return {
      ok: false,
      status: 502,
      code: "INVALID_MANIFEST",
      error: "Stored release manifest JSON is malformed.",
    };
  }

  if (
    parsed.algorithm !== "SHA256withECDSA" ||
    typeof parsed.manifestJson !== "string" ||
    !parsed.manifestJson.trim() ||
    typeof parsed.signature !== "string" ||
    !parsed.signature.trim()
  ) {
    return {
      ok: false,
      status: 502,
      code: "INVALID_MANIFEST",
      error: "Stored release manifest is missing required signature fields.",
    };
  }

  // Verify the detached signature blob matches when present
  const sigBlob = blobs.find((b) => b.pathname === MANIFEST_SIG_BLOB_PATH);
  if (sigBlob && isTrustedBlobUrl(sigBlob.url)) {
    const sigRes = await fetch(cacheBust(sigBlob.url), {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });
    if (sigRes.ok) {
      const detachedSig = (await sigRes.text()).trim();
      if (detachedSig && detachedSig !== parsed.signature.trim()) {
        return {
          ok: false,
          status: 502,
          code: "SIGNATURE_MISMATCH",
          error: "Manifest signature does not match detached releases/manifest.sig.",
        };
      }
    }
  }

  // Verify embedded apkUrl uses HTTPS
  try {
    const innerManifest = JSON.parse(parsed.manifestJson) as { apkUrl?: unknown };
    if (typeof innerManifest.apkUrl !== "string" || !isTrustedBlobUrl(innerManifest.apkUrl)) {
      return {
        ok: false,
        status: 502,
        code: "INVALID_MANIFEST",
        error: "Manifest APK URL must be a valid HTTPS Vercel Blob URL.",
      };
    }
  } catch {
    return {
      ok: false,
      status: 502,
      code: "INVALID_MANIFEST",
      error: "Signed manifestJson payload is malformed.",
    };
  }

  return { ok: true, rawJson };
}

/**
 * Lists preserved immutable APK releases directly from Vercel Blob (`releases/`),
 * enriching entries with version info and changelog from archived `manifest-vc{code}.json` snapshots.
 * Excludes all unrelated Blob objects and non-HTTPS URLs.
 */
export async function listStoredApkReleases(): Promise<StoredApkReleaseRecord[]> {
  if (!isBlobConfigured()) return [];

  const { blobs } = await list({ prefix: RELEASES_PREFIX, limit: 200 });

  // Index archived immutable per-version manifests (releases/manifest-vc<N>.json)
  const archivedManifestUrls = new Map<number, string>();
  for (const b of blobs) {
    const match = b.pathname.match(/^releases\/manifest-vc(\d+)\.json$/);
    if (match?.[1] && isTrustedBlobUrl(b.url)) {
      archivedManifestUrls.set(Number.parseInt(match[1], 10), b.url);
    }
  }

  const apkBlobs = blobs
    .filter((b) => isAllowedApkPathname(b.pathname) && isTrustedBlobUrl(b.url) && b.size > 0)
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

  const results: StoredApkReleaseRecord[] = await Promise.all(
    apkBlobs.map(async (b) => {
      const filename = b.pathname.split("/").pop() || b.pathname;
      const match = filename.match(/^avenito-v([a-zA-Z0-9._-]+)-vc(\d+)\.apk$/);
      const versionName = match?.[1];
      const versionCode = match?.[2] ? Number.parseInt(match[2], 10) : undefined;

      const record: StoredApkReleaseRecord = {
        pathname: b.pathname,
        url: b.url,
        sizeBytes: b.size,
        uploadedAt: new Date(b.uploadedAt).toISOString(),
        versionName,
        versionCode,
      };

      // Attach archived release notes & releaseDate if snapshot exists
      if (versionCode !== undefined) {
        const archiveUrl = archivedManifestUrls.get(versionCode);
        if (archiveUrl) {
          try {
            const res = await fetch(archiveUrl, { cache: "force-cache" });
            if (res.ok) {
              const env = (await res.json()) as {
                manifest?: { changelog?: unknown; releaseDate?: unknown };
              };
              if (Array.isArray(env.manifest?.changelog)) {
                record.changelog = env.manifest.changelog.filter(
                  (line): line is string => typeof line === "string" && line.trim().length > 0
                );
              }
              if (typeof env.manifest?.releaseDate === "string") {
                record.releaseDate = env.manifest.releaseDate;
              }
            }
          } catch {
            // Optional metadata enrichment failure should never hide a valid APK release
          }
        }
      }

      return record;
    })
  );

  return results;
}
