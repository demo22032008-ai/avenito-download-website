import { NextResponse } from "next/server";
import { isBlobConfigured, listStoredApkReleases } from "@/lib/blob-releases";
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
 * Public read-only listing of published APK releases from GitHub Releases
 * (demo22032008-ai/Avenito-apk) plus any preserved immutable Vercel Blob APKs.
 */
export async function GET() {
  try {
    const [githubResult, blobResult] = await Promise.allSettled([
      fetchGitHubApkReleases(),
      isBlobConfigured() ? listStoredApkReleases() : Promise.resolve([]),
    ]);

    const githubReleases = githubResult.status === "fulfilled" ? githubResult.value : [];
    const blobReleases =
      blobResult.status === "fulfilled"
        ? blobResult.value.map((r) => ({ ...r, source: "blob" as const }))
        : [];

    const releases = [...githubReleases, ...blobReleases].sort((a, b) => {
      const aDate = new Date(a.releaseDate || a.uploadedAt).getTime();
      const bDate = new Date(b.releaseDate || b.uploadedAt).getTime();
      return bDate - aDate;
    });

    if (releases.length === 0 && githubResult.status === "rejected" && blobResult.status === "rejected") {
      return NextResponse.json(
        { error: "Failed to retrieve releases from GitHub and Vercel Blob.", code: "RELEASES_FETCH_ERROR" },
        { status: 502, headers: NO_CACHE_HEADERS }
      );
    }

    return NextResponse.json(
      { releases },
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list releases.";
    return NextResponse.json(
      { error: message, code: "RELEASES_FETCH_ERROR" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
