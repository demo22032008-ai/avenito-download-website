import { NextResponse } from "next/server";
import {
  buildGitHubManifestEnvelope,
  fetchGitHubApkReleases,
  getGitHubReleasesRepo,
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
 * Public HTTPS release manifest endpoint backed exclusively by GitHub Releases.
 * Reads the latest published `.apk` release directly from the configured GitHub repository
 * (default: demo22032008-ai/Avenito-apk) with zero caching.
 */
export async function GET() {
  try {
    const githubReleases = await fetchGitHubApkReleases();
    const latest = githubReleases[0];

    if (!latest) {
      return NextResponse.json(
        {
          error: `No APK release published yet in ${getGitHubReleasesRepo()}.`,
          code: "NO_RELEASE",
        },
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
