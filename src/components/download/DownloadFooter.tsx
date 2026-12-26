"use client";

import React from "react";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

export function DownloadFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/8 bg-[#06090D]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#111720]">
                <Image
                  src="/images/avenito-logo.png"
                  alt="Avenito logo"
                  width={36}
                  height={36}
                  className="h-9 w-9 object-cover"
                />
              </span>
              <span className="text-base font-semibold text-white">Avenito</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#A1AAB5]">
              A smarter space for learning, offline PDF tools, student groups, and
              organizing your academic life on Android.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#A1AAB5]">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#download" className="transition hover:text-[#21F1A8]">
              Download
            </a>
            <a href="#previous-releases" className="transition hover:text-white">
              Previous Releases
            </a>
            <a href="#faq" className="transition hover:text-white">
              FAQ
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/8 pt-6 text-xs text-[#A1AAB5] sm:flex-row sm:items-center">
          <p>© {year} Avenito. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 text-[#A1AAB5]/90">
            <ShieldCheck className="h-3.5 w-3.5 text-[#21F1A8]" />
            Verified HTTPS APK distribution
          </p>
        </div>
      </div>
    </footer>
  );
}
