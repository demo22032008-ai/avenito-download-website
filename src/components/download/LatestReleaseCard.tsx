"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import type { ManifestLoadState } from "@/lib/download-types";
import {
  formatApkSize,
  formatReleaseDate,
  truncateChecksum,
} from "@/lib/download-types";

export interface DownloadProgressState {
  status: "idle" | "downloading" | "completed" | "error";
  percent: number | null;
  downloadedBytes: number;
  totalBytes: number | null;
  activeUrl: string | null;
  message: string | null;
}

interface LatestReleaseCardProps {
  manifestState: ManifestLoadState;
  onRefresh: () => void;
  refreshing: boolean;
  downloadState: DownloadProgressState;
  onDownloadApk: (url: string, filename: string) => void;
}

export function LatestReleaseCard({
  manifestState,
  onRefresh,
  refreshing,
  downloadState,
  onDownloadApk,
}: LatestReleaseCardProps) {
  const [copiedChecksum, setCopiedChecksum] = useState(false);

  const handleCopyChecksum = async (checksum: string) => {
    try {
      await navigator.clipboard.writeText(checksum);
      setCopiedChecksum(true);
      window.setTimeout(() => setCopiedChecksum(false), 2000);
    } catch {
      // Clipboard API may be blocked in insecure contexts
    }
  };

  return (
    <section id="download" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#21F1A8] uppercase">
              Latest Release
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Download Avenito APK
            </h2>
            <p className="mt-2 text-sm text-[#A1AAB5]">
              Served dynamically from the signed release manifest with zero stale caching.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-[#111720]/80 px-4 py-2 text-xs font-medium text-white transition hover:border-[#21F1A8]/40 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#21F1A8]" : ""}`} />
            Refresh Manifest
          </button>
        </div>

        {/* Loading skeleton */}
        {manifestState.status === "loading" && (
          <div className="av-glass animate-pulse rounded-3xl p-6 sm:p-10">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-white/10" />
              <div className="space-y-2.5">
                <div className="h-3 w-28 rounded bg-white/10" />
                <div className="h-7 w-44 rounded bg-white/10" />
              </div>
            </div>
            <div className="mt-8 h-12 w-full rounded-full bg-white/10" />
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-white/[0.06]" />
              ))}
            </div>
          </div>
        )}

        {/* Unavailable / empty state */}
        {manifestState.status === "unavailable" && (
          <div className="av-glass rounded-3xl p-8 text-center sm:p-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E4FD97]/25 bg-[#E4FD97]/10 text-[#E4FD97]">
              <Smartphone className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-semibold text-white">
              No APK Release Published Yet
            </h3>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#A1AAB5]">
              {manifestState.message}
            </p>
            <p className="mt-3 font-mono text-[11px] text-[#A1AAB5]/75">
              Status code: {manifestState.code}
            </p>
            <button
              type="button"
              onClick={onRefresh}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-white transition hover:border-[#21F1A8]/40"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Check Again
            </button>
          </div>
        )}

        {/* Error state */}
        {manifestState.status === "error" && (
          <div className="av-glass rounded-3xl border-rose-500/25 p-8 text-center sm:p-12">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-semibold text-white">
              Unable to Load Latest Release
            </h3>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#A1AAB5]">
              {manifestState.message}
            </p>
            <p className="mt-3 font-mono text-[11px] text-rose-300/80">
              Error: {manifestState.code}
            </p>
            <button
              type="button"
              onClick={onRefresh}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-xs font-medium text-white transition hover:bg-white/15"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Verified Ready State */}
        {manifestState.status === "ready" && (() => {
          const { manifest, algorithm } = manifestState.envelope;
          const filename = `avenito-v${manifest.latestVersionName}-vc${manifest.latestVersionCode}.apk`;
          const isThisDownloading =
            downloadState.status === "downloading" &&
            downloadState.activeUrl === manifest.apkUrl;
          const isThisCompleted =
            downloadState.status === "completed" &&
            downloadState.activeUrl === manifest.apkUrl;

          return (
            <div className="av-glass relative overflow-hidden rounded-3xl border-[#21F1A8]/20 p-6 sm:p-10">
              <div
                className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-[#21F1A8]/12 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#080B10] shadow-lg shadow-[#21F1A8]/15">
                    <Image
                      src="/images/avenito-logo.png"
                      alt="Avenito logo"
                      width={64}
                      height={64}
                      className="h-16 w-16 object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.18em] text-[#A1AAB5] uppercase">
                      Avenito for Android
                    </p>
                    <h3 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
                      Version {manifest.latestVersionName}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#21F1A8]/30 bg-[#21F1A8]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#21F1A8]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#21F1A8]" />
                        Latest Release
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-[#A1AAB5] uppercase">
                        {manifest.channel}
                      </span>
                      {manifest.mandatory && (
                        <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                          Recommended Update
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:items-end">
                  <button
                    type="button"
                    onClick={() => onDownloadApk(manifest.apkUrl, filename)}
                    disabled={isThisDownloading}
                    className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#21F1A8] px-7 py-3.5 text-sm font-semibold text-[#080B10] shadow-xl shadow-[#21F1A8]/20 transition hover:bg-[#3bf5b5] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-75 sm:w-auto"
                  >
                    {isThisDownloading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    {isThisDownloading
                      ? downloadState.percent !== null
                        ? `Downloading ${downloadState.percent}%`
                        : "Downloading..."
                      : "Download APK"}
                  </button>
                  <a
                    href={manifest.apkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 text-[11px] text-[#A1AAB5] transition hover:text-white"
                  >
                    Direct HTTPS link
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {/* Download progress bar */}
              {isThisDownloading && (
                <div className="mt-6 rounded-2xl border border-[#21F1A8]/20 bg-[#080B10]/80 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-white">Downloading {filename}</span>
                    <span className="font-mono text-[#21F1A8]">
                      {downloadState.percent !== null
                        ? `${downloadState.percent}%`
                        : formatApkSize(downloadState.downloadedBytes)}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#21F1A8] to-[#E4FD97] transition-all duration-200"
                      style={{
                        width: `${downloadState.percent !== null ? downloadState.percent : 35}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Success message */}
              {isThisCompleted && (
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#21F1A8]/30 bg-[#21F1A8]/10 p-4 text-sm text-[#e7fff5]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#21F1A8]" />
                  <div>
                    <p className="font-semibold text-white">Download complete</p>
                    <p className="mt-0.5 text-xs text-[#A1AAB5]">
                      Open the downloaded APK from your browser downloads or file manager,
                      and follow the Android installation guide below.
                    </p>
                  </div>
                </div>
              )}

              {/* Download error fallback */}
              {downloadState.status === "error" &&
                downloadState.activeUrl === manifest.apkUrl &&
                downloadState.message && (
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-xs text-amber-100">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <p>
                      {downloadState.message} You can also use the{" "}
                      <a
                        href={manifest.apkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-white"
                      >
                        direct HTTPS APK link
                      </a>
                      .
                    </p>
                  </div>
                )}

              {/* Release metadata grid */}
              <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <div className="rounded-xl border border-white/8 bg-[#080B10]/70 p-3.5">
                  <dt className="text-[11px] text-[#A1AAB5]">Version</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-white">
                    {manifest.latestVersionName}
                  </dd>
                </div>
                <div className="rounded-xl border border-white/8 bg-[#080B10]/70 p-3.5">
                  <dt className="text-[11px] text-[#A1AAB5]">Version Code</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-white">
                    {manifest.latestVersionCode}
                  </dd>
                </div>
                <div className="rounded-xl border border-white/8 bg-[#080B10]/70 p-3.5">
                  <dt className="text-[11px] text-[#A1AAB5]">Release Date</dt>
                  <dd className="mt-1 text-sm font-semibold text-white">
                    {formatReleaseDate(manifest.releaseDate)}
                  </dd>
                </div>
                <div className="rounded-xl border border-white/8 bg-[#080B10]/70 p-3.5">
                  <dt className="text-[11px] text-[#A1AAB5]">File Size</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-white">
                    {formatApkSize(manifest.apkSizeBytes)}
                  </dd>
                </div>
                <div className="col-span-2 rounded-xl border border-white/8 bg-[#080B10]/70 p-3.5 sm:col-span-1">
                  <dt className="text-[11px] text-[#A1AAB5]">Package</dt>
                  <dd className="mt-1 truncate font-mono text-sm font-semibold text-white">
                    {manifest.packageName}
                  </dd>
                </div>
              </dl>

              {/* SHA-256 & Verification Bar */}
              {manifest.apkSha256 && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-white/8 bg-[#080B10]/75 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#21F1A8]">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      SHA-256 Checksum ({algorithm})
                    </p>
                    <p
                      className="mt-1 truncate font-mono text-xs text-white/90"
                      title={manifest.apkSha256}
                    >
                      <span className="hidden sm:inline">{manifest.apkSha256}</span>
                      <span className="sm:hidden">{truncateChecksum(manifest.apkSha256)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyChecksum(manifest.apkSha256)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-medium text-white transition hover:border-[#21F1A8]/40"
                  >
                    {copiedChecksum ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#21F1A8]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Hash
                      </>
                    )}
                  </button>
                </div>
              )}

              {manifestState.envelope.source === "github-releases" &&
                manifestState.envelope.releaseUrl && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#A1AAB5]">
                    <span>
                      Hosted on GitHub Releases
                      {manifestState.envelope.tagName ? ` · Tag ${manifestState.envelope.tagName}` : ""}
                      {typeof manifestState.envelope.downloadCount === "number"
                        ? ` · ${manifestState.envelope.downloadCount} downloads`
                        : ""}
                    </span>
                    <a
                      href={manifestState.envelope.releaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#21F1A8] transition hover:underline"
                    >
                      View release on GitHub
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

              {/* Android requirement & changelog preview */}
              <div className="mt-6 flex flex-col gap-4 border-t border-white/8 pt-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold tracking-wide text-white uppercase">
                    Highlights in v{manifest.latestVersionName}
                  </p>
                  {manifest.changelog.length > 0 ? (
                    <ul className="mt-2.5 space-y-1.5 text-sm text-[#A1AAB5]">
                      {manifest.changelog.slice(0, 3).map((item, idx) => (
                        <li key={`${idx}-${item}`} className="flex items-start gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#21F1A8]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-[#A1AAB5]">
                      No changelog notes were attached to this release.
                    </p>
                  )}
                </div>
                <div className="shrink-0 text-xs text-[#A1AAB5] sm:text-right">
                  <p>Requires Android 8.0+ (API 26)</p>
                  <p className="mt-1 font-mono text-[11px] text-[#A1AAB5]/80">
                    Min supported build: vc{manifest.minSupportedVersionCode}
                  </p>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
}
