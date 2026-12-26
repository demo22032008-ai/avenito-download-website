"use client";

import React from "react";
import { Archive, Download, Loader2 } from "lucide-react";
import type { ManifestLoadState, ReleasesLoadState } from "@/lib/download-types";
import {
  formatApkSize,
  formatReleaseDate,
  parseApkFilename,
} from "@/lib/download-types";
import type { DownloadProgressState } from "./LatestReleaseCard";

interface ReleaseHistoryProps {
  releasesState: ReleasesLoadState;
  manifestState: ManifestLoadState;
  downloadState: DownloadProgressState;
  onDownloadApk: (url: string, filename: string) => void;
}

export function ReleaseHistory({
  releasesState,
  manifestState,
  downloadState,
  onDownloadApk,
}: ReleaseHistoryProps) {
  const latestManifest =
    manifestState.status === "ready" ? manifestState.envelope.manifest : null;

  const parsedReleases =
    releasesState.status === "ready"
      ? releasesState.releases.map((r) =>
          parseApkFilename(
            r,
            latestManifest?.apkPathname,
            latestManifest?.latestVersionCode
          )
        )
      : [];

  return (
    <section id="previous-releases" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#E4FD97] uppercase">
              Release Archive
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Previous Releases
            </h2>
            <p className="mt-2 text-sm text-[#A1AAB5]">
              Immutable APK builds preserved in Vercel Blob storage for compatibility and rollback.
            </p>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#111720]/80 px-3 py-1.5 font-mono text-[11px] text-[#A1AAB5] sm:inline-flex">
            <Archive className="h-3.5 w-3.5 text-[#21F1A8]" />
            {releasesState.status === "ready"
              ? `${parsedReleases.length} stored build${parsedReleases.length === 1 ? "" : "s"}`
              : "Live archive"}
          </span>
        </div>

        {releasesState.status === "loading" && (
          <div className="space-y-3">
            {[0, 1].map((i) => (
              <div key={i} className="av-glass h-20 animate-pulse rounded-2xl" />
            ))}
          </div>
        )}

        {releasesState.status === "unavailable" && (
          <div className="av-glass rounded-2xl p-8 text-center">
            <p className="text-sm text-[#A1AAB5]">{releasesState.message}</p>
          </div>
        )}

        {releasesState.status === "error" && (
          <div className="av-glass rounded-2xl border-rose-500/20 p-8 text-center">
            <p className="text-sm text-rose-200">{releasesState.message}</p>
          </div>
        )}

        {releasesState.status === "ready" && parsedReleases.length === 0 && (
          <div className="av-glass rounded-2xl p-8 text-center">
            <p className="text-sm text-[#A1AAB5]">
              No APK builds have been archived in release storage yet.
            </p>
          </div>
        )}

        {releasesState.status === "ready" && parsedReleases.length > 0 && (
          <div className="space-y-3">
            {parsedReleases.map((release) => {
              const filename = release.pathname.split("/").pop() || `avenito-v${release.versionName}.apk`;
              const isDownloading =
                downloadState.status === "downloading" &&
                downloadState.activeUrl === release.url;

              return (
                <article
                  key={release.pathname}
                  className={`av-glass av-glass-hover flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center ${
                    release.isLatest ? "border-[#21F1A8]/25" : ""
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-mono text-base font-semibold text-white">
                        v{release.versionName}
                      </h3>
                      {release.versionCode !== null && (
                        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-[#A1AAB5]">
                          vc{release.versionCode}
                        </span>
                      )}
                      {release.isLatest ? (
                        <span className="rounded-full border border-[#21F1A8]/30 bg-[#21F1A8]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#21F1A8]">
                          Latest
                        </span>
                      ) : (
                        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-[#A1AAB5]">
                          Archived
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A1AAB5]">
                      <span>{formatReleaseDate(release.uploadedAt)}</span>
                      <span className="font-mono">{formatApkSize(release.sizeBytes)}</span>
                    </div>
                    {release.isLatest &&
                      latestManifest &&
                      latestManifest.changelog.length > 0 && (
                        <p className="mt-2 truncate text-xs text-[#A1AAB5]/85">
                          {latestManifest.changelog[0]}
                        </p>
                      )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDownloadApk(release.url, filename)}
                    disabled={isDownloading}
                    className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition active:scale-[0.98] disabled:opacity-65 ${
                      release.isLatest
                        ? "bg-[#21F1A8] text-[#080B10] hover:bg-[#3bf5b5]"
                        : "border border-white/15 bg-white/[0.04] text-white hover:border-[#21F1A8]/40"
                    }`}
                  >
                    {isDownloading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    {isDownloading ? "Downloading..." : "Download"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
