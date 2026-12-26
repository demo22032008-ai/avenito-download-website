import { NextResponse } from "next/server";
import { isBlobConfigured, listStoredApkReleases } from "@/lib/blob-releases";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "Surrogate-Control": "no-store",
};

/**
 * Public read-only listing of preserved immutable APK releases directly from Vercel Blob.
 * Zero circular HTTP proxying and zero exposed credentials.
 */
export async function GET() {
  if (!isBlobConfigured()) {
    return NextResponse.json(
      { error: "BLOB_READ_WRITE_TOKEN is not configured on this server.", code: "BLOB_UNCONFIGURED" },
      { status: 503, headers: NO_CACHE_HEADERS }
    );
  }

  try {
    const releases = await listStoredApkReleases();
    return NextResponse.json(
      { releases },
      { status: 200, headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to list releases from Vercel Blob.";
    return NextResponse.json(
      { error: message, code: "RELEASES_FETCH_ERROR" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
