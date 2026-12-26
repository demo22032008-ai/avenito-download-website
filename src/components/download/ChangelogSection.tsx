"use client";

import React, { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import type { ManifestLoadState } from "@/lib/download-types";
import { formatReleaseDate } from "@/lib/download-types";

interface ChangelogSectionProps {
  manifestState: ManifestLoadState;
}

export function ChangelogSection({ manifestState }: ChangelogSectionProps) {
  const [expanded, setExpanded] = useState(true);
  const manifest = manifestState.status === "ready" ? manifestState.envelope.manifest : null;

  return (
    <section id="whats-new" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="font-mono text-xs tracking-[0.2em] text-[#21F1A8] uppercase">
            Changelog
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            What&apos;s New in Avenito
          </h2>
          <p className="mt-2 text-sm text-[#A1AAB5]">
            Release notes are pulled straight from the active signed release manifest.
          </p>
        </div>

        <div className="mt-8">
          {manifestState.status === "loading" && (
            <div className="av-glass h-32 animate-pulse rounded-2xl" />
          )}

          {manifestState.status === "ready" && manifest && (
            <article className="av-glass overflow-hidden rounded-2xl border-[#21F1A8]/20">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="flex w-full items-center justify-between gap-4 p-6 text-left transition hover:bg-white/[0.02]"
                aria-expanded={expanded}
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#21F1A8]/25 bg-[#21F1A8]/10 text-[#21F1A8]">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-white">
                        Version {manifest.latestVersionName}
                      </h3>
                      <span className="rounded-full border border-[#21F1A8]/25 bg-[#21F1A8]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#21F1A8]">
                        Current Release
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#A1AAB5]">
                      Released {formatReleaseDate(manifest.releaseDate)} · Build {manifest.latestVersionCode}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#A1AAB5] transition-transform duration-200 ${
                    expanded ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {expanded && (
                <div className="border-t border-white/8 px-6 pt-5 pb-6">
                  {manifest.changelog.length > 0 ? (
                    <ul className="space-y-3 text-sm leading-relaxed text-[#E2E8F0]">
                      {manifest.changelog.map((entry, idx) => (
                        <li key={`${idx}-${entry}`} className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#21F1A8]" />
                          <span>{entry}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-[#A1AAB5]">
                      No detailed changelog notes were provided for this release.
                    </p>
                  )}
                </div>
              )}
            </article>
          )}

          {(manifestState.status === "unavailable" || manifestState.status === "error") && (
            <div className="av-glass rounded-2xl p-8 text-center">
              <p className="text-sm text-[#A1AAB5]">
                Changelog notes will appear automatically once a signed release manifest is available.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
