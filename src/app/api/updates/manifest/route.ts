import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "Surrogate-Control": "no-store",
};

function getUpstreamBaseUrl(): string | null {
  const raw = process.env.RELEASE_API_BASE_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
      return null;
    }
    return raw.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

/**
 * Read-only proxy to the existing Avenito website admin /api/updates/manifest endpoint.
 * Keeps zero secrets or Vercel Blob tokens in this public website repository.
 */
export async function GET() {
  const baseUrl = getUpstreamBaseUrl();
  if (!baseUrl) {
    return NextResponse.json(
      {
        error: "RELEASE_API_BASE_URL is not configured yet. Set it to your deployed Avenito admin URL.",
        code: "UPSTREAM_UNCONFIGURED",
      },
      { status: 503, headers: NO_CACHE_HEADERS }
    );
  }

  try {
    const upstreamRes = await fetch(`${baseUrl}/api/updates/manifest?t=${Date.now()}`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });
    const body = await upstreamRes.text();
    return new NextResponse(body, {
      status: upstreamRes.status,
      headers: {
        ...NO_CACHE_HEADERS,
        "Content-Type": upstreamRes.headers.get("content-type") || "application/json",
      },
    });
  } catch {
    return NextResponse.json(
      {
        error: "Could not reach the upstream Avenito release server.",
        code: "UPSTREAM_FETCH_ERROR",
      },
      { status: 502, headers: NO_CACHE_HEADERS }
    );
  }
}
