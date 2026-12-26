import { NextResponse } from "next/server";
import { fetchLatestManifestRaw, isBlobConfigured } from "@/lib/blob-releases";
import {
  buildGitHubManifestEnvelope,
  fetchGitHubApkReleases,
} from "@/lib/github-releases";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "Surrogate-Control": "no-store",
};

/**
 * Public HTTPS release manifest endpoint:
 *   1. If an ECDSA-signed manifest exists in Vercel Blob (`releases/manifest.json`),
 *      serves the exact raw bytes verbatim so Android's strict signature verification succeeds.
 *   2. Otherwise, falls back to the latest published APK from GitHub Releases
 *      (demo22032008-ai/Avenito-apk), clearly marked `source: "github-releases"` with its SHA-256 digest.
 */
export async function GET() {
  // 1. Prefer ECDSA P-256 signed Vercel Blob manifest when configured and present
  if (isBlobConfigured()) {
    try {
      const blobResult = await fetchLatestManifestRaw();
      if (blobResult.ok) {
        return new NextResponse(blobResult.rawJson, {
          status: 200,
          headers: {
            ...NO_CACHE_HEADERS,
            "Content-Type": "application/json; charset=utf-8",
          },
        });
      }
      // If Blob is configured but has an integrity error (not just NO_RELEASE), surface it
      if (blobResult.code !== "NO_RELEASE") {
        return NextResponse.json(
          { error: blobResult.error, code: blobResult.code },
          { status: blobResult.status, headers: NO_CACHE_HEADERS }
        );
      }
    } catch {
      // Fall through to GitHub Releases if Blob read fails transiently
    }
  }

  // 2. GitHub Releases fallback (primary when hosting large APKs on GitHub Releases)
  try {
    const githubReleases = await fetchGitHubApkReleases();
    const latest = githubReleases[0];
    if (!latest) {
      return NextResponse.json(
        { error: "No APK release has been published yet.", code: "NO_RELEASE" },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const envelope = buildGitHubManifestEnvelope(latest);
    return NextResponse.json(envelope, {
      status: 200,
      headers: NO_CACHE_HEADERS,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch release from GitHub Releases.";
    return NextResponse.json(
      { error: message, code: "GITHUB_FETCH_ERROR" },
      { status: 502, headers: NO_CACHE_HEADERS }
    );
  }
}
