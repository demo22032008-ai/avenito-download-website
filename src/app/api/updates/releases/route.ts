import { NextResponse } from "next/server";
import { fetchGitHubApkReleases } from "@/lib/github-releases";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "Surrogate-Control": "no-store",
};

/**
 * Public read-only listing of all published APK releases from GitHub Releases.
 */
export async function GET() {
  try {
    const releases = await fetchGitHubApkReleases();
    return NextResponse.json(
      { releases },
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to list releases from GitHub Releases.";
    return NextResponse.json(
      { error: message, code: "GITHUB_FETCH_ERROR" },
      { status: 502, headers: NO_CACHE_HEADERS }
    );
  }
}
