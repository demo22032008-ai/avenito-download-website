import { NextResponse } from "next/server";
import { fetchLatestManifestRaw } from "@/lib/blob-releases";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "Surrogate-Control": "no-store",
};

/**
 * Public HTTPS endpoint consumed by both the Avenito Android updater and /download portal.
 * Reads `releases/manifest.json` (and cross-checks `releases/manifest.sig`) directly from
 * Vercel Blob using server-only BLOB_READ_WRITE_TOKEN.
 *
 * Zero circular HTTP proxying. Returns exact raw manifest bytes verbatim so Android
 * ECDSA P-256 signature verification over `manifestJson` remains intact.
 */
export async function GET() {
  try {
    const result = await fetchLatestManifestRaw();
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, code: result.code },
        { status: result.status, headers: NO_CACHE_HEADERS }
      );
    }

    return new NextResponse(result.rawJson, {
      status: 200,
      headers: {
        ...NO_CACHE_HEADERS,
        "Content-Type": "application/json; charset=utf-8",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch release manifest from Vercel Blob.";
    return NextResponse.json(
      { error: message, code: "MANIFEST_FETCH_ERROR" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
