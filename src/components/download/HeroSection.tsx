"use client";

import React from "react";
import Image from "next/image";
import {
  ArrowDown,
  Download,
  Loader2,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import type { ManifestLoadState } from "@/lib/download-types";
import { formatApkSize } from "@/lib/download-types";

interface HeroSectionProps {
  manifestState: ManifestLoadState;
  onDownloadLatest: () => void;
  isDownloading: boolean;
}

export function HeroSection({
  manifestState,
  onDownloadLatest,
  isDownloading,
}: HeroSectionProps) {
  const readyEnvelope = manifestState.status === "ready" ? manifestState.envelope : null;
  const readyManifest = readyEnvelope?.manifest ?? null;
  const isGitHubSource = readyEnvelope?.source === "github-releases";

  return (
    <section
      id="top"
      className="relative flex min-h-[88vh] items-center overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24"
    >
      {/* Subtle animated ambient glows + dot/line grid */}
      <div className="av-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="av-glow-orb av-animate-float -top-24 left-1/4 h-[360px] w-[360px] bg-[#21F1A8]/14"
        aria-hidden="true"
      />
      <div
        className="av-glow-orb av-animate-float-delayed right-[12%] bottom-10 h-[300px] w-[300px] bg-[#E4FD97]/10"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left copy */}
        <div className="lg:col-span-7">
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            {manifestState.status === "loading" ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#111720]/80 px-3.5 py-1.5 font-mono text-xs text-[#A1AAB5]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#21F1A8]" />
                Checking latest release...
              </span>
            ) : readyManifest ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#21F1A8]/30 bg-[#21F1A8]/10 px-3.5 py-1.5 font-mono text-xs font-medium text-[#21F1A8]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#21F1A8]" />
                Latest: v{readyManifest.latestVersionName} (Build {readyManifest.latestVersionCode})
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#111720]/80 px-3.5 py-1.5 font-mono text-xs text-[#A1AAB5]">
                <Sparkles className="h-3.5 w-3.5 text-[#E4FD97]" />
                Official Android Distribution
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-[#A1AAB5]">
              <Smartphone className="h-3.5 w-3.5 text-[#E4FD97]" />
              Android 8.0+ (API 26+)
            </span>
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
            Your Learning Space.
            <span className="mt-1 block bg-gradient-to-r from-[#21F1A8] via-[#7ef7b2] to-[#E4FD97] bg-clip-text text-transparent">
              Connected.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#A1AAB5] sm:text-lg">
            Discover Avenito – a smarter space for learning, sharing resources,
            connecting with students, and organizing your academic life.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            {readyManifest ? (
              <button
                type="button"
                onClick={onDownloadLatest}
                disabled={isDownloading}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#21F1A8] px-7 py-3.5 text-sm font-semibold text-[#080B10] shadow-xl shadow-[#21F1A8]/20 transition hover:bg-[#3bf5b5] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isDownloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {isDownloading
                  ? "Downloading APK..."
                  : `Download for Android · v${readyManifest.latestVersionName}`}
              </button>
            ) : (
              <a
                href="#download"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#21F1A8] px-7 py-3.5 text-sm font-semibold text-[#080B10] shadow-xl shadow-[#21F1A8]/20 transition hover:bg-[#3bf5b5]"
              >
                <Download className="h-4 w-4" />
                Go to Download Center
              </a>
            )}

            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/[0.06]"
            >
              Explore Features
              <ArrowDown className="h-4 w-4 text-[#A1AAB5]" />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#A1AAB5]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#21F1A8]" />
              {isGitHubSource ? "GitHub Releases (HTTPS)" : "ECDSA P-256 signed manifest"}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              SHA-256 verified APK
            </span>
            {readyManifest && (
              <span className="font-mono text-white/80">
                {formatApkSize(readyManifest.apkSizeBytes)}
              </span>
            )}
          </div>
        </div>

        {/* Right visual preview card (uses actual Avenito logo & honest metadata, no fake UI screenshot) */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="av-phone-frame relative w-full max-w-[300px] p-5 sm:max-w-[320px]">
            <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-white/15" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#080B10] p-6">
              <div
                className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#21F1A8]/15 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative flex flex-col items-center text-center">
                <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-[1.4rem] border border-white/15 bg-[#111720] shadow-2xl shadow-[#21F1A8]/15">
                  <Image
                    src="/images/avenito-logo.png"
                    alt="Avenito Android App Icon"
                    width={80}
                    height={80}
                    className="h-20 w-20 object-cover"
                    priority
                  />
                </div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#21F1A8] uppercase">
                  Avenito for Android
                </p>
                <h2 className="mt-1.5 text-xl font-semibold text-white">
                  {readyManifest ? `Version ${readyManifest.latestVersionName}` : "Official App"}
                </h2>
                <p className="mt-1 font-mono text-[11px] text-[#A1AAB5]">
                  {readyManifest ? readyManifest.packageName : "com.avenito"}
                </p>

                <div className="mt-6 grid w-full grid-cols-2 gap-2.5 text-left">
                  <div className="rounded-xl border border-white/8 bg-[#111720]/80 p-3">
                    <p className="text-[10px] tracking-wider text-[#A1AAB5] uppercase">
                      PDF Tools
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-white">
                      15 Offline
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/8 bg-[#111720]/80 p-3">
                    <p className="text-[10px] tracking-wider text-[#A1AAB5] uppercase">
                      Assistant
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#E4FD97]">
                      ORA Voice
                    </p>
                  </div>
                  <div className="col-span-2 rounded-xl border border-white/8 bg-[#111720]/80 p-3">
                    <p className="text-[10px] tracking-wider text-[#A1AAB5] uppercase">
                      Security
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#21F1A8]">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      HTTPS · Signed Release Channel
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-[11px] text-[#A1AAB5]/80">
                  Real device screenshots can be added in the gallery below.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
